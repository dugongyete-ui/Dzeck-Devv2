export default class SwitchableStream extends TransformStream {
  private _controller: TransformStreamDefaultController | null = null;
  private _currentReader: ReadableStreamDefaultReader | null = null;
  private _switches = 0;
  private _closed = false;

  constructor() {
    let controllerRef: TransformStreamDefaultController | undefined;

    super({
      start(controller) {
        controllerRef = controller;
      },
    });

    if (controllerRef === undefined) {
      throw new Error('Controller not properly initialized');
    }

    this._controller = controllerRef;
  }

  async switchSource(newStream: ReadableStream) {
    if (this._closed) {
      return;
    }

    if (this._currentReader) {
      try {
        await this._currentReader.cancel();
      } catch (_e) {
      }
    }

    this._currentReader = newStream.getReader();

    this._pumpStream();

    this._switches++;
  }

  private async _pumpStream() {
    if (!this._currentReader || !this._controller || this._closed) {
      return;
    }

    try {
      while (true) {
        const { done, value } = await this._currentReader.read();

        if (done) {
          break;
        }

        if (this._closed) {
          break;
        }

        try {
          this._controller.enqueue(value);
        } catch (_enqueueError) {
          break;
        }
      }
    } catch (error: any) {
      if (!this._closed && error?.code !== 'ERR_INVALID_STATE') {
        console.log('[SwitchableStream] Pump error:', error?.message || error);
      }
    }
  }

  close() {
    if (this._closed) {
      return;
    }

    this._closed = true;

    if (this._currentReader) {
      try {
        this._currentReader.cancel();
      } catch (_e) {
      }
    }

    try {
      this._controller?.terminate();
    } catch (_e) {
    }
  }

  get switches() {
    return this._switches;
  }
}
