---
title: Execution Plan
type: execution-plan
current-phase: "Phase 0 — MVP"
last-updated: 2026-04-06
last-session: 2026-04-06-02
---

# Execution Plan

## Phase 0 — MVP (Core Stats Tracking)

| ID | Task | Status | Depends On | Blocks |
|----|------|--------|------------|--------|
| 0.1 | Foundation research (/blueprint foundation) | done (2026-04-06) | — | 0.2, 0.3, 0.4 |
| 0.2 | Project setup (React + Vite, Go, PostgreSQL) | done (2026-04-06) | 0.1 | 0.5, 0.6 |
| 0.3 | Database schema design | done (2026-04-06) | 0.1 | 0.5 |
| 0.4 | Design system setup (dark purple theme) | not-started | 0.1 | 0.7, 0.8, 0.9, 0.10, 0.11 |
| 0.5 | Google OAuth integration | not-started | 0.2, 0.3 | 0.7, 0.11 |
| 0.6 | Go API scaffolding | done (2026-04-06) | 0.2 | 0.7, 0.8, 0.9, 0.10, 0.11 |
| 0.7 | Player management (CRUD) | not-started | 0.4, 0.5, 0.6 | 0.9, 0.10, 0.11 |
| 0.8 | Match logging (CRUD) | not-started | 0.4, 0.6 | 0.9, 0.10, 0.11 |
| 0.9 | Event tracking (goals, assists, cards) | not-started | 0.7, 0.8 | 0.10 |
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
- **0.4**: Design system setup (dark purple theme) — Ready to start
- **0.5**: Google OAuth integration — Dependencies 0.2, 0.3 complete

## Blocked
- 0.7 (Player management) — Blocked by 0.4, 0.5
- 0.8 (Match logging) — Blocked by 0.4
- 0.9-0.11 (Feature implementation) — Blocked by 0.7, 0.8

## Known Issues (Open)
- vite-plugin-pwa peer dependency conflict with Vite 8.x (using --legacy-peer-deps workaround)

## Known Issues (Resolved)
None

## Session 2 Progress (2026-04-06)
Completed:
- 0.2: React + Vite + PWA frontend scaffolded
- 0.3: PostgreSQL schema with materialized views
- 0.6: Go API with Chi router, all endpoints stubbed
- Docker Compose for local development (PostgreSQL + Redis)
- Makefile for common commands
