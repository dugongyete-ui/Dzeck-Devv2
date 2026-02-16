# dzeck.dev - AI-Powered Full-Stack Developer

## Overview
dzeck.dev is a Bolt.new-style AI coding assistant web application. Users describe what they want to build in natural language, and the AI generates complete, working applications inside a WebContainer environment with live code editing, terminal, and preview. The app features a modern landing page for non-authenticated users and a full IDE-like workspace for authenticated users.

**Current State**: MVP functional - Landing page, Auth (Replit OpenID Connect), AI chat with code generation, WebContainer runtime, live preview, user profile page.

## Tech Stack
- **Framework**: Remix v2 + Vite (React 18)
- **Server**: Express 5 (custom server in `server/index.ts`)
- **Styling**: UnoCSS + SCSS
- **State Management**: nanostores + @nanostores/react
- **Code Editor**: CodeMirror 6
- **Terminal**: xterm.js
- **Runtime**: WebContainer API (in-browser Node.js)
- **AI**: Kimi K2 (kimi-k2-0905-preview) via custom API proxy
- **Auth**: Replit Auth (OpenID Connect) with Passport.js - multi-user
- **Database**: PostgreSQL (Neon-backed via Replit)
- **ORM**: Drizzle ORM
- **Session**: express-session + connect-pg-simple (PostgreSQL-backed)
- **Animations**: Framer Motion
- **UI Components**: Radix UI (Dialog, Dropdown)
- **Package Manager**: pnpm 9.4.0

## Project Architecture

### Directory Structure
```
/
├── app/                          # Remix frontend
│   ├── components/
│   │   ├── chat/                 # Chat UI (BaseChat, Chat.client, Messages, etc.)
│   │   ├── editor/codemirror/    # Code editor (CodeMirror 6)
│   │   ├── header/               # App header (with profile link)
│   │   ├── landing/              # Landing page (LandingPage.tsx)
│   │   ├── profile/              # User profile page (ProfilePage.tsx)
│   │   ├── sidebar/              # Sidebar with chat history
│   │   ├── ui/                   # Reusable UI components
│   │   └── workbench/            # Editor + Terminal + Preview workspace
│   ├── hooks/                    # React hooks (use-auth.ts)
│   ├── lib/
│   │   ├── .server/llm/          # Server-side AI pipeline (15-layer system)
│   │   ├── hooks/                # Custom hooks (message parser, shortcuts, etc.)
│   │   ├── persistence/          # IndexedDB chat history
│   │   ├── runtime/              # Message parser + action runner
│   │   ├── stores/               # Nanostores (chat, editor, files, theme, etc.)
│   │   └── webcontainer/         # WebContainer API integration
│   ├── routes/                   # Remix routes
│   │   ├── _index.tsx            # Home (Landing or Chat based on auth)
│   │   ├── profile.tsx           # User profile page
│   │   ├── chat.$id.tsx          # Chat by ID
│   │   ├── api.chat.ts           # Chat API endpoint
│   │   └── api.enhancer.ts       # Prompt enhancer API
│   ├── styles/                   # SCSS styles
│   └── utils/                    # Utilities
├── server/                       # Express server
│   ├── index.ts                  # Main server entry
│   └── replit_integrations/auth/ # Replit Auth (OpenID Connect)
│       ├── index.ts              # Re-exports
│       ├── replitAuth.ts         # OIDC setup, passport, login/callback/logout
│       ├── routes.ts             # /api/auth/user endpoint
│       └── storage.ts            # User DB operations (Drizzle)
├── shared/                       # Shared types/schema
│   ├── models/auth.ts            # Users + Sessions Drizzle schema
│   └── schema.ts                 # Schema exports
├── public/                       # Static assets
├── setup.sh                      # Auto-setup script (dependency check, db push)
├── drizzle.config.ts             # Drizzle Kit config
├── vite.config.ts                # Vite config (allowedHosts: true)
├── uno.config.ts                 # UnoCSS config
└── tsconfig.json                 # TypeScript config
```

### 15-Layer AI System
1. **Intent Classifier** - Classifies user messages into 12 intent types (supports Indonesian)
2. **Mode Controller** - Configures AI behavior per intent type (temp, max tokens, etc.)
3. **System Prompt Engine** - 400+ line prompt with 7-step reasoning protocol
4. **Stream Text Pipeline** - SSE streaming with retry (2 retries, exponential backoff)
5. **Security Guard** - Output scanning for dangerous patterns
6. **Error Feedback Store** - Captures runtime errors for AI auto-fix
7. **Project Memory Store** - Persistent project context in localStorage
8. **Conversation Continuation** - Auto-continue for long outputs (5 segments max)
9. **SwitchableStream** - Hot-swappable ReadableStream for seamless continuation
10. **Message Parser** - Parses `<boltArtifact>` and `<boltAction>` tags
11. **Action Runner** - Executes file writes/shell commands in WebContainer
12. **Workbench Store** - Manages editor, terminal, preview state
13. **Chat Persistence** - IndexedDB-backed chat history with URL sync
14. **Theme System** - Light/dark mode with system detection
15. **Landing Page** - Modern SEO-friendly homepage for non-authenticated users

### Auth Flow (Multi-User)
1. User clicks "Masuk" or "Mulai Sekarang" on landing page
2. Redirects to `/api/login` → Replit OIDC authorization
3. Callback to `/api/callback` → validates tokens, upserts user in DB
4. Session stored in PostgreSQL via connect-pg-simple (per user)
5. Authenticated users see the AI chat workspace
6. Profile accessible at `/profile` (click avatar in header)
7. Logout via `/api/logout` destroys session

### API Configuration
- **Endpoint**: `https://api-kimi--ngizvd1.replit.app/v1/messages`
- **Model**: `kimi-k2-0905-preview`
- **Max Tokens**: 8192
- **Retry Logic**: 2 retries with exponential backoff (1s, 2s)

## Database Schema
- **users**: id (serial PK), username (unique), email, first_name, last_name, profile_image_url, created_at, updated_at
- **session**: sid (PK), sess (json), expire (managed by connect-pg-simple)

## Environment Variables (Required)
- `DATABASE_URL` - PostgreSQL connection string (auto-set by Replit)
- `SESSION_SECRET` - Session encryption secret
- `REPL_ID` - Replit project ID (auto-set)
- `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD`, `PGDATABASE` - DB connection details (auto-set)

## How to Run
```bash
# Auto setup (installs deps, checks env, pushes DB schema)
./setup.sh

# Start development server
npx tsx server/index.ts
```

## Routes
| Route | Description |
|-------|-------------|
| `/` | Landing page (publik) / Chat workspace (authenticated) |
| `/profile` | Halaman profil user |
| `/chat/:id` | Chat berdasarkan ID |
| `/api/login` | Login via Replit Auth |
| `/api/callback` | Auth callback |
| `/api/logout` | Logout |
| `/api/auth/user` | Get current user data |
| `/api/chat` | Chat API (POST) |
| `/api/enhancer` | Prompt enhancer API |

## Recent Changes (Feb 16, 2026) - Latest Session
- **FIXED: Tombol Kirim Tidak Muncul** - SendButton sekarang selalu terrender (tidak pakai AnimatePresence yang delay). Ditambahkan fallback `onInput` handler untuk sinkronisasi input pada mobile saat hydration lambat. Jika user ketik tapi React belum sync, tombol tetap bisa mengirim dengan membaca DOM textarea langsung.
- **FIXED: Action Status Stuck (npm install/dev tidak terceklis)** - `computed` store di Artifact.tsx dibuat ulang setiap render, menyebabkan subscription hilang dan status tidak update. Diperbaiki dengan `useMemo` agar computed store stabil dan status update real-time.
- **FIXED: Percakapan Membuat Chat Baru di Kimi** - Sistem mengirim `conversation_id` dari IndexedDB (angka "1","2") yang tidak valid untuk Kimi, sehingga Kimi selalu membuat chat baru. Dihapus pengiriman `conversation_id` karena seluruh message history sudah dikirim setiap request.
- **FIXED: Riwayat Chat Klik ke Home** - Bug stale closure di `useChatHistory`: `urlId` menggunakan useState yang tertangkap closure lama, sehingga urlId tidak tersimpan ke IndexedDB. Diperbaiki dengan `useRef` untuk urlId dan `useCallback` untuk `storeMessageHistory` agar selalu baca nilai terbaru.
- **FIXED: npm install Diulang Terus** - System prompt AI diupdate dengan aturan baru: jika npm install sudah dijalankan, hanya install package baru saja (`npm install new-pkg`), jangan re-run full npm install atau npm run dev.

## Previous Changes (Feb 16, 2026)
- **FIXED: AI Not Generating Artifacts** - Strengthened system prompt with ARTIFACT_REMINDER appended to every request.
- **FIXED: Context Tags Visible in Chat** - Tags stripped from displayed user messages via `sanitizeUserMessage()`.
- **ADDED: Auto-Fix Error System** - Auto-detects runtime errors and sends fix request to AI.
- **ADDED: Fix Error Button** - Red "Perbaiki Error" button for manual error fix trigger.
- **OPTIMIZED: npm install Speed** - Auto-adds `--prefer-offline` flag.
- **FIXED: Chat API Stuck** - Removed `express.json()` middleware conflict.
- **FIXED: File Watcher Limit** - Added ignored patterns for Vite.
- **FIXED: Prompt Enhancer** - Separate endpoint with dedicated system prompt.
- **FIXED: usePromptEnhancer hook** - Plain text response stream.
- Re-created PostgreSQL database, user profile page, multi-user auth

## User Preferences
- Language: Indonesian (Bahasa Indonesia)
- Mobile-first: Touch-friendly interactions, proper sidebar behavior
- SEO-friendly modern landing page
- Uses Replit Auth for authentication (no custom forms)
- Multi-user system (any Replit user can log in)

## Future Development Roadmap
1. **Dashboard Enhancement**: Connect profile stats to real data (chat count, project count)
2. **Template Library**: Pre-built templates users can start from
3. **Export/Download**: Allow users to download generated projects as ZIP (already implemented in workbench)
4. **Collaboration**: Multi-user editing on same project
5. **Deployment**: One-click deploy for generated projects
6. **Usage Tracking**: Track AI usage per user
7. **Rate Limiting**: Implement API rate limits per user
8. **Custom Domains**: Allow users to deploy to custom domains
9. **Mobile Optimization**: Further improve mobile IDE experience
10. **Multi-model Support**: Add support for other AI models (Claude, GPT, etc.)
11. **Project Persistence**: Save projects to database instead of just IndexedDB
12. **User Settings**: Theme preferences, language preferences saved to DB
