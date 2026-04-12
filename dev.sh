#!/usr/bin/env bash
# berenstats — local dev bootstrap
# Usage: ./dev.sh [--reset] [--api]
#   --reset  Wipes the DB volume and re-applies all migrations from scratch.
#            Use this when you need a clean slate.
#   --api    Kills the existing API process and restarts it only.
#            Use this after changing Go code (no DB wipe, no web restart).

set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

RESET=false
API_ONLY=false
for arg in "$@"; do
  [[ "$arg" == "--reset" ]] && RESET=true
  [[ "$arg" == "--api" ]]   && API_ONLY=true
done

echo "🏟  berenstats dev bootstrap"
echo ""

# ── API-only mode ─────────────────────────────────────────────────────────────

if $API_ONLY; then
  echo "▶  Restarting Go API..."
  # Kill any process on port 8080
  lsof -ti:8080 | xargs kill -9 2>/dev/null || true
  sleep 1
  cd "$ROOT/api"
  go run main.go &
  API_PID=$!
  echo "   API PID: $API_PID"
  echo "   API → http://localhost:8080/api/health"
  echo ""
  echo "Press Ctrl+C to stop."
  trap 'kill $API_PID 2>/dev/null; exit 0' INT TERM
  wait $API_PID
  exit 0
fi

# ── 1. Database ───────────────────────────────────────────────────────────────

if $RESET; then
  echo "⚠️  Resetting database (all data will be lost)..."
  docker compose down -v
fi

echo "▶  Starting PostgreSQL + Redis..."
docker compose up -d postgres redis

echo "⏳ Waiting for PostgreSQL to be healthy (migrations may take a moment)..."
for i in $(seq 1 120); do
  STATUS=$(docker inspect -f '{{.State.Health.Status}}' berenstats-db 2>/dev/null || echo "pending")
  if [ "$STATUS" = "healthy" ]; then
    break
  fi
  if [ "$STATUS" = "unhealthy" ]; then
    echo "❌ PostgreSQL became unhealthy. Check logs:"
    echo "   docker compose logs postgres"
    exit 1
  fi
  if [ "$i" -eq 120 ]; then
    echo "❌ PostgreSQL did not become healthy after 120s."
    echo "   Check logs: docker compose logs postgres"
    exit 1
  fi
  sleep 1
done
echo "✅ Database ready"
echo ""

# ── 2. Migrations ─────────────────────────────────────────────────────────────
# On first start / after --reset, docker initdb already ran all migration files.
# We maintain a _migrations tracking table so NEW migration files added later
# are automatically applied on subsequent ./dev.sh runs (no --reset needed).

TRACKING_EXISTS=$(docker exec berenstats-db psql -U postgres -d berenstats -tAc \
  "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='public' AND table_name='_migrations'" \
  2>/dev/null | tr -d ' \n' || echo "0")

if [ "${TRACKING_EXISTS}" != "1" ]; then
  # DB is fresh — initdb already ran all migration files via docker-entrypoint-initdb.d.
  # Create the tracking table and mark every current migration file as applied.
  echo "▶  Initialising migration tracker..."
  docker exec berenstats-db psql -U postgres -d berenstats -c \
    "CREATE TABLE IF NOT EXISTS _migrations (name TEXT PRIMARY KEY, applied_at TIMESTAMPTZ DEFAULT NOW());" \
    > /dev/null 2>&1
  for f in $(ls "$ROOT/api/migrations/"*.sql | sort); do
    name=$(basename "$f")
    docker exec berenstats-db psql -U postgres -d berenstats -c \
      "INSERT INTO _migrations (name) VALUES ('$name') ON CONFLICT DO NOTHING;" > /dev/null 2>&1
  done
  echo "✅ Migration tracker ready"
else
  # Apply any migration file not yet recorded in the tracking table.
  PENDING=0
  for f in $(ls "$ROOT/api/migrations/"*.sql | sort); do
    name=$(basename "$f")
    count=$(docker exec berenstats-db psql -U postgres -d berenstats -tAc \
      "SELECT COUNT(*) FROM _migrations WHERE name = '$name'" 2>/dev/null | tr -d ' \n' || echo "0")
    if [ "${count:-0}" != "1" ]; then
      PENDING=$((PENDING + 1))
      printf "  ▶  Applying %-45s" "$name..."
      if docker exec -i berenstats-db psql -U postgres -d berenstats < "$f" > /dev/null 2>&1; then
        docker exec berenstats-db psql -U postgres -d berenstats -c \
          "INSERT INTO _migrations (name) VALUES ('$name') ON CONFLICT DO NOTHING;" > /dev/null 2>&1
        echo " ✅"
      else
        echo " ⚠️  (failed — check with: docker compose logs postgres)"
      fi
    fi
  done
  if [ "$PENDING" -eq 0 ]; then
    echo "✅ Migrations up to date"
  fi
fi
echo ""

# ── 2b. Seed (only on --reset) ────────────────────────────────────────────────

if $RESET; then
  SEED_FILE="$ROOT/api/seeds/dev-seed.sql"
  if [ -f "$SEED_FILE" ]; then
    echo "▶  Loading dev seed data..."
    if docker exec -i berenstats-db psql -U postgres -d berenstats < "$SEED_FILE" > /dev/null 2>&1; then
      echo "✅ Seed loaded"
    else
      echo "⚠️  Seed failed — run manually:"
      echo "   docker exec -i berenstats-db psql -U postgres -d berenstats < api/seeds/dev-seed.sql"
    fi
    echo ""
  fi
fi

# ── 3. API ────────────────────────────────────────────────────────────────────

echo "▶  Starting Go API (port 8080)..."
cd "$ROOT/api"
go run main.go &
API_PID=$!
echo "   API PID: $API_PID"

# Give the API a moment to start
sleep 2
echo ""

# ── 4. Web ────────────────────────────────────────────────────────────────────

echo "▶  Starting Vite dev server (port 5173)..."
cd "$ROOT/web"
npm run dev &
WEB_PID=$!
echo "   Web PID: $WEB_PID"
echo ""

echo "────────────────────────────────────────────────"
echo "🚀  berenstats running:"
echo "    Frontend → http://localhost:5173"
echo "    API      → http://localhost:8080/api/health"
echo ""
echo "    Restart API only:  ./dev.sh --api"
echo "    Full DB reset:     ./dev.sh --reset   (also re-seeds 10 players + 10 matches)"
echo "────────────────────────────────────────────────"
echo "Press Ctrl+C to stop all servers."
echo ""

# Wait for both, kill both on Ctrl+C
trap 'echo ""; echo "Stopping..."; kill $API_PID $WEB_PID 2>/dev/null; exit 0' INT TERM
wait $API_PID $WEB_PID
