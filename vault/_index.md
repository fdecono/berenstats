---
title: berenstats
type: index
last-updated: 2026-04-10
---

# berenstats

## Quick Context
- **What**: Football team stats tracker — matches, players, goals, assists, cards, MVP voting
- **Who**: Team admin + players (starting with one team, expandable)
- **Stack**: React + Vite | Go | PostgreSQL | Google OAuth | AWS Lightsail
- **Phase**: Phase 0 — MVP

## Departments
- [[architecture/_index|Architecture]] — Tech stack, schema, patterns, decisions
- [[product/_index|Product]] — Features, roadmap, specifications
- [[business/_index|Business]] — Market, competitors, pricing
- [[design/_index|Design]] — UX patterns, design system (dark purple, mobile-first)
- [[operations/_index|Operations]] — Execution plan, handoffs, session logs

## Key Insights

### Market Opportunity
- 487M active football players globally (9.3% growth since 2022)
- Stats tracking is underserved — competitors focus on scheduling/communication
- MVP voting is a killer feature gap — only one competitor does season-end only
- 81% of clubs cite funding challenges → free tier is mandatory

### Product Strategy
- Be the stats specialist, not another all-in-one tool
- Mobile-first PWA with offline support (cellular networks during matches)
- Match-by-match MVP voting (not just season-end like competitors)
- <30s per event entry — simplicity prevents abandonment

### Technical Foundation
- JWT + refresh tokens for mobile-friendly auth
- SSE for real-time updates (simpler than WebSockets)
- Materialized views for fast stats aggregation
- vite-plugin-pwa for offline-first PWA

### Competitive Edge
- Free core forever vs. TeamSnap $15/month
- Stats-focused vs. Spond (scheduling only)
- Match-by-match MVP voting vs. Club Vote Count (season-end only)
- Dark purple premium aesthetic vs. generic sports blue/green

## Recent Research
- 2026-04-06: [[../docs/foundation/PROJECT.md|Foundation blueprint]] — Market analysis, tech stack, UX patterns, competitors
- 2026-04-06: [[../docs/foundation/market-analysis.md|Market analysis]] — 487M players, pricing models, team operations
- 2026-04-06: [[../docs/foundation/competitors.md|Competitor analysis]] — TeamStats, Spond, TeamSnap, Tonsser positioning
- 2026-04-06: [[../docs/foundation/tech-architecture.md|Tech architecture]] — JWT auth, SSE, materialized views, PWA patterns
- 2026-04-06: [[../docs/foundation/ux-patterns.md|UX patterns]] — Bottom nav, dark mode, card UI, voting flows
