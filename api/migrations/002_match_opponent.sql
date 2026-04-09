-- Migration 002: Simplify match model for single-team MVP
-- Store opponent as a plain text name instead of a foreign-key Team entity.

ALTER TABLE matches
  ADD COLUMN IF NOT EXISTS opponent VARCHAR(255);

-- Backfill any existing rows
UPDATE matches SET opponent = 'Unknown' WHERE opponent IS NULL;

-- Make it required
ALTER TABLE matches ALTER COLUMN opponent SET NOT NULL;
