export interface SecurityCheckResult {
  safe: boolean;
  warnings: string[];
  blockedActions: string[];
}

const PROTECTED_FILES = [
  '.env',
  '.env.local',
  '.env.production',
  'package-lock.json',
  'pnpm-lock.yaml',
  'yarn.lock',
];

const DANGEROUS_PATTERNS = [
  { pattern: /process\.env\.\w+\s*=/, label: 'Direct env variable mutation' },
  { pattern: /eval\s*\(/, label: 'Use of eval()' },
  { pattern: /document\.write\s*\(/, label: 'Use of document.write()' },
  { pattern: /innerHTML\s*=(?!=)/, label: 'Direct innerHTML assignment' },
  { pattern: /rm\s+-rf\s+\//, label: 'Dangerous rm -rf command' },
  { pattern: /DROP\s+TABLE/i, label: 'SQL DROP TABLE command' },
  { pattern: /DELETE\s+FROM\s+\w+\s*;?\s*$/im, label: 'Unrestricted DELETE statement' },
];

const SECRET_PATTERNS = [
  /(?:api[_-]?key|secret|token|password|credential)\s*[:=]\s*['"][^'"]{8,}['"]/gi,
  /(?:sk|pk)[-_](?:live|test)[-_]\w{20,}/gi,
  /ghp_\w{36}/gi,
  /(?:AIza|AKIA)\w{30,}/gi,
];

export function checkOutputSecurity(content: string): SecurityCheckResult {
  const warnings: string[] = [];
  const blockedActions: string[] = [];

  for (const { pattern, label } of DANGEROUS_PATTERNS) {
    if (pattern.test(content)) {
      warnings.push(label);
    }
  }

  for (const pattern of SECRET_PATTERNS) {
    if (pattern.test(content)) {
      warnings.push('Potential secret/API key detected in output');
      break;
    }
  }

  return {
    safe: blockedActions.length === 0,
    warnings,
    blockedActions,
  };
}

export function isProtectedFile(filePath: string): boolean {
  return PROTECTED_FILES.some((f) => filePath.endsWith(f));
}

export function maskSecrets(content: string): string {
  let masked = content;

  for (const pattern of SECRET_PATTERNS) {
    masked = masked.replace(pattern, (match) => {
      const visible = match.slice(0, 8);
      return `${visible}${'*'.repeat(Math.max(match.length - 8, 4))}`;
    });
  }

  return masked;
}

export function sanitizeShellCommand(command: string): { safe: boolean; reason?: string } {
  const dangerous = [
    { pattern: /rm\s+-rf\s+\/(?!\w)/, reason: 'Attempting to delete root filesystem' },
    { pattern: /:\(\)\s*\{\s*:\|:&\s*\}/, reason: 'Fork bomb detected' },
    { pattern: />\s*\/dev\/sd/, reason: 'Writing to block device' },
    { pattern: /mkfs/, reason: 'Filesystem format command' },
    { pattern: /dd\s+if=.*of=\/dev/, reason: 'Dangerous dd command' },
  ];

  for (const { pattern, reason } of dangerous) {
    if (pattern.test(command)) {
      return { safe: false, reason };
    }
  }

  return { safe: true };
}
