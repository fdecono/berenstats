-- Migration 003: Remove position from players; link assist events to their goal event

-- The materialized view depends on the position column — drop it first
DROP MATERIALIZED VIEW IF EXISTS player_season_stats;
DROP INDEX IF EXISTS idx_player_season_stats;

-- Players no longer have a position attribute
ALTER TABLE players DROP COLUMN IF EXISTS position;

-- Recreate the materialized view without position
CREATE MATERIALIZED VIEW IF NOT EXISTS player_season_stats AS
SELECT
    p.id          AS player_id,
    p.first_name,
    p.last_name,
    COALESCE(m.season, '')             AS season,
    COUNT(DISTINCT m.id)               AS matches_played,
    COUNT(CASE WHEN e.event_type = 'goal'        THEN 1 END) AS goals,
    COUNT(CASE WHEN e.event_type = 'assist'      THEN 1 END) AS assists,
    COUNT(CASE WHEN e.event_type = 'yellow_card' THEN 1 END) AS yellow_cards,
    COUNT(CASE WHEN e.event_type = 'red_card'    THEN 1 END) AS red_cards,
    COALESCE(SUM(mv.points), 0)        AS mvp_points
FROM players p
LEFT JOIN match_events e  ON e.player_id  = p.id
LEFT JOIN matches m       ON m.id         = e.match_id
LEFT JOIN mvp_votes mv    ON mv.player_id = p.id AND mv.match_id = m.id
GROUP BY p.id, p.first_name, p.last_name, m.season;

CREATE UNIQUE INDEX IF NOT EXISTS idx_player_season_stats
    ON player_season_stats(player_id, season);

-- Allow assists to reference the goal event they belong to
ALTER TABLE match_events
    ADD COLUMN IF NOT EXISTS goal_event_id INTEGER
        REFERENCES match_events(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_match_events_goal ON match_events(goal_event_id);
