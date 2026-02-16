#!/bin/bash
echo "======================================"
echo "  dzeck.dev - Auto Create PostgreSQL"
echo "======================================"
echo ""
echo "Script ini untuk membuat database PostgreSQL"
echo "secara otomatis di Replit."
echo ""

if [ -n "$DATABASE_URL" ]; then
    echo "[INFO] DATABASE_URL sudah ada."
    echo "[INFO] URL: ${DATABASE_URL:0:30}..."
    echo ""

    echo "[CHECK] Menguji koneksi database..."
    if command -v node &> /dev/null; then
        node -e "
          const pg = require('pg');
          const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
          pool.query('SELECT 1').then(() => {
            console.log('[OK] Database terhubung!');
            pool.end();
          }).catch(err => {
            console.error('[ERROR] Gagal terhubung:', err.message);
            pool.end();
            process.exit(1);
          });
        " 2>/dev/null

        if [ $? -eq 0 ]; then
            echo ""
            echo "[STEP] Push schema ke database..."
            npx drizzle-kit push 2>&1
            echo ""
            echo "[OK] Database siap digunakan!"
        fi
    else
        echo "[WARN] Node.js belum terinstall, tidak bisa test koneksi"
    fi
else
    echo "[WARN] DATABASE_URL belum ada."
    echo ""
    echo "Cara membuat database PostgreSQL di Replit:"
    echo ""
    echo "  OTOMATIS (Rekomendasi):"
    echo "  1. Buka tab 'Database' di panel kiri Replit"
    echo "  2. Klik 'Create a database'"
    echo "  3. Replit akan otomatis set DATABASE_URL dan variabel lainnya"
    echo ""
    echo "  MANUAL (via Replit Agent):"
    echo "  1. Minta Replit Agent untuk membuat database:"
    echo "     'Buatkan database PostgreSQL untuk project ini'"
    echo "  2. Agent akan menggunakan tool internal untuk membuat database"
    echo ""
    echo "  Setelah database dibuat, jalankan script ini lagi"
    echo "  untuk push schema."
fi

echo ""
echo "======================================"
echo "  Variabel Database yang Dibutuhkan:"
echo "======================================"
echo ""

DB_VARS=("DATABASE_URL" "PGHOST" "PGPORT" "PGUSER" "PGPASSWORD" "PGDATABASE")
ALL_SET=true
for var in "${DB_VARS[@]}"; do
    if [ -z "${!var}" ]; then
        echo "  [ ] $var - BELUM DIATUR"
        ALL_SET=false
    else
        echo "  [x] $var - Tersedia"
    fi
done

echo ""
if [ "$ALL_SET" = true ]; then
    echo "[OK] Semua variabel database tersedia!"
else
    echo "[INFO] Beberapa variabel belum ada."
    echo "       Variabel PGHOST, PGPORT, dll otomatis diatur"
    echo "       saat membuat database di Replit."
fi

echo ""
echo "======================================"

echo ""
echo "Untuk push schema database:"
echo "  npx drizzle-kit push"
echo ""
echo "Untuk melihat isi database:"
echo "  npx drizzle-kit studio"
echo ""
