---
title: Execution Plan
type: execution-plan
current-phase: "Phase 0 — MVP"
last-updated: 2026-04-09
last-session: 2026-04-09-01
---

# Execution Plan

## Phase 0 — MVP (Core Stats Tracking)

| ID | Task | Status | Depends On | Blocks |
|----|------|--------|------------|--------|
| 0.1 | Foundation research (/blueprint foundation) | done (2026-04-06) | — | 0.2, 0.3, 0.4 |
| 0.2 | Project setup (React + Vite, Go, PostgreSQL) | done (2026-04-06) | 0.1 | 0.5, 0.6 |
| 0.3 | Database schema design | done (2026-04-06) | 0.1 | 0.5 |
| 0.4 | Design system setup (dark purple theme) | done (2026-04-08) | 0.1 | 0.7, 0.8, 0.9, 0.10, 0.11 |
| 0.5 | Google OAuth integration | not-started | 0.2, 0.3 | 0.7, 0.11 |
| 0.6 | Go API scaffolding | done (2026-04-06) | 0.2 | 0.7, 0.8, 0.9, 0.10, 0.11 |
| 0.7 | Player management (CRUD) | done (2026-04-08) | 0.4, 0.5, 0.6 | 0.9, 0.10, 0.11 |
| 0.8 | Match logging (CRUD) | done (2026-04-08) | 0.4, 0.6 | 0.9, 0.10, 0.11 |
| 0.9 | Event tracking (goals, assists, cards) | done (2026-04-09) | 0.7, 0.8 | 0.10 |
| 0.10 | Player stats list (sort/filter) | not-started | 0.7, 0.8, 0.9 | — |
| 0.11 | MVP voting system | not-started | 0.5, 0.7, 0.8 | — |

## Dependency Graph
```
0.1 Foundation Research ✓
 ├─► 0.2 Project Setup ✓
 │    ├─► 0.5 Google OAuth ──► 0.7 Player Mgmt
 │    └─► 0.6 API Scaffold ✓ ──┬─► 0.7 Player Mgmt ──┐
 │                              ├─► 0.8 Match Log ───┼─► 0.9 Events ─► 0.10 Stats List
 │                              └─► 0.11 MVP Voting ◄┘
 ├─► 0.3 Schema Design ✓ ──► 0.5 Google OAuth
 └─► 0.4 Design System ──► 0.7, 0.8, 0.9, 0.10, 0.11
```

## Unblocked Now
- **0.5**: Google OAuth integration — Dependencies 0.2, 0.3 complete
- **0.10**: Player stats list — 0.7, 0.8, 0.9 all complete

## Blocked
- 0.11 (MVP voting) — Blocked by 0.5

## Known Issues (Open)
- vite-plugin-pwa peer dependency conflict with Vite 8.x (using --legacy-peer-deps workaround)

## Known Issues (Resolved)
- Duplicate method declarations in handlers.go blocked Go compilation (player stubs left in after real implementation added)
- dev.sh `set -euo pipefail` + `docker compose exec` during DB init caused immediate exit; fixed with `docker inspect` health check
- Migration 003 `DROP COLUMN position` failed because materialized view `player_season_stats` depended on it; fixed by dropping and recreating the view in the migration

## Session 6 Progress (2026-04-09)
Completed:
- **Bug fix**: Removed duplicate player stub methods from handlers.go — they blocked Go compilation after real implementations were added in players.go
- **Position removed everywhere** (user feedback: players have no position):
  - Migration 003: drops `position` column from players (with materialized view drop+recreate to handle FK dependency)
  - Go: Player struct, PlayerStats, CreatePlayerRequest, UpdatePlayerRequest — position field removed
  - Go: players.go — playerCols updated, INSERT cleaned up, position validation removed from CreatePlayer/UpdatePlayer, GetPlayerStats fallback updated
  - Frontend: Position type removed from api/players.ts, positionLabel removed, PlayerCard simplified (single accent avatar), TeamPage flat alphabetical list, AddPlayerPage form simplified
- **0.9 Event tracking — full stack**:
  - Migration 003: adds `goal_event_id INTEGER REFERENCES match_events(id) ON DELETE CASCADE`
  - Go: MatchEvent + CreateMatchEventRequest gain GoalEventID field; CreateMatchEvent validates assist always has goal_event_id
  - Frontend: MatchEvent + CreateMatchEventBody gain goal_event_id field
  - MatchDetailPage: full bottom-sheet event panel (⚽ Goal / 🟨 Yellow / 🟥 Red), player picker, optional minute, assist toggle (only for goals) with second player picker; events render goals with assists indented beneath; "Add event" dashed button (hidden if no players)
  - CSS: event-panel-overlay, event-panel, event-type-toggle, player-select (dark-themed native select), assist-toggle, add-event-btn, event-item--assist
- **Team name**: "My Team" → "Berenjeneitor"
  - web/src/config.ts: TEAM_NAME driven by VITE_TEAM_NAME env var
  - web/.env: VITE_TEAM_NAME=Berenjeneitor
  - Migration 001 seed updated; migration 004 renames existing team row
  - MatchCard and MatchDetailPage use TEAM_NAME constant
- **dev.sh fixes**:
  - Execute permission set + git tracked
  - Health check replaced: `docker compose exec pg_isready` → `docker inspect {{.State.Health.Status}}` (avoids set -e killing the script during initdb restart)
- **Migration 003 fix**: materialized view `player_season_stats` depended on `position`; migration now drops view, drops column, recreates view without position before adding goal_event_id

## Session 5 Progress (2026-04-08)
Completed:
- Location/home-away-neutral removed from matches everywhere (user feedback: not needed)
  - Migration 002 revised: only `opponent VARCHAR(255)` added (location column dropped)
  - Go: Match struct, CreateMatchRequest cleaned up (no location field)
  - Frontend: AddMatchPage location toggle UI removed, MatchCard location tag removed, MatchDetailPage meta cleaned up, location-toggle CSS removed
- 0.7: Player management — full stack
  - Go handlers: ListPlayers, CreatePlayer, GetPlayer, UpdatePlayer, DeletePlayer, GetPlayerStats (mat. view fallback)
  - players.ts: Player interface, Position type, helpers, 5 API functions
  - usePlayers hook (loading/error/refresh)
  - PlayerCard component: colour-coded position avatar (GK=yellow, DEF=green, MID=purple, FWD=red)
  - TeamPage: grouped by position order (GK→DEF→MID→FWD), skeleton, empty state, FAB→/team/new
  - AddPlayerPage: first/last name, 2×2 position grid toggle, optional jersey number
  - Routes: /team/new wired; /team/:id navigated to but PlayerDetailPage not yet built
- dev.sh: bootstrap script (Docker DB up, Go API, Vite dev server; --reset flag for fresh migrations)

## Session 4 Progress (2026-04-08)
Completed:
- 0.8: Match logging — full stack (Go handlers + frontend)
- Migration 002: opponent + location columns on matches table
- Go: ListMatches, CreateMatch, GetMatch, UpdateMatch, DeleteMatch, GetMatchEvents, CreateMatchEvent — all with real DB queries
- Frontend API layer: client.ts (typed fetch wrapper), matches.ts (types + 7 API functions)
- useMatches hook (loading, error, refresh)
- MatchCard component (score/time, H/A tag, status badge, linked)
- MatchesPage: filter tabs (All/Upcoming/Results), skeleton states, error state, FAB
- AddMatchPage: opponent, home/away/neutral toggle, date/time, season form
- MatchDetailPage: score block, inline score editor, mark complete, events list, delete
- New routes: /matches/new, /matches/:id
- New styles: tab-bar, skeleton, back-header, form, match-detail, event-list, location-toggle, FAB

## Session 3 Progress (2026-04-08)
Completed:
- 0.4: Design system — CSS variables, base styles, component styles, layout styles
- Core UI components: Button (4 variants, 3 sizes, loading state), Card + CardHeader/Body/Footer, Input (with label, hint, error, icons), Badge (6 variants)
- BottomNav with React Router NavLink active states
- AppLayout shell (fixed bottom nav, scrollable main, safe-area-inset support)
- 4 placeholder pages: Stats, Matches, Team, Profile
- BrowserRouter + Routes wired in App.tsx, redirect / → /stats
- index.html updated: berenstats title, PWA meta tags, viewport-fit=cover

## Session 2 Progress (2026-04-06)
Completed:
- 0.2: React + Vite + PWA frontend scaffolded
- 0.3: PostgreSQL schema with materialized views
- 0.6: Go API with Chi router, all endpoints stubbed
- Docker Compose for local development (PostgreSQL + Redis)
- Makefile for common commands
