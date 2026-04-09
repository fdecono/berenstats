-- berenstats initial schema
-- Based on technical architecture research

-- Teams
CREATE TABLE IF NOT EXISTS teams (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Players
CREATE TABLE IF NOT EXISTS players (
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
CREATE INDEX IF NOT EXISTS idx_players_team_id ON players(team_id);

-- Matches
CREATE TABLE IF NOT EXISTS matches (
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
CREATE INDEX IF NOT EXISTS idx_matches_date ON matches(match_date DESC);
CREATE INDEX IF NOT EXISTS idx_matches_season ON matches(season);
CREATE INDEX IF NOT EXISTS idx_matches_status ON matches(status);
CREATE INDEX IF NOT EXISTS idx_matches_status_date ON matches(status, match_date DESC);

-- Match Events (goals, assists, cards)
CREATE TABLE IF NOT EXISTS match_events (
    id SERIAL PRIMARY KEY,
    match_id INTEGER REFERENCES matches(id) ON DELETE CASCADE,
    player_id INTEGER REFERENCES players(id) ON DELETE SET NULL,
    event_type VARCHAR(20) NOT NULL,  -- goal, assist, yellow_card, red_card
    event_time INTEGER,  -- minute of the match
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_match_events_match ON match_events(match_id);
CREATE INDEX IF NOT EXISTS idx_match_events_player ON match_events(player_id);
CREATE INDEX IF NOT EXISTS idx_match_events_type ON match_events(event_type);

-- MVP Votes
CREATE TABLE IF NOT EXISTS mvp_votes (
    id SERIAL PRIMARY KEY,
    match_id INTEGER REFERENCES matches(id) ON DELETE CASCADE,
    player_id INTEGER REFERENCES players(id) ON DELETE CASCADE,
    voter_user_id INTEGER NOT NULL,  -- user who voted
    points INTEGER DEFAULT 1,  -- Could use weighted voting (3-2-1 system)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(match_id, voter_user_id)  -- one vote per user per match
);
CREATE INDEX IF NOT EXISTS idx_mvp_votes_match ON mvp_votes(match_id);
CREATE INDEX IF NOT EXISTS idx_mvp_votes_player ON mvp_votes(player_id);

-- Users (for authentication)
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    google_id VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255),
    picture_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_users_google_id ON users(google_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Materialized view for player season stats (precomputed for fast dashboards)
CREATE MATERIALIZED VIEW IF NOT EXISTS player_season_stats AS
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
WHERE m.status = 'completed' OR m.status IS NULL
GROUP BY p.id, p.first_name, p.last_name, p.position, m.season;

CREATE UNIQUE INDEX IF NOT EXISTS idx_player_season_stats ON player_season_stats(player_id, season);

-- Seed a default team for development
INSERT INTO teams (name) VALUES ('Berenjeneitor') ON CONFLICT DO NOTHING;
