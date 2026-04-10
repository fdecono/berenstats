-- Make MVP voting anonymous: voter_name → voter_token (client-generated UUID)
ALTER TABLE mvp_votes RENAME COLUMN voter_name TO voter_token;

-- Drop and recreate the materialized view with a corrected query that:
--   1. Does NOT depend on match_players for event counting
--      (so stats appear even when no roster is set)
--   2. Groups correctly per season
DROP MATERIALIZED VIEW IF EXISTS player_season_stats;
DROP INDEX IF EXISTS idx_player_season_stats;

CREATE MATERIALIZED VIEW player_season_stats AS
SELECT
    p.id            AS player_id,
    p.first_name,
    p.last_name,
    p.is_active,
    COALESCE(m.season, '')                                  AS season,
    COUNT(DISTINCT e.match_id)                              AS matches_played,
    COUNT(CASE WHEN e.event_type = 'goal'        THEN 1 END) AS goals,
    COUNT(CASE WHEN e.event_type = 'assist'      THEN 1 END) AS assists,
    COUNT(CASE WHEN e.event_type = 'yellow_card' THEN 1 END) AS yellow_cards,
    COUNT(CASE WHEN e.event_type = 'red_card'    THEN 1 END) AS red_cards,
    COUNT(DISTINCT mv.id)                                   AS mvp_points
FROM players p
LEFT JOIN match_events e  ON e.player_id = p.id
LEFT JOIN matches m       ON m.id = e.match_id
LEFT JOIN mvp_votes mv    ON mv.player_id = p.id AND mv.match_id = e.match_id
GROUP BY p.id, p.first_name, p.last_name, p.is_active, COALESCE(m.season, '');

CREATE UNIQUE INDEX idx_player_season_stats ON player_season_stats(player_id, season);
