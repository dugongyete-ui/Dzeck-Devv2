#!/bin/bash
echo "======================================"
echo "  dzeck.dev - Auto Setup Script"
echo "======================================"
echo ""

if ! command -v node &> /dev/null; then
    echo "[ERROR] Node.js is not installed."
    echo "[INFO] Please install Node.js >= 18.18.0"
    exit 1
fi

echo "[INFO] Node.js version: $(node --version)"
echo ""

if command -v pnpm &> /dev/null; then
    PKG_MANAGER="pnpm"
else
    echo "[INFO] pnpm not found. Installing pnpm..."
    npm install -g pnpm@9.4.0
    if [ $? -ne 0 ]; then
        echo "[WARN] Failed to install pnpm, using npm instead"
        PKG_MANAGER="npm"
    else
        PKG_MANAGER="pnpm"
    fi
fi

echo "[INFO] Package manager: $PKG_MANAGER ($($PKG_MANAGER --version))"
echo ""

echo "[STEP 1/5] Checking and installing dependencies..."

auto_install_deps() {
    if [ ! -f "package.json" ]; then
        echo "[ERROR] No package.json found!"
        exit 1
    fi

    if [ ! -d "node_modules" ]; then
        echo "[INFO] No node_modules found, installing all dependencies..."
        $PKG_MANAGER install --frozen-lockfile 2>/dev/null || $PKG_MANAGER install
        return $?
    fi

    echo "[INFO] Checking for missing packages from package.json..."
    MISSING_DEPS=0

    DEPS=$(node -e "
        const pkg = require('./package.json');
        const deps = Object.keys(pkg.dependencies || {});
        const devDeps = Object.keys(pkg.devDependencies || {});
        const all = [...deps, ...devDeps];
        all.forEach(d => console.log(d));
    " 2>/dev/null)

    if [ -z "$DEPS" ]; then
        echo "[WARN] Could not parse package.json, running full install..."
        $PKG_MANAGER install
        return $?
    fi

    while IFS= read -r dep; do
        PKG_NAME=$(echo "$dep" | sed 's/@[^/]*$//')

        if [ "${dep:0:1}" = "@" ]; then
            SCOPE=$(echo "$dep" | cut -d'/' -f1)
            NAME=$(echo "$dep" | cut -d'/' -f2)
            CHECK_PATH="node_modules/$SCOPE/$NAME"
        else
            CHECK_PATH="node_modules/$dep"
        fi

        if [ ! -d "$CHECK_PATH" ]; then
            echo "[WARN] Missing: $dep"
            MISSING_DEPS=1
        fi
    done <<< "$DEPS"

    if [ $MISSING_DEPS -eq 1 ]; then
        echo ""
        echo "[INFO] Installing missing dependencies..."
        $PKG_MANAGER install
        return $?
    else
        echo "[OK] All dependencies from package.json are present"
        return 0
    fi
}

auto_install_deps

if [ $? -ne 0 ]; then
    echo ""
    echo "[WARN] Install failed, attempting clean install..."
    rm -rf node_modules
    $PKG_MANAGER install
    if [ $? -ne 0 ]; then
        echo "[ERROR] Dependency installation failed!"
        echo "[INFO] Try manually: rm -rf node_modules && $PKG_MANAGER install"
        exit 1
    fi
fi
echo ""

echo "[STEP 2/5] Checking environment variables..."
REQUIRED_VARS=("DATABASE_URL" "SESSION_SECRET" "REPL_ID")
MISSING_VARS=0
for var in "${REQUIRED_VARS[@]}"; do
    if [ -z "${!var}" ]; then
        echo "[WARN] Missing: $var"
        MISSING_VARS=1
    else
        echo "[OK] $var is set"
    fi
done

OPTIONAL_VARS=("PGHOST" "PGPORT" "PGUSER" "PGPASSWORD" "PGDATABASE")
for var in "${OPTIONAL_VARS[@]}"; do
    if [ -z "${!var}" ]; then
        echo "[INFO] Optional missing: $var (auto-detected from DATABASE_URL)"
    else
        echo "[OK] $var is set"
    fi
done

if [ $MISSING_VARS -eq 1 ]; then
    echo ""
    echo "[WARN] Environment variables yang hilang:"
    echo "  - DATABASE_URL: Buat PostgreSQL database di Replit"
    echo "  - SESSION_SECRET: Set via Secrets tab di Replit"
    echo "  - REPL_ID: Otomatis tersedia di Replit"
fi
echo ""

echo "[STEP 3/5] Pushing database schema..."
if [ -z "$DATABASE_URL" ]; then
    echo "[SKIP] DATABASE_URL tidak ditemukan, lewati push schema"
else
    npx drizzle-kit push 2>&1
    if [ $? -eq 0 ]; then
        echo "[OK] Database schema berhasil dipush"
    else
        echo "[WARN] Database push bermasalah (tabel mungkin sudah ada)"
    fi
fi
echo ""

echo "[STEP 4/5] Checking TypeScript..."
npx tsc --noEmit --skipLibCheck 2>/dev/null
if [ $? -eq 0 ]; then
    echo "[OK] TypeScript check passed"
else
    echo "[WARN] TypeScript ada beberapa issue (non-critical, app tetap jalan)"
fi
echo ""

echo "[STEP 5/5] Verifying build tools..."
TOOLS_OK=1
if ! npx vite --version &> /dev/null; then
    echo "[WARN] Vite not found"
    TOOLS_OK=0
else
    echo "[OK] Vite: $(npx vite --version 2>/dev/null)"
fi

if ! npx tsx --version &> /dev/null; then
    echo "[WARN] tsx not found"
    TOOLS_OK=0
else
    echo "[OK] tsx: $(npx tsx --version 2>/dev/null)"
fi

if ! npx drizzle-kit --version &> /dev/null 2>&1; then
    echo "[WARN] drizzle-kit not found"
    TOOLS_OK=0
else
    echo "[OK] drizzle-kit ready"
fi

if [ $TOOLS_OK -eq 0 ]; then
    echo "[INFO] Some build tools are missing. Running full install..."
    $PKG_MANAGER install
fi
echo ""

echo "======================================"
echo "  Setup selesai!"
echo "======================================"
echo ""
echo "  Jalankan development server:"
echo "    npx tsx server/index.ts"
echo ""
echo "  Tech Stack:"
echo "    - Remix + Vite (React 18)"
echo "    - Express 5 server"
echo "    - PostgreSQL (Neon-backed)"
echo "    - Replit Auth (OpenID Connect)"
echo "    - UnoCSS + SCSS"
echo "    - AI: Kimi K2 (kimi-k2-0905-preview)"
echo ""
echo "  Routes:"
echo "    /           - Landing page (publik) / Chat (auth)"
echo "    /profile    - Halaman profil user"
echo "    /chat/:id   - Chat berdasarkan ID"
echo "    /api/login  - Login via Replit Auth"
echo "    /api/logout - Logout"
echo ""
echo "======================================"
