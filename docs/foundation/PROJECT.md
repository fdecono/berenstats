---
title: berenstats — Master Project Blueprint
type: foundation
last-updated: 2026-04-06
phase: "Phase 0 — MVP"
---

# berenstats — Master Project Blueprint

## Vision

**berenstats** is a mobile-first football stats tracker for amateur teams. It tracks matches, players, goals, assists, cards, and MVP voting — designed for teammates checking stats on their phones.

**Core Promise**: Track ESPN-level statistics with minimal taps. Make stat tracking feel like checking social media, not doing admin work.

**Unique Position**: The stats specialist. Not another scheduling/communication tool competing with Spond and TeamSnap — a dedicated stats and MVP voting platform that integrates with existing workflows.

## Target User

**Primary**: Amateur football players (18-45) who want to see their performance stats and compete with teammates on leaderboards.

**Secondary**: Team managers/admins who log match events but need extreme simplicity (volunteer time is precious).

**Team Profile**:
- 16-18 players (11-a-side roster)
- Weekly/bi-weekly matches, 6-8 month season
- Volunteer-run with no dedicated stats personnel
- Already using WhatsApp + possibly Spond for communication
- UK-based initially, English-speaking markets first

## Key Insights from Research

### Market Insights
1. **487 million active players worldwide** — amateur football is massive and growing (9.3% since 2022)
2. **Stats tracking is underserved** — competitors focus on scheduling/communication, not detailed stats
3. **MVP voting is a killer feature** — only Club Vote Count does it (season-end only), no one does match-by-match
4. **81% of clubs cite funding as major challenge** — free tier is mandatory, not optional
5. **Women's football fastest-growing segment** — 93% of clubs report growth, underserved demographic

### User Insights
1. **<30 seconds per event** — critical threshold for live match tracking
2. **Simplicity beats features** — TeamSnap has most features but worst UX complaints
3. **Social features drive retention** — players checking stats motivates managers to keep tracking
4. **Mobile-only reality** — match-day tracking happens on phones with spotty cellular

### Competitor Insights
1. **Spond** (free) — wins on scheduling/communication, zero stats tracking
2. **TeamSnap** ($15/month) — comprehensive but "way too complicated"
3. **TeamStats** (£5-12/month) — closest competitor, has AI reports, but paid-first
4. **Tonsser** — player-focused, has MVP voting, but individual not team-oriented

## Competitive Positioning

```
                    STATS FOCUS
                        ↑
           TeamStats ●  | ● berenstats (target position)
                        |
    PAID ←──────────────┼──────────────→ FREE
                        |
         TeamSnap ●     |     ● Spond
                        |
                        ↓
                COMMUNICATION FOCUS
```

**berenstats Differentiators**:
1. **MVP voting per match** (not just season-end)
2. **Dark purple premium aesthetic** (not generic sports green/blue)
3. **Stats-first** (not scheduling with stats bolted on)
4. **Free core forever** (freemium, not paid-first)
5. **Mobile-only** (PWA, not desktop-adapted)

## Technical Decisions

### Stack
| Layer | Technology | Rationale |
|-------|------------|-----------|
| Frontend | React + Vite + PWA | Fast, mobile-first, offline-capable |
| Backend | Go + Chi router | Simple, performant, good for APIs |
| Database | PostgreSQL | Great for stats aggregation, materialized views |
| Auth | Google OAuth + JWT | Easy for teammates, stateless for scale |
| Real-time | SSE (Server-Sent Events) | Simpler than WebSockets for one-way updates |
| Hosting | AWS Lightsail | User's existing infrastructure |

### Architecture Patterns
| Pattern | Decision | Rationale |
|---------|----------|-----------|
| Authentication | JWT + Refresh tokens | Mobile-first, stateless, works with PWA |
| Stats aggregation | Materialized views (or denormalized table for MVP) | Precompute for fast dashboards |
| Real-time | SSE + Redis pub/sub | Live match tracking without WebSocket complexity |
| Offline | PWA + Background Sync | Works on spotty cellular during matches |
| Caching | Network-first for API, Cache-first for app shell | Fresh data with fast repeat visits |

### Key Libraries
**Backend (Go)**:
- `golang.org/x/oauth2` — Google OAuth
- `github.com/golang-jwt/jwt/v5` — JWT handling
- `github.com/go-chi/chi/v5` — HTTP router
- `github.com/jmoiron/sqlx` — SQL extensions

**Frontend (React)**:
- `react-router-dom` — Routing
- `zustand` or `@tanstack/react-query` — State management
- `vite-plugin-pwa` — PWA generation
- `react-hook-form` + `zod` — Forms/validation
- `Chart.js` + `react-chartjs-2` — Data visualization

## UX Principles

1. **Simplicity Over Complexity** — ESPN-level stats with minimal buttons (Ollie Sports: 4 buttons capture 25+ stats)
2. **Thumb-First Design** — Bottom nav, 48x48px targets, one-handed optimization
3. **Progressive Disclosure** — Show only what's needed, expand for details
4. **Performance as Feature** — Skeleton screens, lazy loading, offline-first
5. **Dark Mode First** — #121212 background, #BB86FC purple accents, 4.5:1 contrast
6. **Mobile-First, Always Accessible** — WCAG AA minimum, respect platform conventions
7. **Delight Without Distraction** — Subtle micro-interactions, focus on stats not flashy UI

## Design System

### Colors (Dark Purple Theme)
| Token | Value | Usage |
|-------|-------|-------|
| `bg-surface` | `#121212` | Main background |
| `bg-elevated` | `#1E1E1E` | Cards, elevated surfaces |
| `text-primary` | `#E0E0E0` | Main text |
| `text-secondary` | `#CBD5E0` | Muted text |
| `accent-purple` | `#BB86FC` | Primary actions, highlights |
| `success` | `#48BB78` | Goals, positive states |
| `warning` | `#ECC94B` | Yellow cards |
| `error` | `#F56565` | Red cards, errors |

### Navigation
- **Bottom navigation bar** (3-5 items)
- Recommended tabs: Stats | Matches | Team | Profile

### Components
- Card-based UI for players and matches
- Horizontal bars for leaderboards
- Sparklines for performance trends
- Modal confirmations for irreversible actions (MVP voting)

## Product Roadmap

### Phase 0 — MVP (Current)
**Goal**: Track basic stats for one team, vote for MVP after matches.

| Feature | Priority | Status |
|---------|----------|--------|
| Player management (CRUD) | Must-have | not-started |
| Match logging (CRUD) | Must-have | not-started |
| Event tracking (goals, assists, cards) | Must-have | not-started |
| Player stats leaderboard | Must-have | not-started |
| MVP voting (post-match) | Must-have | not-started |
| Google OAuth login | Must-have | not-started |
| Dark purple theme | Must-have | not-started |

### Phase 1 — Enhanced Stats
- Advanced stats (clean sheets, cards per position)
- Season filtering and comparison
- Player profile pages with detailed stats
- Match timeline view

### Phase 2 — Social & Sharing
- AI-generated match reports
- Social sharing (Instagram stories, WhatsApp)
- Achievement badges
- Season awards

### Phase 3 — Growth
- Multi-team support
- Premium tier (multi-season history, exports)
- Photo galleries
- Integrations (league systems)

## Feature Index

| Feature | Spec Location | Status |
|---------|---------------|--------|
| Player Management | — | not-started |
| Match Logging | — | not-started |
| Event Tracking | — | not-started |
| Stats Leaderboard | — | not-started |
| MVP Voting | — | not-started |
| Dark Theme | docs/features/dark-theme/ | researched |

## Cross-Cutting Concerns

### Security
- Google OAuth only (no password management)
- JWT with refresh token rotation
- HTTPS everywhere
- Anonymous MVP voting (votes stored but not publicly attributed)

### Performance
- Lighthouse PWA score target: 90+
- Initial JS bundle: <200KB
- Return visit load: <0.5s (cached)
- Mobile-first responsive (375px minimum)

### Privacy
- MVP votes: User can see their own vote, only totals shown publicly
- GDPR compliance: Data export, deletion on request
- No selling user data

### Accessibility
- WCAG AA compliance minimum
- 4.5:1 contrast ratios
- 48x48px touch targets
- Keyboard navigation support

## Open Questions

1. **Offline MVP voting**: Should votes queue offline and sync later, or require connection?
2. **Self-reporting**: Should players be able to log their own stats (with manager approval)?
3. **Multi-season**: How far back should free tier show historical data?
4. **AI reports**: Build in-house or use third-party (OpenAI, Claude)?
5. **Notifications**: Push notifications for MVP voting deadlines?

## Research Documents

| Document | Purpose | Location |
|----------|---------|----------|
| Competitor Analysis | Direct competitors, market gaps, pricing | docs/foundation/competitors.md |
| Tech Architecture | Stack decisions, patterns, libraries | docs/foundation/tech-architecture.md |
| UX Patterns | Mobile design, dark mode, voting UX | docs/foundation/ux-patterns.md |
| Market Analysis | User behavior, pricing, market size | docs/foundation/market-analysis.md |

## Changelog

See [docs/CHANGELOG.md](../CHANGELOG.md) for research and specification updates.
