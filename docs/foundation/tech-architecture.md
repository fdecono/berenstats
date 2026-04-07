---
title: Technical Architecture Research
type: foundation-research
last-updated: 2026-04-06
---

# Technical Architecture Research

## Executive Summary

For berenstats, the recommended architecture is a modern, mobile-first stack using React + Vite with PWA capabilities for the frontend, Go with standard library HTTP/OAuth2 packages for the backend API, PostgreSQL with materialized views for efficient stats aggregation, JWT-based authentication with refresh tokens, and Server-Sent Events (SSE) for real-time match updates. This approach prioritizes simplicity, performance, and battle-tested patterns over bleeding-edge complexity, while maintaining excellent mobile performance and offline capabilities.

## API Design

### Recommended Endpoint Structure

**Resource-Based URLs (Plural Nouns)**
```
GET    /api/players                 # List all players
GET    /api/players/:id             # Get player details
POST   /api/players                 # Create player
PUT    /api/players/:id             # Update player
DELETE /api/players/:id             # Delete player

GET    /api/matches                 # List matches with filters
GET    /api/matches/:id             # Get match details
POST   /api/matches                 # Create match
PUT    /api/matches/:id             # Update match

GET    /api/matches/:id/events      # Get match events (goals, cards)
POST   /api/matches/:id/events      # Add event to match

GET    /api/players/:id/stats       # Get player statistics
GET    /api/teams/:id/standings     # Get team standings

POST   /api/matches/:id/mvp-vote    # Submit MVP vote
GET    /api/matches/:id/mvp-results # Get MVP voting results
```

**Best Practices:**
- Use plural nouns for consistency (`/players`, not `/player`)
- Keep hierarchy shallow (max 2-3 levels)
- Use query parameters for complex relationships rather than deep nesting
- Expose commonly queried aggregations as top-level resources

### Request/Response Patterns

**Query Parameters for Filtering and Sorting**
```
GET /api/matches?season=2026&status=completed&sort=-date&page=2&limit=25
GET /api/players?team=123&position=forward&sort=goals_desc
GET /api/players/:id/stats?startDate=2026-01-01&endDate=2026-03-31
```

**Standard Filtering Patterns:**
- `?field=value` for exact matches
- `?sort=-field` for descending (minus prefix), `?sort=field` for ascending
- `?page=N&limit=M` for offset-based pagination (simple, good for MVP)
- `?cursor=xyz` for cursor-based pagination (better for large datasets, implement later)

**Response Format:**
```json
{
  "data": [...],
  "pagination": {
    "page": 2,
    "limit": 25,
    "total": 150,
    "pages": 6
  },
  "meta": {
    "requestId": "uuid",
    "timestamp": "2026-04-06T12:00:00Z"
  }
}
```

**Error Response Format:**
```json
{
  "error": {
    "code": "PLAYER_NOT_FOUND",
    "message": "Player with ID 123 not found",
    "details": {}
  }
}
```

**Pagination Best Practices:**
- Default page size: 25 items
- Maximum page size: 100 items (prevent server overload)
- For MVP: offset-based pagination (`?page=N&limit=M`)
- For future: cursor-based for infinite scroll scenarios
- Include `Link` header with `next`, `prev`, `first`, `last` URLs (GitHub API pattern)

### HATEOAS for Discoverability

For key navigation flows, include link relations in responses:
```json
{
  "data": {
    "id": 123,
    "name": "John Doe",
    "_links": {
      "self": "/api/players/123",
      "stats": "/api/players/123/stats",
      "matches": "/api/matches?player=123"
    }
  }
}
```

## Database Schema

### Recommended Data Model

**Core Entities:**

```sql
-- Team
CREATE TABLE teams (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Player
CREATE TABLE players (
  id SERIAL PRIMARY KEY,
  team_id INTEGER REFERENCES teams(id) ON DELETE SET NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  position VARCHAR(50),  -- forward, midfielder, defender, goalkeeper
  jersey_number INTEGER,
  date_of_birth DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_players_team_id ON players(team_id);

-- Match
CREATE TABLE matches (
  id SERIAL PRIMARY KEY,
  home_team_id INTEGER REFERENCES teams(id) ON DELETE CASCADE,
  away_team_id INTEGER REFERENCES teams(id) ON DELETE CASCADE,
  match_date TIMESTAMP NOT NULL,
  season VARCHAR(50),  -- e.g., "2026", "2025-2026"
  status VARCHAR(20) DEFAULT 'scheduled',  -- scheduled, in_progress, completed, cancelled
  home_score INTEGER DEFAULT 0,
  away_score INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_matches_date ON matches(match_date DESC);
CREATE INDEX idx_matches_season ON matches(season);
CREATE INDEX idx_matches_status ON matches(status);

-- Match Events (goals, assists, cards)
CREATE TABLE match_events (
  id SERIAL PRIMARY KEY,
  match_id INTEGER REFERENCES matches(id) ON DELETE CASCADE,
  player_id INTEGER REFERENCES players(id) ON DELETE SET NULL,
  event_type VARCHAR(20) NOT NULL,  -- goal, assist, yellow_card, red_card
  event_time INTEGER,  -- minute of the match
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_match_events_match ON match_events(match_id);
CREATE INDEX idx_match_events_player ON match_events(player_id);
CREATE INDEX idx_match_events_type ON match_events(event_type);

-- MVP Votes
CREATE TABLE mvp_votes (
  id SERIAL PRIMARY KEY,
  match_id INTEGER REFERENCES matches(id) ON DELETE CASCADE,
  player_id INTEGER REFERENCES players(id) ON DELETE CASCADE,
  voter_user_id INTEGER NOT NULL,  -- user who voted
  points INTEGER DEFAULT 1,  -- Could use weighted voting (3-2-1 system)
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(match_id, voter_user_id)  -- one vote per user per match
);
CREATE INDEX idx_mvp_votes_match ON mvp_votes(match_id);
CREATE INDEX idx_mvp_votes_player ON mvp_votes(player_id);

-- Users (for authentication)
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  google_id VARCHAR(255) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255),
  picture_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_users_google_id ON users(google_id);
CREATE INDEX idx_users_email ON users(email);
```

**Design Patterns:**
- Use `ON DELETE SET NULL` for players when teams are deleted (preserves historical data)
- Use `ON DELETE CASCADE` for dependent data (match events tied to matches)
- Store `google_id` separately from internal `id` for user management flexibility
- Use VARCHAR for enums initially (position, status, event_type) for flexibility
- Consider PostgreSQL ENUMs later for stricter validation

### Aggregation Patterns

**Materialized View for Player Stats:**

```sql
CREATE MATERIALIZED VIEW player_season_stats AS
SELECT
  p.id AS player_id,
  p.first_name,
  p.last_name,
  p.position,
  m.season,
  COUNT(DISTINCT m.id) AS matches_played,
  COUNT(CASE WHEN e.event_type = 'goal' THEN 1 END) AS goals,
  COUNT(CASE WHEN e.event_type = 'assist' THEN 1 END) AS assists,
  COUNT(CASE WHEN e.event_type = 'yellow_card' THEN 1 END) AS yellow_cards,
  COUNT(CASE WHEN e.event_type = 'red_card' THEN 1 END) AS red_cards,
  COALESCE(SUM(mv.points), 0) AS mvp_points
FROM players p
LEFT JOIN match_events e ON e.player_id = p.id
LEFT JOIN matches m ON m.id = e.match_id
LEFT JOIN mvp_votes mv ON mv.player_id = p.id AND mv.match_id = m.id
WHERE m.status = 'completed'
GROUP BY p.id, p.first_name, p.last_name, p.position, m.season;

CREATE UNIQUE INDEX idx_player_season_stats ON player_season_stats(player_id, season);
```

**Refresh Strategy:**
- Refresh after each completed match: `REFRESH MATERIALIZED VIEW CONCURRENTLY player_season_stats;`
- Requires UNIQUE index (already created above)
- CONCURRENTLY allows reads during refresh
- For MVP: manual refresh after match completion
- For future: scheduled refresh with pg_cron or trigger-based updates

**Alternative: Denormalized Stats Table (Simpler for MVP)**

```sql
CREATE TABLE player_stats (
  player_id INTEGER REFERENCES players(id) ON DELETE CASCADE,
  season VARCHAR(50),
  matches_played INTEGER DEFAULT 0,
  goals INTEGER DEFAULT 0,
  assists INTEGER DEFAULT 0,
  yellow_cards INTEGER DEFAULT 0,
  red_cards INTEGER DEFAULT 0,
  mvp_points INTEGER DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY(player_id, season)
);
```

Update via application logic when events are recorded. Simpler than materialized views for MVP phase.

**MVP Vote Aggregation:**

```sql
-- Get MVP results for a match
SELECT
  p.id,
  p.first_name,
  p.last_name,
  SUM(mv.points) AS total_points,
  COUNT(mv.id) AS vote_count
FROM mvp_votes mv
JOIN players p ON p.id = mv.player_id
WHERE mv.match_id = $1
GROUP BY p.id, p.first_name, p.last_name
ORDER BY total_points DESC, vote_count DESC
LIMIT 5;
```

### Indexing Strategy

**Primary Indexes (Performance Critical):**
- Foreign keys: All `team_id`, `player_id`, `match_id` columns
- Query filters: `matches.match_date DESC`, `matches.season`, `matches.status`
- Lookups: `users.google_id`, `users.email`
- Event queries: `match_events.match_id`, `match_events.player_id`, `match_events.event_type`

**Composite Indexes (for common query patterns):**
```sql
-- Find recent completed matches
CREATE INDEX idx_matches_status_date ON matches(status, match_date DESC);

-- Player stats by season
CREATE INDEX idx_match_events_player_season ON match_events(player_id, event_type);
```

**Best Practices:**
- Index foreign keys by default
- Index columns used in WHERE, ORDER BY, and JOIN clauses
- Use partial indexes for filtered queries: `CREATE INDEX idx_completed_matches ON matches(match_date) WHERE status = 'completed';`
- Monitor with `pg_stat_user_indexes` to identify unused indexes
- Use `EXPLAIN ANALYZE` to validate query plans

## Authentication

### Google OAuth Flow

**Recommended Flow for Mobile-First Apps:**

1. **Frontend**: Redirect user to Google OAuth consent screen
2. **Google**: User authenticates and grants permission
3. **Backend**: Receives authorization code via callback URL
4. **Backend**: Exchanges code for Google access token
5. **Backend**: Retrieves user info from Google APIs
6. **Backend**: Creates/updates user in database
7. **Backend**: Issues JWT access token + refresh token
8. **Frontend**: Stores tokens (access token in memory, refresh token in httpOnly cookie)

**Implementation Pattern:**

```
Frontend (React):
1. User clicks "Login with Google"
2. Redirect to: https://accounts.google.com/o/oauth2/v2/auth?
   client_id=...&redirect_uri=...&scope=profile email&response_type=code

Backend (Go):
3. Handle callback at /auth/google/callback
4. Exchange code for tokens with Google
5. Get user info from Google
6. Create/update user record
7. Generate JWT tokens (access + refresh)
8. Return tokens to frontend

Frontend:
9. Store access token in memory (React state/context)
10. Store refresh token in httpOnly cookie (backend sets it)
11. Include access token in Authorization header for API calls
```

### Session Management

**Recommendation: JWT with Refresh Tokens**

**Why JWT over Session Cookies:**
- **Stateless**: No server-side session storage needed (scales horizontally easily)
- **Mobile-friendly**: Works seamlessly with mobile apps and PWAs
- **Microservices-ready**: Tokens can be validated by any service
- **Decoupled**: Frontend and backend can be deployed independently

**Why Refresh Tokens:**
- Short-lived access tokens (15-30 minutes) limit exposure if compromised
- Refresh tokens (7 days) stored in httpOnly cookies prevent XSS attacks
- Enables token revocation and session management

**Token Strategy:**

```json
Access Token (JWT, 15-30 min expiry):
{
  "sub": "user_id",
  "email": "user@example.com",
  "exp": 1234567890,
  "iat": 1234567000
}

Refresh Token (stored in Redis with TTL):
{
  "user_id": 123,
  "token_version": 1,
  "expires_at": "2026-04-13T12:00:00Z"
}
```

**Security Measures:**
- Store refresh tokens in Redis with automatic expiration
- Use httpOnly, Secure, SameSite=Strict cookies for refresh tokens
- Rotate refresh tokens on each use (invalidate old, issue new)
- Support token revocation via version/blacklist in Redis
- Validate token signature and expiration on every request

**Session Management Pattern:**
- Access token expires → Frontend calls `/auth/refresh` with refresh token cookie
- Backend validates refresh token → Issues new access token + new refresh token
- User logs out → Blacklist refresh token in Redis
- Password change / security event → Increment user's token_version to invalidate all tokens

### Go Libraries

**Recommended Stack:**

1. **golang.org/x/oauth2** - Official Google OAuth2 client
   - Most widely used (46,692+ projects)
   - Official Google support
   - Handles token exchange and refresh

2. **golang.org/x/oauth2/google** - Google-specific extensions
   - Application Default Credentials support
   - Service account and workload identity federation
   - Used by 13,481+ projects

3. **github.com/golang-jwt/jwt/v5** - JWT generation and validation
   - Most popular JWT library for Go
   - Actively maintained (gorilla/jwt is archived)
   - Strong typing and security features

4. **golang.org/x/crypto/bcrypt** - Password hashing (if needed for future admin features)

5. **github.com/google/uuid** - Token ID generation

**Example OAuth2 Config:**

```go
import (
    "golang.org/x/oauth2"
    "golang.org/x/oauth2/google"
)

var googleOAuthConfig = &oauth2.Config{
    ClientID:     os.Getenv("GOOGLE_CLIENT_ID"),
    ClientSecret: os.Getenv("GOOGLE_CLIENT_SECRET"),
    RedirectURL:  "https://yourdomain.com/auth/google/callback",
    Scopes: []string{
        "https://www.googleapis.com/auth/userinfo.email",
        "https://www.googleapis.com/auth/userinfo.profile",
    },
    Endpoint: google.Endpoint,
}
```

**Security Best Practices:**
- Use RS256 algorithm for JWT (asymmetric keys) in production
- Store secrets in environment variables or secrets manager (AWS Secrets Manager)
- Minimum 32-character secret for HS256 (if using symmetric keys for MVP)
- Validate state parameter in OAuth flow to prevent CSRF
- Use HTTPS only in production (enforce with HSTS headers)

## Real-Time Features

### Approach Recommendation

**For berenstats: Server-Sent Events (SSE)**

**Rationale:**
- **Unidirectional**: Live match tracking is server-to-client only (scores, events, MVP votes)
- **Simpler**: SSE is HTTP-based, no protocol upgrade needed
- **Mobile-friendly**: Works reliably over HTTP/2, reconnects automatically
- **Battery-efficient**: Less overhead than WebSockets for one-way updates
- **Fallback-friendly**: Gracefully degrades to polling if SSE not supported

**When to Use WebSockets Instead:**
- Bidirectional: Chat features, live commenting during matches
- High-frequency: Real-time player positioning, game state updates (not needed for stats)
- Interactive: Collaborative editing, multiplayer games

**For berenstats MVP:** SSE is sufficient. Consider WebSockets if adding live chat/commentary later.

### Implementation Pattern

**Backend (Go) - SSE Endpoint:**

```go
// Endpoint: GET /api/matches/:id/live
func handleLiveMatch(w http.ResponseWriter, r *http.Request) {
    matchID := chi.URLParam(r, "id")

    // Set SSE headers
    w.Header().Set("Content-Type", "text/event-stream")
    w.Header().Set("Cache-Control", "no-cache")
    w.Header().Set("Connection", "keep-alive")
    w.Header().Set("Access-Control-Allow-Origin", "*")

    flusher, ok := w.(http.Flusher)
    if !ok {
        http.Error(w, "Streaming unsupported", http.StatusInternalServerError)
        return
    }

    // Subscribe to match updates (from Redis pub/sub or in-memory channel)
    updates := subscribeToMatchUpdates(matchID)
    defer unsubscribe(updates)

    for {
        select {
        case update := <-updates:
            // Send SSE event
            fmt.Fprintf(w, "data: %s\n\n", update.JSON())
            flusher.Flush()
        case <-r.Context().Done():
            // Client disconnected
            return
        }
    }
}
```

**Event Types:**
```
data: {"type":"goal","player":"John Doe","minute":23,"team":"home"}

data: {"type":"card","player":"Jane Smith","minute":45,"cardType":"yellow"}

data: {"type":"mvp_vote","player":"John Doe","votes":5}

data: {"type":"score_update","home":2,"away":1}
```

**Frontend (React) - SSE Consumer:**

```javascript
import { useEffect, useState } from 'react';

function LiveMatch({ matchId }) {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    const eventSource = new EventSource(`/api/matches/${matchId}/live`);

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setEvents(prev => [...prev, data]);
    };

    eventSource.onerror = () => {
      eventSource.close();
      // Implement reconnection logic with exponential backoff
    };

    return () => eventSource.close();
  }, [matchId]);

  return (
    <div>
      {events.map((event, i) => (
        <div key={i}>{/* Render event */}</div>
      ))}
    </div>
  );
}
```

**Scaling with Redis Pub/Sub:**

For multiple backend instances, use Redis for message broadcasting:

```go
// When match event is recorded
rdb.Publish(ctx, "match:"+matchID, eventJSON)

// In SSE handler
pubsub := rdb.Subscribe(ctx, "match:"+matchID)
defer pubsub.Close()

for msg := range pubsub.Channel() {
    fmt.Fprintf(w, "data: %s\n\n", msg.Payload)
    flusher.Flush()
}
```

**Fallback to Polling:**

For clients that don't support SSE (rare in 2026):
```javascript
if (typeof EventSource === 'undefined') {
  // Fall back to polling
  const interval = setInterval(() => {
    fetch(`/api/matches/${matchId}/events?since=${lastEventId}`)
      .then(res => res.json())
      .then(data => setEvents(prev => [...prev, ...data]));
  }, 5000);
}
```

**Performance Considerations:**
- Heartbeat/ping every 30 seconds to keep connection alive
- Limit concurrent SSE connections per server (use connection pooling)
- Use HTTP/2 for multiplexing multiple SSE streams
- Monitor with Prometheus: active connections, message rate, reconnection rate

## PWA Architecture

### Service Worker Strategy

**Recommended Approach: Workbox with vite-plugin-pwa**

**Caching Strategy by Resource Type:**

1. **App Shell (Cache First)**
   - HTML, CSS, JavaScript bundles
   - Precache during service worker installation
   - Update on new version deployment

2. **Static Assets (Cache First, fallback to Network)**
   - Images, fonts, icons
   - Long cache expiration (365 days)
   - Serve from cache, fetch updates in background

3. **API Data (Network First, fallback to Cache)**
   - Player stats, match lists
   - Try network first, serve stale data if offline
   - Implement stale-while-revalidate for best UX

4. **Live Data (Network Only)**
   - Live match updates, MVP voting
   - No caching (real-time critical)

**Offline Support:**
- Cache player roster and recent matches for offline viewing
- Queue MVP votes when offline, sync when connection restored (Background Sync API)
- Show offline indicator and cached data timestamp

### React PWA Setup

**Installation:**
```bash
npm install vite-plugin-pwa workbox-window --save-dev
```

**Vite Configuration:**

```javascript
// vite.config.js
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'robots.txt', 'apple-touch-icon.png'],
      manifest: {
        name: 'Berenstats',
        short_name: 'Berenstats',
        description: 'Football team stats tracker',
        theme_color: '#1a0b2e',  // Dark purple
        background_color: '#1a0b2e',
        display: 'standalone',
        orientation: 'portrait',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/api\.berenstats\.com\/api\/(players|matches)/,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'api-cache',
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 // 1 hour
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          },
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: {
                maxAgeSeconds: 60 * 60 * 24 * 365
              }
            }
          }
        ]
      }
    })
  ]
});
```

**Service Worker Registration:**

```javascript
// main.jsx
import { registerSW } from 'virtual:pwa-register';

const updateSW = registerSW({
  onNeedRefresh() {
    if (confirm('New version available. Reload?')) {
      updateSW(true);
    }
  },
  onOfflineReady() {
    console.log('App ready for offline use');
  }
});
```

**Offline Detection:**

```javascript
// useOnlineStatus.js
import { useState, useEffect } from 'react';

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}
```

**Background Sync (for offline actions):**

```javascript
// Queue MVP vote when offline
if ('serviceWorker' in navigator && 'SyncManager' in window) {
  navigator.serviceWorker.ready.then(registration => {
    // Queue vote data in IndexedDB
    await queueVote(matchId, playerId);
    // Register sync event
    return registration.sync.register('sync-votes');
  });
}

// In service worker
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-votes') {
    event.waitUntil(syncQueuedVotes());
  }
});
```

**Performance Metrics:**

Expected improvements with PWA:
- **First load**: ~2-3s (network-dependent)
- **Return visits**: ~0.3s (87% faster with precaching)
- **Offline**: Full app shell + cached data available
- **Installation**: Prompts on 2nd visit, adds to home screen

### Mobile-First Optimization

**CSS/Responsive:**
- Design for 375px (iPhone SE) as minimum
- Use CSS Grid and Flexbox for layouts
- Touch targets minimum 44x44px (iOS guideline)

**Performance:**
- Code splitting: lazy load routes with `React.lazy()`
- Image optimization: WebP format, responsive images with srcset
- Bundle size target: < 200KB initial JS bundle

**Touch Interactions:**
- Use touch events (`onTouchStart`, `onTouchEnd`) for gesture support
- Implement pull-to-refresh pattern
- Swipe gestures for navigation

**Lighthouse PWA Score Target: 90+**

## Recommended Libraries & Tools

### Backend (Go)

**Core Framework:**
- `net/http` - Standard library HTTP server (sufficient for MVP)
- `github.com/go-chi/chi/v5` - Lightweight router with middleware support
- `github.com/go-chi/cors` - CORS middleware

**Authentication:**
- `golang.org/x/oauth2` - OAuth2 client
- `golang.org/x/oauth2/google` - Google OAuth support
- `github.com/golang-jwt/jwt/v5` - JWT handling

**Database:**
- `github.com/lib/pq` - PostgreSQL driver
- `github.com/jmoiron/sqlx` - SQL extensions (named params, struct scanning)
- Alternative: `github.com/jackc/pgx/v5` - High-performance PostgreSQL driver

**Utilities:**
- `github.com/google/uuid` - UUID generation
- `golang.org/x/crypto/bcrypt` - Password hashing
- `github.com/joho/godotenv` - Environment variable loading

**Validation:**
- `github.com/go-playground/validator/v10` - Struct validation

**Testing:**
- `github.com/stretchr/testify` - Testing toolkit
- `github.com/DATA-DOG/go-sqlmock` - SQL mock for testing

**Monitoring (Production):**
- `github.com/prometheus/client_golang` - Metrics
- `go.uber.org/zap` - Structured logging

### Frontend (React + Vite)

**Core:**
- `react` + `react-dom` - UI framework
- `vite` - Build tool
- `react-router-dom` - Routing

**State Management:**
- `zustand` - Lightweight state management (simpler than Redux)
- Alternative: `@tanstack/react-query` - Server state management

**PWA:**
- `vite-plugin-pwa` - PWA generation with Workbox
- `workbox-window` - Service worker integration

**API Client:**
- `axios` - HTTP client (with interceptors for auth)
- Alternative: `@tanstack/react-query` - Handles caching, refetching, state

**Forms:**
- `react-hook-form` - Performant form handling
- `zod` - Schema validation

**UI Components:**
- Build custom components (maintain dark theme consistency)
- `clsx` - Conditional classNames
- `date-fns` - Date formatting

**Testing:**
- `vitest` - Test runner (Vite-native)
- `@testing-library/react` - Component testing
- `@playwright/test` - E2E testing

**Development:**
- `eslint` + `prettier` - Code quality
- `typescript` - Type safety (highly recommended)

### Database

**PostgreSQL Extensions:**
- `pg_stat_statements` - Query performance monitoring
- `pg_cron` - Scheduled jobs (for materialized view refresh)

**Tools:**
- `psql` - CLI client
- `pgAdmin` - GUI administration
- `migrate` - Database migration tool

### Deployment (AWS Lightsail)

**Backend:**
- Container deployment (Docker)
- Load balancer for HTTPS termination
- Redis instance for sessions/caching

**Frontend:**
- S3 + CloudFront for static hosting
- Alternative: Deploy with backend for simpler setup

**Database:**
- Managed PostgreSQL instance

**CI/CD:**
- GitHub Actions for automated deployment

## Architecture Decisions for berenstats

### 1. **JWT with Refresh Tokens over Session Cookies**

**Decision:** Use stateless JWT authentication with refresh token rotation.

**Rationale:**
- **Mobile-first**: Works seamlessly with PWA and future mobile apps
- **Scalability**: No server-side session storage; scales horizontally without sticky sessions
- **Decoupled**: Frontend and backend can be deployed independently on different domains
- **Trade-off**: Requires Redis for refresh token storage and blacklisting

**Implementation:** 15-minute access tokens (in-memory), 7-day refresh tokens (httpOnly cookie), Redis for token management.

### 2. **Server-Sent Events (SSE) over WebSockets for Live Updates**

**Decision:** Use SSE for real-time match tracking and MVP voting updates.

**Rationale:**
- **Unidirectional**: Berenstats only needs server-to-client updates (scores, events, votes)
- **Simpler**: HTTP-based, no protocol upgrade, easier debugging
- **Mobile-friendly**: More reliable over cellular networks, automatic reconnection
- **Sufficient**: WebSockets overkill for MVP; add later if interactive features emerge

**Implementation:** SSE endpoints for live matches, Redis pub/sub for multi-instance scaling, automatic reconnection with exponential backoff.

### 3. **Materialized Views for Stats Aggregation**

**Decision:** Use PostgreSQL materialized views for precomputed player statistics.

**Rationale:**
- **Performance**: Aggregating stats on-the-fly from match_events is slow for large datasets
- **Simplicity**: PostgreSQL native feature, no external dependencies
- **Flexible refresh**: CONCURRENTLY option allows reads during updates
- **Trade-off**: Data is eventually consistent (acceptable for stats, not for live scores)

**Implementation:** Refresh materialized view after each completed match, index on (player_id, season) for fast lookups.

**Alternative for MVP:** Denormalized stats table updated by application logic (simpler, faster to implement).

### 4. **Vite + vite-plugin-pwa for Progressive Web App**

**Decision:** Build PWA with Vite and Workbox via vite-plugin-pwa.

**Rationale:**
- **Modern tooling**: 10-100x faster HMR than webpack (create-react-app)
- **Mobile-first**: PWA enables offline access, home screen installation, push notifications
- **2026 standard**: iOS PWA support improved, universal browser compatibility
- **Performance**: Reduces return visit load time by ~87% (2.3s → 0.3s)

**Implementation:** Cache app shell (cache-first), API data (network-first), live data (network-only), background sync for offline actions.

### 5. **Chi Router over Gin or Echo**

**Decision:** Use chi for HTTP routing in Go backend.

**Rationale:**
- **Lightweight**: Minimal abstraction over net/http, easy to understand
- **Standard library first**: Embraces Go idioms and standard library patterns
- **Middleware support**: Composable middleware for auth, logging, CORS
- **Active maintenance**: Well-maintained, used in production by many teams

**Alternative:** net/http only (if preferring zero dependencies), Gin (if preferring more features/helper functions).

## Sources

### REST API Design
- [REST API Design: Filtering, Sorting, and Pagination | Moesif Blog](https://www.moesif.com/blog/technical/api-design/REST-API-Design-Filtering-Sorting-and-Pagination/)
- [Best practices for REST API design - Stack Overflow](https://stackoverflow.blog/2020/03/02/best-practices-for-rest-api-design/)
- [RESTful API Design Guide: Principles & Best Practices](https://strapi.io/blog/restful-api-design-guide-principles-best-practices)
- [REST API Design Best Practices (2026) | Codebrand Blog](https://www.codebrand.us/blog/rest-api-design-best-practices-2026/)
- [Web API Design Best Practices - Azure Architecture Center](https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design)

### PostgreSQL Schema Design
- [Designing a Sports Tournament Data Model for PostgreSQL](https://www.datensen.com/blog/data-model/designing-a-sports-tournament-data-model/)
- [IPTC Sport Schema Overview](https://sportschema.org/schema-overview/)
- [SportsDB sample database | YugabyteDB Docs](https://docs.yugabyte.com/stable/sample-data/sportsdb/)
- [PostgreSQL for Gaming: Player Data and Real-time Leaderboards](https://reintech.io/blog/postgresql-for-gaming-player-data-leaderboards)

### Google OAuth & JWT in Go
- [Using OAuth 2.0 to Access Google APIs | Google for Developers](https://developers.google.com/identity/protocols/oauth2)
- [How to Handle JWT Authentication Securely in Go](https://oneuptime.com/blog/post/2026-01-07-go-jwt-authentication/view)
- [Top 5 authentication solutions for secure Go apps in 2026](https://workos.com/blog/top-authentication-solutions-go-2026)
- [golang.org/x/oauth2 package](https://pkg.go.dev/golang.org/x/oauth2)
- [golang.org/x/oauth2/google package](https://pkg.go.dev/golang.org/x/oauth2/google)

### Real-Time Communication
- [WebSockets vs Server-Sent-Events vs Long-Polling vs WebRTC vs WebTransport](https://rxdb.info/articles/websockets-sse-polling-webrtc-webtransport.html)
- [How to Use SSE vs WebSockets for Real-Time Communication](https://oneuptime.com/blog/post/2026-01-27-sse-vs-websockets/view)
- [Short Polling, Long Polling vs. SSE vs. WebSockets: Tradeoffs, Use Cases](https://javascript.plainenglish.io/short-polling-long-polling-vs-sse-vs-websockets-tradeoffs-use-cases-and-how-to-choose-907b48400cd8)
- [Go WebSocket Server Guide: coder/websocket vs Gorilla](https://websocket.org/guides/languages/go/)
- [How to Build WebSocket Servers with Gorilla WebSocket](https://oneuptime.com/blog/post/2026-02-01-go-websocket-gorilla/view)

### React PWA with Vite
- [Building an Offline-First React App - A Complete Guide to PWA Implementation](https://dalenguyen.me/blog/2026-01-18-building-offline-first-react-app-complete-pwa-guide)
- [Making totally offline-available PWAs with Vite and React](https://adueck.github.io/blog/caching-everything-for-totally-offline-pwa-vite-react/)
- [React PWA Examples - Vite PWA](https://vite-pwa-org.netlify.app/examples/react)
- [Progressive Web Apps in 2026: Service Workers Explained](https://jsmanifest.com/service-workers-pwa-guide)
- [Vite and Progressive Web Apps](https://www.codemag.com/Article/2309071/Vite-and-Progressive-Web-Apps)

### PostgreSQL Performance
- [PostgreSQL Materialized Views](https://www.postgresql.org/docs/current/rules-materializedviews.html)
- [Postgres Materialized Views: Basics, Tutorial, and Optimization Tips](https://www.epsio.io/blog/postgres-materialized-views-basics-tutorial-and-optimization-tips)
- [How to Use Materialized Views in PostgreSQL](https://oneuptime.com/blog/post/2026-01-25-use-materialized-views-postgresql/view)
- [PostgreSQL Materialized Views | Neon](https://neon.com/postgresql/postgresql-views/postgresql-materialized-views)
