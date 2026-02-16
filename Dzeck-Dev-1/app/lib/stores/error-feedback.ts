import { atom } from 'nanostores';

export interface RuntimeError {
  message: string;
  source: 'terminal' | 'preview' | 'build';
  timestamp: number;
  file?: string;
  line?: number;
}

const MAX_ERRORS = 10;

class ErrorFeedbackStore {
  errors = atom<RuntimeError[]>([]);
  autoFixEnabled = atom<boolean>(true);

  addError(error: RuntimeError) {
    const current = this.errors.get();

    const isDuplicate = current.some(
      (e) => e.message === error.message && Date.now() - e.timestamp < 5000
    );

    if (isDuplicate) return;

    const updated = [...current, error].slice(-MAX_ERRORS);
    this.errors.set(updated);
  }

  getRecentErrors(maxAge: number = 30000): RuntimeError[] {
    const now = Date.now();
    return this.errors.get().filter((e) => now - e.timestamp < maxAge);
  }

  formatErrorsForPrompt(): string {
    const recent = this.getRecentErrors();
    if (recent.length === 0) return '';

    const errorLines = recent.map((e) => {
      let line = `[${e.source}] ${e.message}`;
      if (e.file) line += ` (in ${e.file}`;
      if (e.line) line += `:${e.line}`;
      if (e.file) line += ')';
      return line;
    });

    return `<runtime_errors>\nThe following errors occurred during execution:\n${errorLines.join('\n')}\nPlease fix these errors in your response.\n</runtime_errors>`;
  }

  clearErrors() {
    this.errors.set([]);
  }

  parseTerminalOutput(output: string): RuntimeError | null {
    const errorPatterns = [
      { pattern: /Error:\s*(.+?)(?:\n|$)/i, source: 'terminal' as const },
      { pattern: /SyntaxError:\s*(.+?)(?:\n|$)/i, source: 'terminal' as const },
      { pattern: /TypeError:\s*(.+?)(?:\n|$)/i, source: 'terminal' as const },
      { pattern: /ReferenceError:\s*(.+?)(?:\n|$)/i, source: 'terminal' as const },
      { pattern: /Cannot find module\s+'(.+?)'/i, source: 'terminal' as const },
      { pattern: /ENOENT:\s*(.+?)(?:\n|$)/i, source: 'terminal' as const },
      { pattern: /failed to compile/i, source: 'build' as const },
      { pattern: /Module not found:\s*(.+?)(?:\n|$)/i, source: 'build' as const },
    ];

    for (const { pattern, source } of errorPatterns) {
      const match = output.match(pattern);
      if (match) {
        const fileMatch = output.match(/(?:at\s+)?(?:\/[\w./\-]+|[\w./\-]+\.(?:ts|tsx|js|jsx|css|html)):?(\d+)?/);
        return {
          message: match[0].trim(),
          source,
          timestamp: Date.now(),
          file: fileMatch ? fileMatch[0].split(':')[0] : undefined,
          line: fileMatch?.[1] ? parseInt(fileMatch[1]) : undefined,
        };
      }
    }

    return null;
  }
}

export const errorFeedbackStore = new ErrorFeedbackStore();
