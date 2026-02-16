# dzeck.dev - AI-Powered Full-Stack Developer

## Overview
dzeck.dev is a Bolt.new-style AI coding assistant web application. Users describe what they want to build in natural language, and the AI generates complete, working applications inside a WebContainer environment with live code editing, terminal, and preview. The app features a modern landing page for non-authenticated users and a full IDE-like workspace for authenticated users.

**Current State**: MVP functional - Landing page, Auth (Replit OpenID Connect), AI chat with code generation, WebContainer runtime, live preview, user profile page. Conversation continuation via Gemini-style endpoint with real `conversation_id` support.

## Tech Stack
- **Framework**: Remix v2 + Vite (React 18)
- **Server**: Express 5 (custom server in `server/index.ts`)
- **Styling**: UnoCSS + SCSS
- **State Management**: nanostores + @nanostores/react
- **Code Editor**: CodeMirror 6
- **Terminal**: xterm.js
- **Runtime**: WebContainer API (in-browser Node.js)
- **AI**: Kimi K2.5 Thinking (`kimi-k2.5-thinking`) via Gemini-style API proxy endpoint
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
│   │   ├── api.chat.ts           # Chat API endpoint (with conversation ID mapping)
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
4. **Stream Text Pipeline** - Gemini-format SSE streaming with retry (2 retries, 120s timeout)
5. **Security Guard** - Output scanning for dangerous patterns
6. **Error Feedback Store** - Captures runtime errors for AI auto-fix
7. **Project Memory Store** - Persistent project context in localStorage
8. **Conversation Continuation** - Auto-continue for long outputs (5 segments max)
9. **SwitchableStream** - Hot-swappable ReadableStream with safe close/enqueue handling
10. **Message Parser** - Parses `<boltArtifact>` and `<boltAction>` tags
11. **Action Runner** - Executes file writes/shell commands in WebContainer
12. **Workbench Store** - Manages editor, terminal, preview state
13. **Chat Persistence** - IndexedDB-backed chat history with URL sync
14. **Theme System** - Light/dark mode with system detection
15. **Landing Page** - Modern SEO-friendly homepage for non-authenticated users

### Conversation ID Flow (Server-Side Mapping via Gemini Endpoint)
1. Client sends `conversationId` (IndexedDB chatId) in each request body
2. `api.chat.ts` maintains a `kimiConversationMap` (Map<clientChatId, kimiConvId>)
3. On first request, no Kimi conversation ID exists -> sends to Gemini endpoint without it
4. `stream-text.ts` parses Gemini-format SSE, captures `conversation_id` from response chunks
5. `onFinish` callback stores the mapping: clientChatId -> kimiConvId
6. Subsequent requests for the same chat send `conversation_id` in the Gemini request body
7. Kimi backend receives the `conversation_id` and continues the existing conversation context
8. **WORKING**: The Gemini endpoint (`/v1beta/models/...`) properly supports `conversation_id` in request body for conversation continuation

### Auth Flow (Multi-User)
1. User clicks "Masuk" or "Mulai Sekarang" on landing page
2. Redirects to `/api/login` -> Replit OIDC authorization
3. Callback to `/api/callback` -> validates tokens, upserts user in DB
4. Session stored in PostgreSQL via connect-pg-simple (per user)
5. Authenticated users see the AI chat workspace
6. Profile accessible at `/profile` (click avatar in header)
7. Logout via `/api/logout` destroys session

### API Configuration
- **Endpoint**: `https://api-kimi--ngizvd1.replit.app/v1beta/models/kimi-k2.5-thinking:streamGenerateContent` (Gemini-style)
- **Proxy Repository**: https://github.com/dugongyete-ui/ApiAi-Kimi
- **Model**: `kimi-k2.5-thinking`
- **Max Tokens**: 8192
- **Timeout**: 120 seconds per request
- **Retry Logic**: 2 retries with exponential backoff (1s, 2s)
- **Proxy Architecture**: Express server with multi-format adapters (Claude, OpenAI, Gemini) -> Kimi Connect RPC V2 API
- **Available Proxy Endpoints** (tested Feb 16, 2026):
  - `/v1/messages` (Claude format) - Works but NO conversation continuation support
  - `/v1/chat/completions` (OpenAI format) - Works, standard format, NO conversation continuation
  - `/v1beta/models/:model:streamGenerateContent` (Gemini format) - Works WITH conversation continuation via `conversation_id` in body (SELECTED)

### API Endpoint Test Results (Feb 16, 2026)
| Endpoint | Format | Stream | Conv ID Returned | Conv Continuation |
|----------|--------|--------|------------------|-------------------|
| `/v1/messages` | Claude SSE | Yes | message.id only | NO |
| `/v1/chat/completions` | OpenAI SSE | Yes | request id only | NO |
| `/v1beta/models/...:streamGenerateContent` | Gemini SSE | Yes | conversation_id in every chunk | YES (via body) |

## Database Schema
- **users**: id (serial PK), username (unique), email, first_name, last_name, profile_image_url, created_at, updated_at
- **session**: sid (PK), sess (json), expire (managed by connect-pg-simple)
- **conversation_mappings**: client_chat_id (text PK), kimi_conversation_id (text), created_at, updated_at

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
node_modules/.bin/tsx server/index.ts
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

## Recent Changes (Feb 17, 2026) - Latest Session
- **FIXED: Remix Package Version Mismatch** - Semua `@remix-run/*` packages diselaraskan ke v2.17.4 (sebelumnya mix v2.10.2 dan v2.17.4 menyebabkan type errors dan runtime issues)
- **FIXED: Slow Dev Server Startup** - Ditambahkan `optimizeDeps.include` di vite.config.ts untuk pre-bundle 40+ dependencies, menghilangkan full page reload saat cold start
- **FIXED: Hydration Mismatch Error** - entry.client.tsx diperbaiki dari `hydrateRoot(document.getElementById('root')!)` ke `hydrateRoot(document)` agar sesuai dengan Remix Layout pattern
- **FIXED: TypeScript Errors di API Routes** - `request.json<T>()` diganti ke `(await request.json()) as T` karena Remix v2.17.4 tidak mendukung generic pada `json()`
- **REMOVED: Unused Cloudflare Packages** - `@remix-run/cloudflare` dan `@remix-run/cloudflare-pages` dihapus (project berjalan di Express, bukan Cloudflare)
- **OPTIMIZED: Vite Server Config** - Ditambahkan `optimizeDeps.holdUntilCrawlEnd: false` di server/index.ts untuk startup yang lebih cepat

## Previous Changes (Feb 16, 2026)
- **IMPLEMENTED: Persistent Conversation Map** - `kimiConversationMap` dipindahkan dari in-memory Map ke tabel PostgreSQL `conversation_mappings`. Mapping chatId → kimiConvId sekarang bertahan saat server restart.
- **FIXED: chatId Belum Ada Saat Pesan Pertama** - Ditambahkan `useEffect` di `Chat.client.tsx` untuk pre-generate chatId via `getNextId()` sebelum pesan pertama dikirim, memastikan `conversationId` selalu terkirim ke API.
- **FIXED: ERR_INVALID_STATE Stream Error** - `SwitchableStream._pumpStream()` mencoba `enqueue()` setelah controller sudah ditutup. Ditambahkan `_closed` flag, safe try/catch di `enqueue()`, dan guard check di seluruh method.
- **FIXED: Conversation Tidak Melanjutkan (Chat Baru Terus)** - Diganti dari endpoint Claude (`/v1/messages`) ke Gemini (`/v1beta/models/...:streamGenerateContent`) yang mendukung `conversation_id` di request body.
- **FIXED: Build/Response Stuck** - Timeout ditingkatkan dari 60s ke 120s. Format parsing disesuaikan untuk Gemini SSE (candidates/parts).
- **UPGRADED: Model** - Dari `kimi-k2-0905-preview` ke `kimi-k2.5-thinking` (lebih baru, mendukung thinking).
- **UPGRADED: Payload Format** - Dari Claude format ke Gemini format untuk kompatibilitas penuh dengan conversation continuation.

## Previous Changes (Feb 16, 2026)
- **FIXED: Conversation ID Stale Body** - `chatId` di `useChat` body menggunakan `useStore(chatId)` + `useMemo`
- **FIXED: App Startup Stuck** - Workflow diperbaiki dari `npx tsx` ke `node_modules/.bin/tsx`
- **FIXED: Preview 504 Errors** - Vite optimization cache di-clear
- **FIXED: Tombol Kirim Tidak Muncul** - SendButton selalu terrender + fallback onInput handler
- **FIXED: Action Status Stuck** - computed store di Artifact.tsx diperbaiki dengan useMemo
- **FIXED: Percakapan Membuat Chat Baru di Kimi** - Server-side mapping kimiConversationMap
- **FIXED: Riwayat Chat Klik ke Home** - Bug stale closure diperbaiki dengan useRef + useCallback
- **FIXED: npm install Diulang Terus** - System prompt AI diupdate
- **FIXED: AI Not Generating Artifacts** - ARTIFACT_REMINDER appended to every request
- **FIXED: Context Tags Visible in Chat** - sanitizeUserMessage()
- **ADDED: Auto-Fix Error System** - Auto-detect runtime errors
- **ADDED: Fix Error Button** - Red "Perbaiki Error" button
- **OPTIMIZED: npm install Speed** - Auto-adds --prefer-offline flag
- Re-created PostgreSQL database, user profile page, multi-user auth

## User Preferences
- Language: Indonesian (Bahasa Indonesia)
- Mobile-first: Touch-friendly interactions, proper sidebar behavior
- SEO-friendly modern landing page
- Uses Replit Auth for authentication (no custom forms)
- Multi-user system (any Replit user can log in)

## Known Issues & Limitations
1. **Sass deprecation warnings** - `@import` rules deprecated di Dart Sass 3.0.0, perlu migrasi ke `@use`
2. **Express v5 peer dep warning** - `@remix-run/express` expects Express v4, project uses Express v5 (works fine at runtime)
3. **Dead Cloudflare files** - `load-context.ts`, `functions/[[path]].ts`, `wrangler.toml`, `worker-configuration.d.ts`, `bindings.sh` masih ada tapi tidak dipakai (aman dihapus)
4. **Hardcoded Kimi API URLs** - API endpoint hardcoded di source code, idealnya dipindah ke environment variable
5. **project-memory.ts SSR risk** - `localStorage` access di constructor tanpa `.client.ts` suffix

## Future Development Roadmap
1. **Sass Migration** - Migrasi `@import` ke `@use` untuk menghilangkan deprecation warnings
3. **Dashboard Enhancement**: Connect profile stats to real data (chat count, project count)
4. **Template Library**: Pre-built templates users can start from
5. **Export/Download**: Allow users to download generated projects as ZIP (already implemented in workbench)
6. **Collaboration**: Multi-user editing on same project
7. **Deployment**: One-click deploy for generated projects
8. **Usage Tracking**: Track AI usage per user
9. **Rate Limiting**: Implement API rate limits per user
10. **Custom Domains**: Allow users to deploy to custom domains
11. **Mobile Optimization**: Further improve mobile IDE experience
12. **Multi-model Support**: Add support for other AI models (Claude, GPT, etc.)
13. **Project Persistence**: Save projects to database instead of just IndexedDB
14. **User Settings**: Theme preferences, language preferences saved to DB
