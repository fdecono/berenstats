---
title: Architecture Decisions Log
type: decisions-log
category: architecture
last-updated: 2026-04-06
---

# Architecture Decisions Log

Documents key architectural decisions made during the project lifecycle.

## ADR-001: JWT with Refresh Tokens over Session Cookies
**Date**: 2026-04-06
**Status**: Decided
**Context**: Need authentication approach for mobile-first PWA with potential for future native apps.

**Decision**: Use stateless JWT authentication with refresh token rotation.

**Rationale**:
- Mobile-first: Works seamlessly with PWA and future mobile apps
- Scalability: No server-side session storage; scales horizontally without sticky sessions
- Decoupled: Frontend and backend can be deployed independently on different domains
- Standard pattern: 15-minute access tokens (in-memory), 7-day refresh tokens (httpOnly cookie)

**Trade-offs**:
- Requires Redis for refresh token storage and blacklisting
- More complex than simple session cookies
- Token revocation requires additional infrastructure

**Implementation**:
- `golang.org/x/oauth2` for Google OAuth
- `github.com/golang-jwt/jwt/v5` for JWT handling
- Redis for refresh token management

**References**: [[../docs/foundation/tech-architecture.md|Tech Architecture Research]]

---

## ADR-002: Server-Sent Events (SSE) over WebSockets
**Date**: 2026-04-06
**Status**: Decided
**Context**: Need real-time updates for live match tracking and MVP voting tallies.

**Decision**: Use SSE for real-time match tracking and MVP voting updates.

**Rationale**:
- Unidirectional: berenstats only needs server-to-client updates (scores, events, votes)
- Simpler: HTTP-based, no protocol upgrade, easier debugging
- Mobile-friendly: More reliable over cellular networks, automatic reconnection
- Sufficient: WebSockets overkill for MVP; add later if interactive features emerge

**Trade-offs**:
- Limited to server-to-client communication
- No bidirectional messaging (not needed for MVP)
- May need WebSockets if adding live chat/commentary later

**Implementation**:
- SSE endpoints for live matches: `GET /api/matches/:id/live`
- Redis pub/sub for multi-instance scaling
- Automatic reconnection with exponential backoff

**References**: [[../docs/foundation/tech-architecture.md|Tech Architecture Research]]

---

## ADR-003: Materialized Views for Stats Aggregation
**Date**: 2026-04-06
**Status**: Decided
**Context**: Aggregating player stats on-the-fly from match_events is slow for large datasets.

**Decision**: Use PostgreSQL materialized views for precomputed player statistics.

**Rationale**:
- Performance: Aggregating stats on-the-fly is slow for dashboards
- Simplicity: PostgreSQL native feature, no external dependencies
- Flexible refresh: CONCURRENTLY option allows reads during updates
- Eventually consistent: Acceptable for stats (not needed for live scores)

**Trade-offs**:
- Data is eventually consistent (acceptable trade-off)
- Requires refresh strategy (manual trigger after match completion)
- More complex than simple queries

**Alternative for MVP**: Denormalized stats table updated by application logic (simpler, faster to implement).

**Implementation**:
```sql
CREATE MATERIALIZED VIEW player_season_stats AS
SELECT player_id, season, COUNT(*) as matches_played,
       SUM(goals) as goals, SUM(assists) as assists, ...
REFRESH MATERIALIZED VIEW CONCURRENTLY player_season_stats;
```

**References**: [[../docs/foundation/tech-architecture.md|Tech Architecture Research]]

---

## ADR-004: Vite + vite-plugin-pwa for Progressive Web App
**Date**: 2026-04-06
**Status**: Decided
**Context**: Need offline support and mobile-first experience for match-day tracking.

**Decision**: Build PWA with Vite and Workbox via vite-plugin-pwa.

**Rationale**:
- Modern tooling: 10-100x faster HMR than webpack (create-react-app)
- Mobile-first: PWA enables offline access, home screen installation
- 2026 standard: iOS PWA support improved, universal browser compatibility
- Performance: Reduces return visit load time by ~87% (2.3s → 0.3s)

**Trade-offs**:
- More complex than simple SPA
- Service worker debugging can be challenging
- Requires careful cache strategy planning

**Implementation**:
- Cache app shell (cache-first)
- API data (network-first with stale-while-revalidate)
- Live data (network-only)
- Background Sync for offline actions (MVP votes)

**Target**: Lighthouse PWA score 90+, <0.5s return visits

**References**: [[../docs/foundation/tech-architecture.md|Tech Architecture Research]]

---

## ADR-005: Chi Router for Go Backend
**Date**: 2026-04-06
**Status**: Decided
**Context**: Need HTTP routing for Go backend API.

**Decision**: Use Chi router over alternatives (Gin, Echo, or net/http only).

**Rationale**:
- Lightweight: Minimal abstraction over net/http, easy to understand
- Standard library first: Embraces Go idioms and standard library patterns
- Middleware support: Composable middleware for auth, logging, CORS
- Active maintenance: Well-maintained, used in production by many teams

**Trade-offs**:
- Fewer helper functions than Gin
- Less "batteries included" than Echo
- Requires more manual setup than higher-level frameworks

**Alternatives considered**:
- net/http only (zero dependencies, but verbose for complex routing)
- Gin (more features but heavier abstraction)
- Echo (good, but Chi better aligns with Go philosophy)

**Implementation**:
- `github.com/go-chi/chi/v5` for routing
- `github.com/go-chi/cors` for CORS middleware

**References**: [[../docs/foundation/tech-architecture.md|Tech Architecture Research]]

---

## Future Decisions (Pending)

### Offline MVP Voting Strategy
**Question**: Should MVP votes queue offline and sync later, or require connection?
**Status**: Pending
**Next Steps**: Implement basic voting first, add offline queueing in Phase 1

### State Management Library
**Options**: Zustand vs. @tanstack/react-query
**Status**: Pending
**Next Steps**: Evaluate during frontend setup (task 0.2)

### AI Match Reports Implementation
**Question**: Build in-house or use third-party (OpenAI, Claude)?
**Status**: Pending (Phase 2 feature)
**Next Steps**: Prototype with OpenAI API in Phase 2
