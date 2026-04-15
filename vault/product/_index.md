---
title: Product Overview
type: index
category: product
status: in-progress
last-updated: 2026-04-15
---

# Product Overview

## Vision
A beautiful, mobile-first stats tracker for amateur football teams. **Core promise**: Track ESPN-level statistics with minimal taps. Make stat tracking feel like checking social media, not doing admin work.

**Positioning**: The stats specialist. Not another scheduling/communication tool competing with Spond and TeamSnap — a dedicated stats and MVP voting platform that integrates with existing workflows.

## Roles
| Role | Permissions |
|------|-------------|
| Admin | Full CRUD on players, matches, events. View all votes (anonymized). |
| Player | View stats, view matches, submit MVP vote (once per match). |

## Feature Table

| Feature | Phase | Status | Spec |
|---------|-------|--------|------|
| Player Management | 0 | done | Active/inactive toggle, jersey number, CRUD |
| Match Logging | 0 | done | Opponent, date, score, status, season (Apertura/Clausura) |
| Goals/Assists/Cards | 0 | done | Events with player picker, minute, assist linkage |
| Match Roster | 0 | done | Per-match roster, pre-selects active players |
| Player Stats List | 0 | done | Leaderboard sortable by goals/assists/games/MVP, active filter |
| MVP Voting | 0 | done | Anonymous (crypto.randomUUID), one vote per page session |
| Stats Goals Mismatch Fix | 0 | done | B.1 — Migration 010 season backfill + sync mat view refresh |
| Dev Seed File | 0 | done | B.2 — 10 players + 10 matches, auto-loaded on --reset |
| Roster Collapsed by Default | 0 | done | B.3 — Collapsible with chevron, shows summary when collapsed |
| Remove Profile Tab | 0 | done | B.4 — Bottom nav now has 3 tabs (Stats, Matches, Team) |
| Stats Row Clickable | 0 | done | B.6 — Navigate to player detail on click |
| Player Detail Season Selector | 0 | done | B.7 — Dropdown with "All seasons" option |
| Delete Individual Event | 0 | done | B.8 — Delete button (×) on each event with confirmation |
| Google OAuth | 1 | not-started | Task 0.5 — required before sharing with teammates |
| Link Auth → Player Profile | 1 | not-started | B.5 — P2: Map email to player record after OAuth |
| Season Planning | 1 | not-started | — |
| Scheduled Match Visibility | 1 | not-started | — |
| Analytics Dashboard | 2 | not-started | — |
| UI/UX Polish | 2 | not-started | — |

## MVP Priorities (Phase 0)
Must achieve <30 seconds per event entry during live matches:
1. **Player management** — Quick CRUD, position/jersey tracking
2. **Match logging** — Date, opponent, score, status
3. **Event tracking** — Goals, assists, yellow/red cards with timestamps
4. **Stats leaderboard** — Sortable by goals, assists, MVP votes
5. **MVP voting** — Post-match, anonymous, irreversible, one vote per user
6. **Dark purple theme** — Material Design 3, #121212 bg, #BB86FC accents
7. **PWA offline support** — Cache roster, queue votes when offline

## Competitive Advantages
1. **Match-by-match MVP voting** (not just season-end like Club Vote Count)
2. **Dark purple premium aesthetic** (not generic sports green/blue)
3. **Stats-first focus** (not scheduling with stats bolted on like TeamSnap)
4. **Free core forever** (freemium, not $15/month like TeamSnap)
5. **Mobile-only PWA** (not desktop-adapted)

## Key Product Insights
- **Simplicity prevents abandonment**: TeamSnap criticized as "way too complicated"
- **Social features drive retention**: Players checking stats motivates managers to track
- **Free tier is mandatory**: 81% of clubs cite funding as major challenge
- **Mobile-only reality**: Match-day tracking happens on phones with spotty cellular
- **<30s per event**: Critical threshold for live match tracking

## Roadmap
- **Phase 0 (MVP)**: Player management, match logging, stats list, MVP voting
- **Phase 1**: Advanced stats (clean sheets, cards per position), season filtering
- **Phase 2**: AI match reports, social sharing, achievement badges
- **Phase 3**: Multi-team support, premium tier, photo galleries

Full details: [[roadmap|Roadmap]]

## Related Notes
- [[../architecture/_index|Architecture]]
- [[../design/_index|Design System]]
