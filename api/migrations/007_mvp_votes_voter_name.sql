-- Migration 007: Replace voter_user_id with voter_name
-- Must drop the materialized view first because it depends on mvp_votes
DROP MATERIALIZED VIEW IF EXISTS player_season_stats;
DROP INDEX IF EXISTS idx_player_season_stats;

DROP TABLE IF EXISTS mvp_votes;

CREATE TABLE mvp_votes (
    id          SERIAL PRIMARY KEY,
    match_id    INTEGER NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
    player_id   INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
    voter_name  VARCHAR(100) NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (match_id, voter_name)
);

CREATE INDEX IF NOT EXISTS idx_mvp_votes_match  ON mvp_votes(match_id);
CREATE INDEX IF NOT EXISTS idx_mvp_votes_player ON mvp_votes(player_id);
