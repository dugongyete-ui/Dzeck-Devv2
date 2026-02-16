import { atom, map } from 'nanostores';

export interface ProjectMemory {
  techStack: string[];
  framework: string | null;
  cssFramework: string | null;
  database: string | null;
  features: string[];
  fileTree: string[];
  lastModifiedFiles: string[];
  userPreferences: Record<string, string>;
}

const STORAGE_KEY = 'dzeck_project_memory';
const PREF_STORAGE_KEY = 'dzeck_user_preferences';

class ProjectMemoryStore {
  memory = atom<ProjectMemory>({
    techStack: [],
    framework: null,
    cssFramework: null,
    database: null,
    features: [],
    fileTree: [],
    lastModifiedFiles: [],
    userPreferences: {},
  });

  constructor() {
    this.#loadFromStorage();
  }

  updateFromArtifact(content: string) {
    const mem = { ...this.memory.get() };

    const frameworkPatterns: Record<string, RegExp> = {
      react: /["']react["']/i,
      vue: /["']vue["']/i,
      angular: /["']@angular\/core["']/i,
      svelte: /["']svelte["']/i,
      nextjs: /["']next["']/i,
      remix: /["']@remix-run/i,
      astro: /["']astro["']/i,
    };

    for (const [name, pattern] of Object.entries(frameworkPatterns)) {
      if (pattern.test(content)) {
        mem.framework = name;
        if (!mem.techStack.includes(name)) {
          mem.techStack.push(name);
        }
      }
    }

    const cssPatterns: Record<string, RegExp> = {
      tailwind: /tailwindcss/i,
      bootstrap: /bootstrap/i,
      'material-ui': /@mui\//i,
      'chakra-ui': /@chakra-ui/i,
      'styled-components': /styled-components/i,
    };

    for (const [name, pattern] of Object.entries(cssPatterns)) {
      if (pattern.test(content)) {
        mem.cssFramework = name;
        if (!mem.techStack.includes(name)) {
          mem.techStack.push(name);
        }
      }
    }

    const dbPatterns: Record<string, RegExp> = {
      prisma: /prisma/i,
      drizzle: /drizzle/i,
      sqlite: /sqlite|libsql/i,
      mongodb: /mongoose|mongodb/i,
    };

    for (const [name, pattern] of Object.entries(dbPatterns)) {
      if (pattern.test(content)) {
        mem.database = name;
      }
    }

    const filePathRegex = /filePath="([^"]+)"/g;
    let match;
    const modifiedFiles: string[] = [];
    while ((match = filePathRegex.exec(content)) !== null) {
      modifiedFiles.push(match[1]);
      if (!mem.fileTree.includes(match[1])) {
        mem.fileTree.push(match[1]);
      }
    }
    mem.lastModifiedFiles = modifiedFiles;

    if (content.includes('typescript') || content.includes('.ts"') || content.includes('.tsx"')) {
      if (!mem.techStack.includes('typescript')) {
        mem.techStack.push('typescript');
      }
    }

    this.memory.set(mem);
    this.#saveToStorage();
  }

  setUserPreference(key: string, value: string) {
    const mem = { ...this.memory.get() };
    mem.userPreferences[key] = value;
    this.memory.set(mem);
    this.#saveToStorage();
  }

  formatForPrompt(): string {
    const mem = this.memory.get();

    if (mem.techStack.length === 0 && !mem.framework) return '';

    const parts: string[] = ['<project_memory>'];

    if (mem.framework) {
      parts.push(`  Framework: ${mem.framework}`);
    }

    if (mem.cssFramework) {
      parts.push(`  CSS Framework: ${mem.cssFramework}`);
    }

    if (mem.database) {
      parts.push(`  Database: ${mem.database}`);
    }

    if (mem.techStack.length > 0) {
      parts.push(`  Tech Stack: ${mem.techStack.join(', ')}`);
    }

    if (mem.lastModifiedFiles.length > 0) {
      parts.push(`  Recently Modified: ${mem.lastModifiedFiles.slice(-5).join(', ')}`);
    }

    if (mem.fileTree.length > 0) {
      parts.push(`  Project Files: ${mem.fileTree.slice(0, 20).join(', ')}${mem.fileTree.length > 20 ? '...' : ''}`);
    }

    const prefs = Object.entries(mem.userPreferences);
    if (prefs.length > 0) {
      parts.push(`  User Preferences:`);
      for (const [k, v] of prefs) {
        parts.push(`    ${k}: ${v}`);
      }
    }

    parts.push('</project_memory>');

    return parts.join('\n');
  }

  clearMemory() {
    this.memory.set({
      techStack: [],
      framework: null,
      cssFramework: null,
      database: null,
      features: [],
      fileTree: [],
      lastModifiedFiles: [],
      userPreferences: {},
    });
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(PREF_STORAGE_KEY);
    } catch {}
  }

  #loadFromStorage() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        this.memory.set({ ...this.memory.get(), ...parsed });
      }
    } catch {}
  }

  #saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.memory.get()));
    } catch {}
  }
}

export const projectMemoryStore = new ProjectMemoryStore();
