# dzeck.dev - AI-Powered Full-Stack Developer

## Overview
dzeck.dev is an AI coding assistant web application that enables users to generate complete, working applications from natural language descriptions. It features a live code editing environment, integrated terminal, and a real-time preview, all within a WebContainer. The application provides a modern landing page for public access and a full IDE-like workspace for authenticated users. The project's vision is to streamline application development by leveraging AI to build and deploy functional web applications efficiently.

## User Preferences
- Language: Indonesian (Bahasa Indonesia)
- Mobile-first: Touch-friendly interactions, proper sidebar behavior
- SEO-friendly modern landing page
- Uses Replit Auth for authentication (no custom forms)
- Multi-user system (any Replit user can log in)

## System Architecture
The application is built on Remix v2 + Vite (React 18) with an Express 5 custom server. Styling is managed with UnoCSS and SCSS. State management utilizes nanostores, and the code editor is powered by CodeMirror 6, while xterm.js provides terminal functionality. WebContainer API facilitates an in-browser Node.js runtime for project execution.

A core component is the 15-Layer AI System, which includes:
- **Intent Classifier**: Categorizes user messages for precise AI responses.
- **Mode Controller**: Adjusts AI behavior based on identified intent.
- **System Prompt Engine**: Manages a comprehensive prompt for guiding AI reasoning.
- **Stream Text Pipeline**: Handles Gemini-format SSE streaming with retry mechanisms.
- **Security Guard**: Scans AI output for potentially dangerous patterns.
- **Error Feedback Store**: Captures runtime errors to enable AI-driven auto-fixes.
- **Project Memory Store**: Persists project context across sessions.
- **Conversation Continuation**: Manages multi-segment AI responses.
- **Message Parser & Action Runner**: Interprets AI commands and executes file system operations or shell commands within the WebContainer.
- **Workbench Store**: Manages the state of the editor, terminal, and preview.
- **Chat Persistence**: Stores chat history locally with URL synchronization.
- **Theme System**: Supports light and dark modes.

Authentication is handled via Replit Auth (OpenID Connect) using Passport.js, enabling a multi-user system. User and session data are stored in a PostgreSQL database (Neon-backed) managed by Drizzle ORM and `express-session` with `connect-pg-simple`.

The user interface includes dedicated components for chat, code editing, an application header, landing page, user profile, and a sidebar for chat history. Remix routes handle navigation, including the main workspace, profile page, and chat-specific views. Server-side API endpoints manage chat interactions and prompt enhancement.

## External Dependencies
- **AI Service**: Kimi K2.5 Thinking (`kimi-k2.5-thinking`) accessed via a Gemini-style API proxy endpoint (`https://api-kimi--ngizvd1.replit.app/v1beta/models/kimi-k2.5-thinking:streamGenerateContent`). This endpoint supports `conversation_id` for conversation continuation.
- **Authentication**: Replit Auth (OpenID Connect) for user login.
- **Database**: PostgreSQL (Neon-backed) for persistent data storage.
- **ORM**: Drizzle ORM for database interactions.
- **UI Libraries**: Radix UI for accessible components (Dialog, Dropdown) and Framer Motion for animations.
- **Code Editor**: CodeMirror 6.
- **Terminal Emulator**: xterm.js.
- **In-browser Runtime**: WebContainer API.