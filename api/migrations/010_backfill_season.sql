-- Migration 010: Backfill missing season on matches
-- Any match created before season was a required field has season = '' or NULL.
-- Those events land in the '' bucket in player_season_stats and are invisible
-- to the stats page (which queries for 'Apertura YYYY').
-- Backfill to 'Apertura 2026' since all existing matches are from this year.

UPDATE matches
SET season = 'Apertura 2026'
WHERE season IS NULL OR TRIM(season) = '';

-- Refresh the materialized view so the backfill is immediately visible.
REFRESH MATERIALIZED VIEW player_season_stats;
