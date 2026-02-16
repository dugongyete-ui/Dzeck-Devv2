export interface FileContext {
  path: string;
  content: string;
  size: number;
}

const MAX_CONTEXT_TOKENS = 12000;
const AVG_CHARS_PER_TOKEN = 4;
const MAX_CONTEXT_CHARS = MAX_CONTEXT_TOKENS * AVG_CHARS_PER_TOKEN;

const IMPORTANT_FILES = [
  'package.json',
  'tsconfig.json',
  'vite.config',
  '.env',
  'tailwind.config',
  'next.config',
  'remix.config',
  'astro.config',
];

const SKIP_PATTERNS = [
  /node_modules/,
  /\.git\//,
  /dist\//,
  /build\//,
  /\.lock$/,
  /\.map$/,
  /\.min\./,
];

export function optimizeContext(files: FileContext[], mentionedFiles: string[]): string {
  const prioritized: FileContext[] = [];
  const remaining: FileContext[] = [];

  for (const file of files) {
    if (shouldSkipFile(file.path)) continue;

    const isMentioned = mentionedFiles.some((f) => file.path.includes(f));
    const isImportant = IMPORTANT_FILES.some((f) => file.path.includes(f));

    if (isMentioned || isImportant) {
      prioritized.push(file);
    } else {
      remaining.push(file);
    }
  }

  remaining.sort((a, b) => a.size - b.size);

  let totalChars = 0;
  const selected: FileContext[] = [];

  for (const file of prioritized) {
    const content = truncateFile(file.content);
    totalChars += content.length;
    selected.push({ ...file, content });
  }

  for (const file of remaining) {
    if (totalChars >= MAX_CONTEXT_CHARS) break;

    const content = truncateFile(file.content);
    if (totalChars + content.length > MAX_CONTEXT_CHARS) continue;

    totalChars += content.length;
    selected.push({ ...file, content });
  }

  if (selected.length === 0) return '';

  const parts = selected.map((f) => `=== ${f.path} ===\n${f.content}`);
  return `<project_context>\n${parts.join('\n\n')}\n</project_context>`;
}

function truncateFile(content: string, maxLines: number = 100): string {
  const lines = content.split('\n');
  if (lines.length <= maxLines) return content;

  const head = lines.slice(0, maxLines / 2);
  const tail = lines.slice(-maxLines / 4);

  return [...head, `\n... (${lines.length - head.length - tail.length} lines truncated) ...\n`, ...tail].join('\n');
}

function shouldSkipFile(path: string): boolean {
  return SKIP_PATTERNS.some((p) => p.test(path));
}

export function summarizeFileTree(files: FileContext[]): string {
  const tree = files
    .filter((f) => !shouldSkipFile(f.path))
    .map((f) => f.path)
    .sort();

  if (tree.length === 0) return '';

  return `<file_tree>\n${tree.join('\n')}\n</file_tree>`;
}
