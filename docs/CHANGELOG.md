# Research & Blueprint Changelog

## 2026-04-06 — Project Initialization

### What Happened
- Project bootstrapped via BOOTSTRAP.md interview
- Created full vault structure with seed files
- Created docs structure
- Set up Claude Code commands

### Decisions Made
- Stack: React + Vite, Go, PostgreSQL, Google OAuth, AWS Lightsail
- Design: Dark mode only (dark purple hue), mobile-first
- MVP features: Player management, match logging, event tracking, stats list, MVP voting

### Next Steps
- Run `/blueprint foundation` to populate research documents

---

## 2026-04-06 — Foundation Research Complete

### What Happened
- Ran `/blueprint foundation` to establish project research foundation
- Created 4 comprehensive research documents via parallel research agents:
  1. **competitors.md** — Analyzed 11 direct competitors (TeamStats, Spond, TeamSnap, Tonsser, etc.) plus alternative solutions (WhatsApp, spreadsheets)
  2. **tech-architecture.md** — REST API patterns, PostgreSQL schema, Google OAuth + JWT, SSE for real-time, PWA with Vite
  3. **ux-patterns.md** — Mobile-first navigation, dark mode design, stats dashboards, voting UX, data visualization
  4. **market-analysis.md** — 487M players worldwide, pain points, feature priorities, pricing models
- Synthesized research into **PROJECT.md** master blueprint

### Key Research Insights
- **Competitive gap**: Stats tracking is underserved; competitors focus on scheduling/communication
- **MVP voting opportunity**: No competitor offers match-by-match MVP voting (only season-end)
- **Simplicity is critical**: <30 seconds per event during live match is the threshold
- **Free tier mandatory**: 81% of clubs cite funding as major challenge
- **Mobile-only**: Match-day tracking happens on phones with spotty cellular

### Technical Decisions Confirmed
| Decision | Choice | Rationale |
|----------|--------|-----------|
| Auth | JWT + Refresh tokens | Mobile-first, stateless, PWA-compatible |
| Real-time | SSE (not WebSockets) | Simpler for one-way updates (scores, events) |
| Stats aggregation | Materialized views | Precompute for fast leaderboards |
| PWA | vite-plugin-pwa + Workbox | Offline-first, installable, fast return visits |
| Router (Go) | Chi | Lightweight, standard library patterns |

### Design Decisions Confirmed
| Decision | Choice | Rationale |
|----------|--------|-----------|
| Navigation | Bottom nav bar (3-5 items) | Thumb-zone optimization, always visible |
| Dark theme | #121212 bg, #BB86FC accent | Material Design 3 dark mode patterns |
| Charts | Chart.js + react-chartjs-2 | Lightweight, smooth mobile performance |

### Documents Created
- `docs/foundation/competitors.md` (640 lines)
- `docs/foundation/tech-architecture.md` (984 lines)
- `docs/foundation/ux-patterns.md` (504 lines)
- `docs/foundation/market-analysis.md` (482 lines)
- `docs/foundation/PROJECT.md` (master blueprint)

### Next Steps
- Update vault notes with foundation insights
- Begin Phase 0 task 0.2: Project setup (React + Vite, Go, PostgreSQL)
