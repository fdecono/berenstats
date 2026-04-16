---
title: Execution Plan
type: execution-plan
current-phase: "Phase 0 — MVP (Bug-fix & polish)"
last-updated: 2026-04-16
last-session: 2026-04-16-01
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
| 0.10 | Player stats list (sort/filter) | done (2026-04-09) | 0.7, 0.8, 0.9 | — |
| 0.11 | MVP voting system | done (2026-04-09) | 0.7, 0.8 | — |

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
- **Phase 0 COMPLETE + POLISHED**: All MVP tasks done; all critical bugs fixed; app ready for first match (Apertura 2026 starts Sat 2026-04-12)

## Blocked
- (none)

## Known Issues (Open)
- vite-plugin-pwa peer dependency conflict with Vite 8.x (using --legacy-peer-deps workaround)

## Backlog — Prioritised for Upcoming Sessions

### 🔴 P0 — Fix immediately (next session)
*(All previously P0 items shipped in session 10)*

### 🟡 P1 — Next session polish

| ID | Task | Type | Notes |
|----|------|------|-------|
| B.3 | **Roster collapsed by default** — roster section starts collapsed; "All active players (default)" label shown; user expands only to override. | UX | done (2026-04-15) |
| B.6 | **Stats page: click player row → player detail** | UX | done (2026-04-15) |
| B.7 | **Player detail: season selector** | UX | done (2026-04-15) |
| B.8 | **Match detail: delete individual event** | UX | done (2026-04-15) |

### 🟢 P2 — Phase 1 (requires auth)

| ID | Task | Type | Notes |
|----|------|------|-------|
| B.5 | **Link auth email/session → player profile** — after Google OAuth login, map the authenticated user's email to a Player record. | Feature | Depends on task 0.5 (Google OAuth). |

### Previously noted (still open)
- Google OAuth (task 0.5) — unblocks B.5 and Phase 1 features

## Session 13 Progress (2026-04-16-01)
Completed:
- **Auto-calculated home_score**: Berenjeneitor's score now auto-calculated from goal events
  - Backend: Added `recalculateHomeScore()` helper function in matches.go
  - Backend: Removed home_score from UpdateMatch handler (now read-only)
  - Backend: Auto-recalculate after CreateMatchEvent (for goals) and DeleteMatchEvent
  - Frontend: Made home_score input disabled with muted styling
  - Frontend: Reload match data after adding/deleting goal events
  - Migration 014: Backfilled all existing matches' home_score from goal events
  - Seed data: Removed event_time column from all INSERT statements
  - Commits: 244ebe8, a9b6899, 5f2545d, cabf74e
- **Single source of truth**: Refactored to use backend as sole authority for home_score
  - Removed redundant frontend calculation logic
  - Frontend now reloads match from backend after goal events
  - Display shows match.home_score directly from backend
  - Ensures consistency between match list and match detail views
  - Commit: cabf74e

## Session 12 Progress (2026-04-15-02)
Completed:
- **Blank page root cause fixed**: Match detail page crash on matches without MVP votes
  - Initial hypothesis: `omitempty` on event_time causing issues → removed event_time entirely (migration 012)
  - Actual root cause: Line 581 MatchDetailPage.tsx accessing `mvpData.tally.length` without null check
  - API returns `{"tally": null, "total_votes": 0}` when no votes exist
  - Fixed by updating MVPVotesResponse interface to `tally: MVPVoteTally[] | null` and adding null guard
  - Commit: 4be4731
- **event_time feature removed** (user decision: won't track match timing)
  - Migration 012: dropped event_time column from match_events
  - Removed from Go models (MatchEvent, CreateMatchEventRequest)
  - Removed from TypeScript interfaces and UI (minute input field)
  - Updated handlers to remove event_time from queries and inserts
  - Commit: dab1276
- **matches_played counting bug fixed**: Players in roster showing 0 matches
  - Root cause: Materialized view counted matches via match_events (only players with events counted)
  - Migration 013: Rewrote player_season_stats to join through match_players first
  - Players now counted when in roster, even without recorded events
  - Changed: `COUNT(DISTINCT e.match_id)` → `COUNT(DISTINCT mp.match_id)`
- **Season filters added**:
  - Stats page: Added "All seasons" option to existing season selector
  - Matches page: Added new season filter dropdown with client-side filtering
  - Empty state for filtered results with "Show all seasons" button
  - Commit: 9cff576

## Session 11 Progress (2026-04-15-01)
Completed:
- **B.3 done**: Roster section now collapsible — starts collapsed by default with chevron toggle
  - Collapsed state shows summary: "All active players (default)" or "X players selected"
  - Edit button only visible when expanded
  - Smooth rotation transition on chevron icon
- **B.6 done**: Stats page rows now clickable — navigate to `/team/:id` on click
  - Cursor pointer styling for visual feedback
  - Keyboard accessible (Enter/Space keys)
- **B.7 done**: Player detail season selector implemented
  - Dropdown includes "All seasons" option plus Apertura/Clausula for current year ± 2
  - Stats reload automatically when season changes
  - Season state persists during page session
- **B.8 done**: Delete individual event button (×) added to each event item
  - Confirmation prompt before deletion
  - Works for goals, assists, and cards
  - API endpoint: `DELETE /api/matches/:id/events/:eventId`
  - Loading state shows "…" during deletion
- **Verified**: All 4 backlog tasks (B.3, B.6, B.7, B.8) already implemented in working directory

## Session 10 Progress (2026-04-12)
Completed:
- **B.4 done**: Removed Profile tab from `BottomNav.tsx` — bottom nav now has 3 items (Stats, Matches, Team).
- **B.2 done**: `api/seeds/dev-seed.sql` — 10 named players, 10 completed Apertura 2026 matches, goals/assists/cards/MVP votes. `./dev.sh --reset` auto-loads seed after migrations.
- **B.1 fixed (two causes)**:
  - Migration 010 (`010_backfill_season.sql`): backfills empty/null seasons to `'Apertura 2026'` so events are visible in leaderboard.
  - Synchronous mat view REFRESH in `CreateMatchEvent` and `UpdateMatch` (removed `defer ... CONCURRENTLY`) — stats consistent before response reaches client.
- **MVP stats split**: Migration 011 adds `mvp_wins` (matches won as MVP) alongside `mvp_points` (total votes). Mat view, Go models, live fallback queries, and frontend all updated. Stats table has two new sort tabs; player detail has two MVP stat tiles.
- **Roster display fixed**: When `match_players` is empty, match detail shows all active players with "All active players (default)" label instead of "No players in roster."
- **Migration 011 crash fix**: Original correlated-subquery-inside-CTE pattern caused PostgreSQL initdb crash. Rewritten to pre-aggregate `mvp_pts_by_season` and `mvp_wins_by_season` as separate CTEs joined by (player_id, season). Awaiting `./dev.sh --reset` verification.

## Known Issues (Resolved)
- Duplicate method declarations in handlers.go blocked Go compilation (player stubs left in after real implementation added)
- dev.sh `set -euo pipefail` + `docker compose exec` during DB init caused immediate exit; fixed with `docker inspect` health check
- Migration 003 `DROP COLUMN position` failed because materialized view `player_season_stats` depended on it; fixed by dropping and recreating the view in the migration
- MVP vote 404: Go binary not restarted after routes added — resolved by dev.sh migration tracker + `--api` flag
- Stats blank: `GetLeaderboard` only fell back on DB error, not empty result — fixed to `err != nil || len(stats) == 0`
- Stats live query depended on `match_players` — events not counted without a roster; fixed to join `match_events` directly from `players`
- Player detail stats all zeros: `GetPlayerStats` had no live query fallback — added same fallback as leaderboard
- Mat view season grouping bug: `GROUP BY m.season` with `COALESCE(m.season,'')` in SELECT → inconsistent; fixed in migration 009
- Stats mismatch: events in matches with no season landed in `''` bucket invisible to leaderboard; fixed by migration 010 season backfill + synchronous mat view refresh
- Roster showing "No players in roster" despite active players existing: display now falls back to active player list when match_players is empty
- Migration 011 PostgreSQL initdb crash: correlated subquery referencing outer WITH clause CTE not valid inside `CREATE MATERIALIZED VIEW`; rewritten with pre-aggregated CTE JOINs
- Blank page on match detail: MVP vote tally accessed without null check (line 581 MatchDetailPage.tsx); API returns `{"tally": null}` when no votes; fixed with interface update `tally: MVPVoteTally[] | null` and null guard
- Players in roster showing 0 matches: materialized view joined through match_events, not match_players; migration 013 rewrote view to count roster appearances instead of event participation

## Session 9 Progress (2026-04-10)
Completed:
- **Migration 009**: `voter_name → voter_token` (anonymous MVP); fixed `player_season_stats` mat view — no longer joins through `match_players` (events now counted directly from `match_events`)
- **MVP voting anonymous**: Removed "Your name" input. Frontend generates `crypto.randomUUID()` at module level → one anonymous vote per page session. Backend accepts `voter_token`; auto-generates random hex if missing. `ON CONFLICT (match_id, voter_token) DO UPDATE` prevents double-vote.
- **GetLeaderboard fixed**: Fallback triggers on `err != nil || len(stats) == 0` (not just errors). Live fallback SQL doesn't use `match_players` — all players appear with correct season stats regardless of roster state.
- **GetPlayerStats fixed**: Added live query fallback (same approach as leaderboard) instead of returning zeros.
- **dev.sh migration tracker**: `_migrations` table tracks applied migration files. On first start, all files are marked applied (initdb ran them). On subsequent starts, only NEW files are applied automatically. `./dev.sh --api` flag added: kills Go on port 8080 and restarts without touching DB or web.
- **Season naming**: "Apertura YYYY" / "Clausura YYYY" format. `web/src/lib/seasons.ts` utility generates options for current year ± 2. StatsPage and AddMatchPage now use select dropdowns (not free text). Backend default season: `fmt.Sprintf("Apertura %d", time.Now().Year())`.
- **MatchesPage**: Removed All/Upcoming/Results filter tabs. Simple flat index.
- **PlayerCard + TeamPage**: Inactive players show "Inactive" label + dimmed avatar. Team list sorts active first. Header shows "X active · Y total".
- **Match roster UX**: Edit mode now pre-selects all active players when no roster exists. Save errors displayed instead of silent failure.

## Session 8 Progress (2026-04-09-02 — continued from session 7)
Partial fixes applied (frontend HMR showed changes, Go binary not yet restarted):
- docker-compose.yml healthcheck: `start_period: 30s`, `retries: 10`
- dev.sh wait extended to 120s; bail early on "unhealthy" status
- MatchDetailPage: `Promise.allSettled` for non-critical loads (roster, MVP) — prevents "Match not found"
- StatsPage: `Array.isArray(res?.data)` guard

## Session 7 Progress (2026-04-09)
Completed:
- **Migration 005**: `ALTER TABLE players ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT TRUE`
- **Migration 006**: `match_players` junction table (match_id, player_id PRIMARY KEY)
- **Migration 007**: Dropped `mvp_votes` with `voter_user_id`; recreated with `voter_name VARCHAR(100)` + UNIQUE(match_id, voter_name)
- **Migration 008**: Rebuilt `player_season_stats` materialized view — matches_played now counts via `match_players` roster; view includes `is_active`
- **Go API**:
  - `Player` struct gains `IsActive bool`; `UpdatePlayerRequest` gains `IsActive *bool`; `playerCols` updated
  - `CreateMatchRequest` gains `PlayerIDs []int64` for initial roster
  - `SetMatchRosterRequest`, `SubmitMVPVoteRequest` (voter_name) added
  - `MVPVote` struct updated (VoterName instead of VoterUserID/Points)
  - `GetMatchRoster`, `SetMatchRoster`, `GetMVPVotes`, `SubmitMVPVote` handlers implemented in matches.go
  - `GetLeaderboard` real implementation with mat. view + live fallback
  - Old MVP/stats stubs removed from handlers.go
  - Router wired: GET/PUT `/{id}/roster`, GET/POST `/{id}/mvp`
- **Frontend**:
  - `api/players.ts`: `Player.is_active`, `PlayerStats.is_active`, `UpdatePlayerBody.is_active`, `getPlayerStats()`, `getLeaderboard()` added
  - `api/matches.ts`: `CreateMatchBody.player_ids`, roster types, MVP types, `getMatchRoster()`, `setMatchRoster()`, `getMVPVotes()`, `submitMVPVote()` added
  - `PlayerDetailPage.tsx` (NEW): view/edit player info, is_active toggle, season stats grid (6 tiles), delete with confirm
  - `AddMatchPage.tsx`: roster picker pre-populated with all active players (toggleable chips)
  - `MatchDetailPage.tsx`: roster section (view + edit), events use roster players for picker, MVP voting section (completed matches only)
  - `StatsPage.tsx`: real leaderboard from API, sortable by goals/assists/games/MVP, active-only filter with toggle, season selector
  - `App.tsx`: `/team/:id` route wired to `PlayerDetailPage`
  - CSS: player-detail-hero, active-toggle, stats-grid, stat-tile, roster-chip, roster-badge, stats-table-header, stats-row, mvp-row, section, back-header__action
- **0.10 done** (player stats list), **0.11 done** (MVP voting — no-auth voter_name approach)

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
