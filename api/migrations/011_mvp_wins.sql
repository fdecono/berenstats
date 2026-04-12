-- Migration 011: Split MVP stat into mvp_wins + mvp_points
-- mvp_wins  = number of matches where the player had the MOST votes (ties count for all)
-- mvp_points = total votes received across all matches
--
-- Uses fully pre-aggregated CTEs joined by (player_id, season) to avoid
-- correlated subquery patterns that can fail inside CREATE MATERIALIZED VIEW.

DROP MATERIALIZED VIEW IF EXISTS player_season_stats;
DROP INDEX IF EXISTS idx_player_season_stats;

CREATE MATERIALIZED VIEW player_season_stats AS
WITH
  -- Vote count per player per match
  vote_counts AS (
    SELECT match_id, player_id, COUNT(*) AS cnt
    FROM mvp_votes
    GROUP BY match_id, player_id
  ),
  -- Winner(s) per match — all players tied for max votes win
  mvp_winners AS (
    SELECT vc.match_id, vc.player_id
    FROM vote_counts vc
    JOIN (
      SELECT match_id, MAX(cnt) AS max_cnt
      FROM vote_counts
      GROUP BY match_id
    ) mm ON mm.match_id = vc.match_id AND vc.cnt = mm.max_cnt
    WHERE vc.cnt > 0
  ),
  -- Total votes received per player per season
  mvp_pts_by_season AS (
    SELECT mv.player_id, COALESCE(m.season, '') AS season, COUNT(*) AS pts
    FROM mvp_votes mv
    JOIN matches m ON m.id = mv.match_id
    GROUP BY mv.player_id, COALESCE(m.season, '')
  ),
  -- MVP wins per player per season
  mvp_wins_by_season AS (
    SELECT mw.player_id, COALESCE(m.season, '') AS season, COUNT(*) AS wins
    FROM mvp_winners mw
    JOIN matches m ON m.id = mw.match_id
    GROUP BY mw.player_id, COALESCE(m.season, '')
  )
SELECT
    p.id                                                              AS player_id,
    p.first_name,
    p.last_name,
    p.is_active,
    COALESCE(m.season, '')                                            AS season,
    COUNT(DISTINCT e.match_id)                                        AS matches_played,
    COUNT(CASE WHEN e.event_type = 'goal'        THEN 1 END)          AS goals,
    COUNT(CASE WHEN e.event_type = 'assist'      THEN 1 END)          AS assists,
    COUNT(CASE WHEN e.event_type = 'yellow_card' THEN 1 END)          AS yellow_cards,
    COUNT(CASE WHEN e.event_type = 'red_card'    THEN 1 END)          AS red_cards,
    COALESCE(MAX(pmp.pts),  0)                                        AS mvp_points,
    COALESCE(MAX(pmw.wins), 0)                                        AS mvp_wins
FROM players p
LEFT JOIN match_events e      ON e.player_id = p.id
LEFT JOIN matches m           ON m.id = e.match_id
LEFT JOIN mvp_pts_by_season  pmp ON pmp.player_id = p.id
                                AND pmp.season = COALESCE(m.season, '')
LEFT JOIN mvp_wins_by_season pmw ON pmw.player_id = p.id
                                AND pmw.season = COALESCE(m.season, '')
GROUP BY p.id, p.first_name, p.last_name, p.is_active, COALESCE(m.season, '');

CREATE UNIQUE INDEX idx_player_season_stats ON player_season_stats(player_id, season);

REFRESH MATERIALIZED VIEW player_season_stats;
