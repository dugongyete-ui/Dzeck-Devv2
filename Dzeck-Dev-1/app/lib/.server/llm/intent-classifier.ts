export type IntentType =
  | 'create_project'
  | 'modify_file'
  | 'add_feature'
  | 'fix_error'
  | 'refactor'
  | 'debug'
  | 'explain'
  | 'change_ui'
  | 'add_dependency'
  | 'optimize'
  | 'security_patch'
  | 'general';

export interface ClassifiedIntent {
  type: IntentType;
  confidence: number;
  context: {
    mentionedFiles: string[];
    mentionedTech: string[];
    hasError: boolean;
    isNewProject: boolean;
  };
}

interface IntentRule {
  patterns: RegExp[];
  weight: number;
  boostIf?: (message: string, ctx: IntentContext) => boolean;
  penalizeIf?: (message: string, ctx: IntentContext) => boolean;
}

interface IntentContext {
  hasExistingProject: boolean;
  hasError: boolean;
  mentionedFiles: string[];
  messageLength: number;
}

const INTENT_RULES: Record<Exclude<IntentType, 'general'>, IntentRule> = {
  create_project: {
    patterns: [
      /\b(buat|create|build|make|generate|scaffold|init|start|new|develop)\b.*\b(project|app|application|website|site|page|landing|portfolio|dashboard|clone|web|sistem|system|platform|tool)\b/i,
      /\b(bikin|bangun|buatkan|buatin|tolong buatkan|coba buat)\b/i,
      /\bfrom scratch\b/i,
      /\bset up\b.*\b(project|app|new)\b/i,
      /\bbuild me\b/i,
      /\bcreate a\b/i,
      /\bmake a\b/i,
      /\bI want a\b.*\b(app|website|page|dashboard|tool)\b/i,
      /\bI need a\b.*\b(app|website|page|dashboard|tool)\b/i,
    ],
    weight: 1.0,
    boostIf: (_, ctx) => !ctx.hasExistingProject,
    penalizeIf: (_, ctx) => ctx.hasExistingProject,
  },
  modify_file: {
    patterns: [
      /\b(edit|modify|change|update|alter|revise|replace|swap|switch)\b.*\b(file|code|component|function|class|method|variable|text|content|value|line)\b/i,
      /\b(ubah|ganti|modif|rubah|tukar)\b/i,
      /\bchange\s+(the|this|that|my)\b/i,
      /\breplace\s+(the|this|that)\b/i,
      /\brename\b/i,
      /\bmove\b.*\b(to|from|into)\b/i,
    ],
    weight: 0.9,
    boostIf: (_, ctx) => ctx.mentionedFiles.length > 0,
  },
  add_feature: {
    patterns: [
      /\b(add|tambah|include|implement|integrate|put|insert|embed)\b.*\b(feature|fitur|functionality|button|form|page|section|modal|dialog|notification|toast|search|filter|sort|pagination|auth|login|signup|register|upload|download|share|comment|like|rating|cart|checkout|payment|sidebar|navbar|footer|header|menu|dropdown|tab|accordion|carousel|slider|tooltip|popover|avatar|badge|chip|progress|skeleton|spinner|switch|toggle|dark mode|theme|animation|transition|scroll|infinite|lazy|virtual|drag|drop|resize|zoom|map|chart|graph|table|list|grid|card|profile|settings|dashboard|analytics|notification|email|sms|push|webhook|api|endpoint|route)\b/i,
      /\b(tambahkan|masukkan|pasang|sertakan)\b/i,
      /\bI want to add\b/i,
      /\bcan you add\b/i,
      /\badd\s+(a|an|the|some)\b/i,
    ],
    weight: 0.9,
    boostIf: (_, ctx) => ctx.hasExistingProject,
  },
  fix_error: {
    patterns: [
      /\b(fix|solve|resolve|repair|debug|patch|correct)\b.*\b(error|bug|issue|problem|crash|failure|exception)\b/i,
      /\b(perbaiki|betulin|fixing|benerin|perbaikin)\b/i,
      /\berror\b.*\b(message|log|stack|trace|output)\b/i,
      /\bnot working\b/i,
      /\bdoesn'?t work\b/i,
      /\bisn'?t working\b/i,
      /\bbroken\b/i,
      /\bcrash(es|ed|ing)?\b/i,
      /\btidak (bisa|jalan|berfungsi|work|mau|berjalan)\b/i,
      /\bgagal\b/i,
      /\bkenapa (error|gagal|rusak)\b/i,
      /\b(TypeError|SyntaxError|ReferenceError|RangeError|URIError)\b/i,
      /\bCannot (find|read|resolve)\b/i,
      /\bModule not found\b/i,
      /\bUnexpected token\b/i,
      /\bfailed to (compile|build|load|start)\b/i,
      /\bEMODULE\b/i,
      /\bENOENT\b/i,
      /\b500\s*(error|internal)\b/i,
      /\b404\s*(error|not found)\b/i,
    ],
    weight: 1.0,
    boostIf: (_, ctx) => ctx.hasError,
  },
  refactor: {
    patterns: [
      /\b(refactor|restructure|reorganize|clean|simplify|improve|modernize|decompose|extract|split)\b.*\b(code|structure|architecture|component|function|module|class|file)\b/i,
      /\b(rapikan|perbaiki struktur|bersihkan kode)\b/i,
      /\bclean up\b/i,
      /\btoo (long|large|big|complex|messy|complicated)\b/i,
      /\bspaghetti\b/i,
      /\bcode smell\b/i,
      /\bDRY\b/i,
      /\bSOLID\b/i,
    ],
    weight: 0.8,
  },
  debug: {
    patterns: [
      /\b(debug|inspect|trace|log|diagnose|investigate|troubleshoot)\b/i,
      /\bwhy (is|does|doesn'?t|isn'?t|won'?t|can'?t)\b/i,
      /\bkenapa\b/i,
      /\bwhat'?s (wrong|happening|going on)\b/i,
      /\bada apa\b/i,
      /\bhow come\b/i,
      /\bit (should|supposed to)\b/i,
      /\bbut (it|I) (get|see|receive)\b/i,
      /\bexpected\b.*\bbut\b/i,
    ],
    weight: 0.8,
    boostIf: (_, ctx) => ctx.hasError,
  },
  explain: {
    patterns: [
      /\b(explain|describe|what is|what are|how does|how do|tell me about|teach me|show me how|walk me through)\b/i,
      /\b(jelaskan|apa itu|apa sih|bagaimana|gimana cara|tolong jelaskan|maksudnya apa)\b/i,
      /\bwhat'?s the (difference|purpose|point|meaning)\b/i,
      /\bcan you explain\b/i,
      /\bI don'?t understand\b/i,
      /\bapa (bedanya|fungsinya|gunanya|tujuannya)\b/i,
    ],
    weight: 0.7,
    penalizeIf: (msg) => msg.length > 200,
  },
  change_ui: {
    patterns: [
      /\b(style|css|design|layout|color|colour|font|theme|responsive|ui|ux|visual|look|appearance|aesthetic)\b/i,
      /\b(warna|tampilan|desain|tema|ukuran|posisi)\b/i,
      /\b(bigger|smaller|wider|narrower|center|align|left|right|top|bottom|margin|padding|gap|space|border|radius|shadow|opacity|blur|gradient|background|foreground)\b/i,
      /\b(move|position|place|put)\b.*\b(left|right|top|bottom|center|middle)\b/i,
      /\b(dark|light)\s*mode\b/i,
      /\b(mobile|desktop|tablet)\s*(view|version|layout)\b/i,
      /\bmake\s+(it|the|this)\s*(look|appear|seem)\b/i,
      /\b(cantik|bagus|jelek|kecil|besar|geser|pindah)\b/i,
    ],
    weight: 0.85,
  },
  add_dependency: {
    patterns: [
      /\b(install|add|include)\b.*\b(package|library|dependency|module|npm|yarn|pnpm)\b/i,
      /\bnpm\s+(install|i|add)\b/i,
      /\b(pasang|install)\b.*\b(paket|library|modul)\b/i,
      /\bI need\b.*\b(package|library)\b/i,
      /\bcan I use\b.*\b(package|library)\b/i,
      /\buse\s+(the\s+)?([\w-]+)\s+(package|library|module)\b/i,
    ],
    weight: 0.7,
  },
  optimize: {
    patterns: [
      /\b(optimize|speed up|performance|faster|slow|improve speed|lazy load|code split|memoize|cache|bundle|minify)\b/i,
      /\b(optimasi|percepat|lambat|lelet|lemot)\b/i,
      /\btoo slow\b/i,
      /\bload(ing)?\s+time\b/i,
      /\brender(ing)?\s+(slow|time|performance)\b/i,
      /\bfirst\s+(paint|contentful|meaningful|load)\b/i,
      /\bbundle\s+size\b/i,
      /\bLighthouse\b/i,
    ],
    weight: 0.8,
  },
  security_patch: {
    patterns: [
      /\b(security|vulnerability|vuln|auth|authentication|authorization|xss|csrf|injection|sanitize|encrypt|decrypt|hash|bcrypt|jwt|token|session|cookie|cors|helmet|rate.?limit|brute.?force|owasp)\b/i,
      /\b(keamanan|proteksi|aman|lindungi)\b/i,
      /\b(API|secret)\s*key\s*(leak|expose|visible|hardcode)\b/i,
      /\bunsafe\b/i,
    ],
    weight: 0.85,
  },
};

const TECH_PATTERNS = [
  /\b(react|vue|angular|svelte|solid\.?js|next\.?js|nuxt|remix|astro|gatsby|ember)\b/i,
  /\b(tailwind|bootstrap|material.?ui|chakra|shadcn|radix|headless.?ui|ant.?design|mantine)\b/i,
  /\b(express|fastify|hono|koa|nest\.?js|node\.?js|deno|bun)\b/i,
  /\b(typescript|javascript|python|rust|go|php|ruby|java|kotlin|swift|dart)\b/i,
  /\b(prisma|drizzle|mongoose|sequelize|typeorm|knex|kysely)\b/i,
  /\b(postgres|mysql|sqlite|mongodb|redis|supabase|firebase|planetscale|neon|turso)\b/i,
  /\b(vite|webpack|rollup|esbuild|parcel|turbopack|swc)\b/i,
  /\b(zustand|jotai|recoil|redux|mobx|xstate|nanostores)\b/i,
  /\b(framer.?motion|gsap|lottie|three\.?js|d3|chart\.?js|recharts)\b/i,
  /\b(stripe|auth0|clerk|lucia|next.?auth|passport)\b/i,
  /\b(zod|yup|joi|ajv|class.?validator)\b/i,
  /\b(tanstack|react.?query|swr|axios|ky|got|ofetch)\b/i,
];

const FILE_PATTERN = /(?:^|\s|["'`])([\w\-./]+\.(?:ts|tsx|js|jsx|css|scss|html|json|md|yaml|yml|env|toml|svg|png|jpg|gif|ico|woff|woff2|ttf|eot))(?:\s|$|,|;|["'`])/g;

export function classifyIntent(message: string, hasExistingProject: boolean): ClassifiedIntent {
  const mentionedFiles: string[] = [];
  let match;

  while ((match = FILE_PATTERN.exec(message)) !== null) {
    mentionedFiles.push(match[1]);
  }

  const mentionedTech: string[] = [];
  for (const pattern of TECH_PATTERNS) {
    const techMatch = message.match(pattern);
    if (techMatch) {
      mentionedTech.push(techMatch[0].toLowerCase());
    }
  }

  const hasError = /error|bug|crash|fail|broken|tidak (bisa|jalan)|not working|gagal|TypeError|SyntaxError|ReferenceError|Cannot find|Module not found|failed to compile/i.test(message);

  const intentCtx: IntentContext = {
    hasExistingProject,
    hasError,
    mentionedFiles,
    messageLength: message.length,
  };

  let bestIntent: IntentType = 'general';
  let bestScore = 0;

  for (const [intentName, rule] of Object.entries(INTENT_RULES)) {
    let matchCount = 0;
    let totalWeight = 0;

    for (const pattern of rule.patterns) {
      if (pattern.test(message)) {
        matchCount++;
      }
    }

    if (matchCount === 0) continue;

    const baseScore = (matchCount / rule.patterns.length) * rule.weight;

    let score = baseScore;

    if (rule.boostIf && rule.boostIf(message, intentCtx)) {
      score *= 1.5;
    }

    if (rule.penalizeIf && rule.penalizeIf(message, intentCtx)) {
      score *= 0.5;
    }

    if (matchCount >= 3) {
      score *= 1.2;
    }

    if (score > bestScore) {
      bestScore = score;
      bestIntent = intentName as IntentType;
    }
  }

  if (bestIntent === 'general' && !hasExistingProject) {
    const looksLikeAppDescription = /\b(with|using|that has|includes?|featuring|dan|pakai|pake|menggunakan)\b/i.test(message) && message.length > 30;
    if (looksLikeAppDescription) {
      bestIntent = 'create_project';
      bestScore = 0.6;
    }
  }

  if (bestIntent === 'general' && hasError) {
    bestIntent = 'fix_error';
    bestScore = 0.7;
  }

  if (bestIntent === 'explain' && message.length > 300 && hasExistingProject) {
    bestIntent = 'general';
    bestScore = 0.5;
  }

  return {
    type: bestIntent,
    confidence: Math.min(bestScore || 0.5, 1.0),
    context: {
      mentionedFiles,
      mentionedTech,
      hasError,
      isNewProject: !hasExistingProject,
    },
  };
}
