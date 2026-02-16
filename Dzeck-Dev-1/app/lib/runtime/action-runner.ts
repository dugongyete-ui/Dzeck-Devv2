import { WebContainer } from '@webcontainer/api';
import { map, type MapStore } from 'nanostores';
import * as nodePath from 'node:path';
import type { BoltAction } from '~/types/actions';
import { createScopedLogger } from '~/utils/logger';
import { unreachable } from '~/utils/unreachable';
import type { ActionCallbackData } from './message-parser';

const logger = createScopedLogger('ActionRunner');

export type ActionStatus = 'pending' | 'running' | 'complete' | 'aborted' | 'failed';

export type BaseActionState = BoltAction & {
  status: Exclude<ActionStatus, 'failed'>;
  abort: () => void;
  executed: boolean;
  abortSignal: AbortSignal;
};

export type FailedActionState = BoltAction &
  Omit<BaseActionState, 'status'> & {
    status: Extract<ActionStatus, 'failed'>;
    error: string;
  };

export type ActionState = BaseActionState | FailedActionState;

type BaseActionUpdate = Partial<Pick<BaseActionState, 'status' | 'abort' | 'executed'>>;

export type ActionStateUpdate =
  | BaseActionUpdate
  | (Omit<BaseActionUpdate, 'status'> & { status: 'failed'; error: string });

type ActionsMap = MapStore<Record<string, ActionState>>;

export type ErrorCallback = (output: string) => void;

const DEV_SERVER_PATTERNS = [
  /Local:\s+https?:\/\//i,
  /ready in \d+/i,
  /listening on/i,
  /started server on/i,
  /compiled successfully/i,
  /compiled client and server/i,
  /webpack compiled/i,
  /built in \d+/i,
  /server running at/i,
  /development server/i,
  /dev server running/i,
  /\bVITE\b.*ready/i,
  /\bstarting\b.*\bserver\b/i,
  /listening at\b/i,
  /Network:\s+https?:\/\//i,
  /press h \+ enter to show help/i,
];

const DEV_COMMAND_PATTERNS = [
  /npm\s+run\s+dev/i,
  /npm\s+run\s+start/i,
  /npm\s+start/i,
  /npx\s+vite/i,
  /npx\s+next\s+dev/i,
  /npx\s+remix\s+vite:dev/i,
  /npx\s+astro\s+dev/i,
  /node\s+.*server/i,
  /nodemon/i,
  /vite\s*(dev|--)?$/i,
  /next\s+dev/i,
];

function isDevServerCommand(command: string): boolean {
  return DEV_COMMAND_PATTERNS.some((pattern) => pattern.test(command.trim()));
}

function isDevServerReady(output: string): boolean {
  return DEV_SERVER_PATTERNS.some((pattern) => pattern.test(output));
}

export class ActionRunner {
  #webcontainer: Promise<WebContainer>;
  #currentExecutionPromise: Promise<void> = Promise.resolve();
  #onError?: ErrorCallback;

  actions: ActionsMap = map({});

  constructor(webcontainerPromise: Promise<WebContainer>, onError?: ErrorCallback) {
    this.#webcontainer = webcontainerPromise;
    this.#onError = onError;
  }

  addAction(data: ActionCallbackData) {
    const { actionId } = data;

    const actions = this.actions.get();
    const action = actions[actionId];

    if (action) {
      return;
    }

    const abortController = new AbortController();

    this.actions.setKey(actionId, {
      ...data.action,
      status: 'pending',
      executed: false,
      abort: () => {
        abortController.abort();
        this.#updateAction(actionId, { status: 'aborted' });
      },
      abortSignal: abortController.signal,
    });

    this.#currentExecutionPromise.then(() => {
      this.#updateAction(actionId, { status: 'running' });
    });
  }

  async runAction(data: ActionCallbackData) {
    const { actionId } = data;
    const action = this.actions.get()[actionId];

    if (!action) {
      unreachable(`Action ${actionId} not found`);
    }

    if (action.executed) {
      return;
    }

    this.#updateAction(actionId, { ...action, ...data.action, executed: true });

    this.#currentExecutionPromise = this.#currentExecutionPromise
      .then(() => {
        return this.#executeAction(actionId);
      })
      .catch((error) => {
        console.error('Action failed:', error);
      });
  }

  async #executeAction(actionId: string) {
    const action = this.actions.get()[actionId];

    this.#updateAction(actionId, { status: 'running' });

    try {
      switch (action.type) {
        case 'shell': {
          await this.#runShellAction(action);
          break;
        }
        case 'file': {
          await this.#runFileAction(action);
          break;
        }
      }

      this.#updateAction(actionId, { status: action.abortSignal.aborted ? 'aborted' : 'complete' });
    } catch (error) {
      this.#updateAction(actionId, { status: 'failed', error: 'Action failed' });

      throw error;
    }
  }

  async #runShellAction(action: ActionState) {
    if (action.type !== 'shell') {
      unreachable('Expected shell action');
    }

    const webcontainer = await this.#webcontainer;
    const isDevServer = isDevServerCommand(action.content);
    const isInstallCommand = /\bnpm\s+(install|i|ci)\b/i.test(action.content);

    let command = action.content;
    if (/\bnpm\s+install\b/i.test(command) && !command.includes('--prefer-offline')) {
      command = command.replace(/npm\s+install/i, 'npm install --prefer-offline');
    }
    if (/\bnpm\s+i\b/i.test(command) && !command.includes('--prefer-offline')) {
      command = command.replace(/npm\s+i\b/i, 'npm i --prefer-offline');
    }

    const process = await webcontainer.spawn('jsh', ['-c', command], {
      env: { npm_config_yes: true },
    });

    action.abortSignal.addEventListener('abort', () => {
      process.kill();
    });

    let outputBuffer = '';
    let devServerStarted = false;
    let devServerResolve: (() => void) | null = null;
    let installCompleteResolve: (() => void) | null = null;

    const devServerPromise = isDevServer
      ? new Promise<void>((resolve) => {
          devServerResolve = resolve;
        })
      : null;

    const installCompletePromise = isInstallCommand
      ? new Promise<void>((resolve) => {
          installCompleteResolve = resolve;
        })
      : null;

    process.output.pipeTo(
      new WritableStream({
        write: (data) => {
          console.log(data);
          outputBuffer += data;

          if (isDevServer && !devServerStarted && isDevServerReady(outputBuffer)) {
            devServerStarted = true;
            logger.debug('Dev server detected as ready');

            if (devServerResolve) {
              devServerResolve();
            }
          }

          if (isInstallCommand && installCompleteResolve) {
            if (/added \d+ packages?/i.test(outputBuffer) ||
                /up to date/i.test(outputBuffer) ||
                /npm warn/i.test(data) && outputBuffer.includes('added')) {
              logger.debug('npm install detected as complete');
              installCompleteResolve();
              installCompleteResolve = null;
            }
          }

          if (this.#onError) {
            const lowerData = data.toLowerCase();
            if (
              lowerData.includes('error') ||
              lowerData.includes('failed') ||
              lowerData.includes('cannot find module') ||
              lowerData.includes('syntaxerror') ||
              lowerData.includes('typeerror') ||
              lowerData.includes('referenceerror')
            ) {
              this.#onError(data);
            }
          }
        },
      }),
    );

    if (isDevServer && devServerPromise) {
      const DEV_SERVER_TIMEOUT = 60_000;

      const timeoutPromise = new Promise<void>((resolve) => {
        setTimeout(() => {
          if (!devServerStarted) {
            logger.debug('Dev server timeout reached, marking as complete');
          }
          resolve();
        }, DEV_SERVER_TIMEOUT);
      });

      await Promise.race([devServerPromise, timeoutPromise]);

      logger.debug('Dev server process released, continuing to next action');
      return;
    }

    if (isInstallCommand && installCompletePromise) {
      const INSTALL_TIMEOUT = 120_000;

      const timeoutPromise = new Promise<void>((resolve) => {
        setTimeout(() => {
          logger.debug('npm install timeout reached (120s), marking as complete');
          resolve();
        }, INSTALL_TIMEOUT);
      });

      const exitPromise = process.exit.then(() => {});

      await Promise.race([installCompletePromise, exitPromise, timeoutPromise]);

      logger.debug('npm install process released, continuing to next action');
      return;
    }

    const exitCode = await process.exit;

    if (exitCode !== 0 && this.#onError) {
      this.#onError(`Process exited with code ${exitCode}.\nOutput:\n${outputBuffer.slice(-2000)}`);
    }

    logger.debug(`Process terminated with code ${exitCode}`);
  }

  async #runFileAction(action: ActionState) {
    if (action.type !== 'file') {
      unreachable('Expected file action');
    }

    const webcontainer = await this.#webcontainer;

    let folder = nodePath.dirname(action.filePath);

    folder = folder.replace(/\/+$/g, '');

    if (folder !== '.') {
      try {
        await webcontainer.fs.mkdir(folder, { recursive: true });
        logger.debug('Created folder', folder);
      } catch (error) {
        logger.error('Failed to create folder\n\n', error);
      }
    }

    try {
      await webcontainer.fs.writeFile(action.filePath, action.content);
      logger.debug(`File written ${action.filePath}`);
    } catch (error) {
      logger.error('Failed to write file\n\n', error);
    }
  }

  #updateAction(id: string, newState: ActionStateUpdate) {
    const actions = this.actions.get();

    this.actions.setKey(id, { ...actions[id], ...newState });
  }
}
