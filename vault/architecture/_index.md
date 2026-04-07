---
title: Architecture Overview
type: index
category: architecture
status: proposed
last-updated: 2026-04-06
---

# Architecture Overview

## Tech Stack
| Layer | Technology | Rationale |
|-------|------------|-----------|
| Frontend | React + Vite | Simple, fast, beautiful with component libraries |
| Backend | Go | Fast, simple APIs, good for solo dev |
| Database | PostgreSQL | Excellent for stats queries, relational data |
| Auth | Google OAuth | Easy for teammates, no password management |
| Deployment | AWS Lightsail | Cost-effective, user already has instance |

## Core Entities
- **Player** — name, active/inactive, team membership
- **Match** — date, opponent, score, season
- **Goal** — player, match, minute (optional)
- **Assist** — player, match, minute (optional)
- **Card** — player, match, type (yellow/red), minute (optional)
- **MVP Vote** — voter (player), voted_for (player), match, anonymous

## Key Patterns

### Authentication
- **JWT + Refresh Tokens**: 15-min access tokens (in-memory), 7-day refresh tokens (httpOnly cookie)
- **Stateless auth**: Scales horizontally, mobile-friendly, works with PWA
- **Token storage**: Redis for refresh token management and blacklisting
- **Libraries**: `golang.org/x/oauth2`, `github.com/golang-jwt/jwt/v5`

### Real-Time Updates
- **SSE (Server-Sent Events)**: For live match updates, MVP vote tallies
- **Redis pub/sub**: For scaling across multiple backend instances
- **Unidirectional**: Server-to-client only (no WebSockets needed for MVP)
- **Auto-reconnect**: Exponential backoff for mobile network reliability

### Stats Aggregation
- **Materialized Views**: Precompute player stats for fast dashboard queries
- **Refresh strategy**: `REFRESH MATERIALIZED VIEW CONCURRENTLY` after match completion
- **MVP alternative**: Denormalized stats table (simpler for MVP phase)
- **Indexing**: Composite indexes on (player_id, season) for performance

### PWA Architecture
- **Service Worker**: vite-plugin-pwa with Workbox for offline support
- **Caching strategy**:
  - App shell → Cache First
  - API data → Network First (stale-while-revalidate)
  - Live data → Network Only
- **Background Sync**: Queue offline actions (MVP votes), sync when online
- **Performance target**: <0.5s return visits, 90+ Lighthouse PWA score

### API Design
- **RESTful endpoints**: `/api/players`, `/api/matches/:id/events`
- **Pagination**: Offset-based for MVP (page/limit), cursor-based later
- **Filtering**: Query params (`?season=2026&sort=-goals`)
- **Router**: Chi for lightweight HTTP routing over net/http

## Schema

### Core Tables
```sql
-- Players with team reference
players (id, team_id, first_name, last_name, position, jersey_number)

-- Matches with score tracking
matches (id, home_team_id, away_team_id, match_date, season, status, home_score, away_score)

-- Events (goals, assists, cards)
match_events (id, match_id, player_id, event_type, event_time)

-- MVP votes (anonymous)
mvp_votes (id, match_id, player_id, voter_user_id, points)
  UNIQUE(match_id, voter_user_id)  -- one vote per user per match

-- Users (Google OAuth)
users (id, google_id, email, name, picture_url)
```

### Aggregation View
```sql
-- Materialized view for player season stats
player_season_stats (player_id, season, matches_played, goals, assists, yellow_cards, red_cards, mvp_points)
  -- Refresh after each completed match
```

### Indexing Strategy
- Foreign keys: All `team_id`, `player_id`, `match_id` columns
- Query patterns: `matches(status, match_date DESC)`, `match_events(player_id, event_type)`
- Lookups: `users(google_id)`, `users(email)`

## Related Notes
- [[../product/_index|Product Overview]]
- [[../design/_index|Design System]]
