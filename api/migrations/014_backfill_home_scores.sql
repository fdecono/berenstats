-- Migration 014: Backfill home_score from goal events
-- Recalculate home_score for all matches based on actual goal event count

UPDATE matches
SET home_score = (
    SELECT COUNT(*)
    FROM match_events
    WHERE match_events.match_id = matches.id
      AND match_events.event_type = 'goal'
);
