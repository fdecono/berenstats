#!/usr/bin/env bash
# berenstats — local dev bootstrap
# Usage: ./dev.sh [--reset]
#   --reset  Wipes the DB volume and re-applies all migrations from scratch.
#            Use this the first time, or after migration changes.

set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

RESET=false
for arg in "$@"; do
  [[ "$arg" == "--reset" ]] && RESET=true
done

echo "🏟  berenstats dev bootstrap"
echo ""

# ── 1. Database ──────────────────────────────────────────────────────────────

if $RESET; then
  echo "⚠️  Resetting database (all data will be lost)..."
  docker compose down -v
fi

echo "▶  Starting PostgreSQL + Redis..."
docker compose up -d postgres redis

echo "⏳ Waiting for PostgreSQL to be healthy (migrations may take a moment)..."
for i in $(seq 1 60); do
  STATUS=$(docker inspect -f '{{.State.Health.Status}}' berenstats-db 2>/dev/null || echo "pending")
  if [ "$STATUS" = "healthy" ]; then
    break
  fi
  if [ "$i" -eq 60 ]; then
    echo "❌ PostgreSQL did not become healthy after 60s."
    echo "   Check logs: docker compose logs postgres"
    exit 1
  fi
  sleep 1
done
echo "✅ Database ready"
echo ""

# ── 2. API ───────────────────────────────────────────────────────────────────

echo "▶  Starting Go API (port 8080)..."
cd "$ROOT/api"
go run main.go &
API_PID=$!
echo "   API PID: $API_PID"

# Give the API a moment to start
sleep 2
echo ""

# ── 3. Web ───────────────────────────────────────────────────────────────────

echo "▶  Starting Vite dev server (port 5173)..."
cd "$ROOT/web"
npm run dev &
WEB_PID=$!
echo "   Web PID: $WEB_PID"
echo ""

echo "────────────────────────────────────────"
echo "🚀  berenstats running:"
echo "    Frontend → http://localhost:5173"
echo "    API      → http://localhost:8080/api/health"
echo "────────────────────────────────────────"
echo "Press Ctrl+C to stop all servers."
echo ""

# Wait for both, kill both on Ctrl+C
trap 'echo ""; echo "Stopping..."; kill $API_PID $WEB_PID 2>/dev/null; exit 0' INT TERM
wait $API_PID $WEB_PID
