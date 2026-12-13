#!/bin/sh
set -eu

echo "🚀 Starting GeekFaka..."

DB_HOST="$(node -e 'console.log(new URL(process.env.DATABASE_URL).hostname)')"
DB_PORT="$(node -e 'const u = new URL(process.env.DATABASE_URL); console.log(u.port || 3306)')"

echo "⏳ Waiting for database at ${DB_HOST}:${DB_PORT}..."

ATTEMPTS=0
MAX_ATTEMPTS=60

until nc -z "$DB_HOST" "$DB_PORT"; do
  ATTEMPTS=$((ATTEMPTS + 1))

  if [ "$ATTEMPTS" -ge "$MAX_ATTEMPTS" ]; then
    echo "❌ Database connection timeout."
    exit 1
  fi

  sleep 2
done

echo "✅ Database is reachable."
echo "✅ Starting Next.js server..."

exec node server.js
