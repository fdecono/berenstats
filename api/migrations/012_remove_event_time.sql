-- Migration 012: Remove event_time column
-- Events will no longer track the minute when they occurred

ALTER TABLE match_events DROP COLUMN IF EXISTS event_time;
