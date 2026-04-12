-- =============================================================================
-- dev-seed.sql — Berenjeneitor development seed
-- 10 players · 10 completed Apertura 2026 matches · events · MVP votes
-- Run automatically by dev.sh on --reset after migrations.
-- Safe to re-run: all inserts use ON CONFLICT DO NOTHING.
-- =============================================================================

-- ─────────────────────────────────────────────────────────────────────────────
-- Players (team_id = 1 = Berenjeneitor)
-- ─────────────────────────────────────────────────────────────────────────────
INSERT INTO players (team_id, first_name, last_name, jersey_number, is_active) VALUES
  (1, 'Ramiro',    'Decono',     1,  true),
  (1, 'Sebastián', 'López',      3,  true),
  (1, 'Federico',  'Decono',     5,  true),
  (1, 'Martín',    'García',     7,  true),
  (1, 'Diego',     'Houssay',    9,  true),
  (1, 'Lucas',     'Pérez',      10, true),
  (1, 'Gonzalo',   'Martínez',   14, true),
  (1, 'Matías',    'Rodríguez',  22, true),
  (1, 'Francisco', 'Somalo',     32, true),
  (1, 'Agustín',   'Humble',     77, true)
ON CONFLICT DO NOTHING;

-- Assign stable IDs via a temp view so events reference correctly
-- (assumes players table was empty before this seed — IDs will be 1–10 in insert order)
-- If the table already had rows, this seed is a no-op (ON CONFLICT DO NOTHING above).

-- ─────────────────────────────────────────────────────────────────────────────
-- Matches — all completed, Apertura 2026
-- home_score = Berenjeneitor goals (must match goal events below)
-- ─────────────────────────────────────────────────────────────────────────────
INSERT INTO matches (home_team_id, away_team_id, opponent, match_date, season, status, home_score, away_score) VALUES
  (1, 1, 'Los Pumas',        '2026-01-10 16:00:00', 'Apertura 2026', 'completed', 3, 1),
  (1, 1, 'El Tigre',         '2026-01-17 17:00:00', 'Apertura 2026', 'completed', 2, 2),
  (1, 1, 'Los Lobos',        '2026-01-24 15:00:00', 'Apertura 2026', 'completed', 4, 0),
  (1, 1, 'Atlético Central', '2026-01-31 18:00:00', 'Apertura 2026', 'completed', 1, 2),
  (1, 1, 'Los Leones',       '2026-02-07 16:00:00', 'Apertura 2026', 'completed', 2, 0),
  (1, 1, 'FC Estrella',      '2026-02-14 17:00:00', 'Apertura 2026', 'completed', 1, 1),
  (1, 1, 'Los Osos',         '2026-02-21 15:00:00', 'Apertura 2026', 'completed', 3, 2),
  (1, 1, 'Deportivo Norte',  '2026-02-28 18:00:00', 'Apertura 2026', 'completed', 2, 1),
  (1, 1, 'Real Sur',         '2026-03-07 16:00:00', 'Apertura 2026', 'completed', 0, 2),
  (1, 1, 'Club Rojo',        '2026-03-14 17:00:00', 'Apertura 2026', 'completed', 3, 0)
ON CONFLICT DO NOTHING;

-- ─────────────────────────────────────────────────────────────────────────────
-- Match Events
-- Player IDs (by jersey): Ramiro=1 #1 · Sebastián=2 #3 · Federico=3 #5
--                          Martín=4 #7 · Diego=5 #9 · Lucas=6 #10
--                          Gonzalo=7 #14 · Matías=8 #22 · Francisco=9 #32
--                          Agustín=10 #77
--
-- IDs below assume players were inserted into an empty table (SERIAL 1–10).
-- Use the sub-selects form to be safe across re-seeds:
-- ─────────────────────────────────────────────────────────────────────────────
DO $$
DECLARE
  -- player ids
  p_ramiro    INT := (SELECT id FROM players WHERE first_name='Ramiro'    AND last_name='Decono'    LIMIT 1);
  p_sebastian INT := (SELECT id FROM players WHERE first_name='Sebastián' AND last_name='López'     LIMIT 1);
  p_federico  INT := (SELECT id FROM players WHERE first_name='Federico'  AND last_name='Decono'    LIMIT 1);
  p_martin    INT := (SELECT id FROM players WHERE first_name='Martín'    AND last_name='García'    LIMIT 1);
  p_diego     INT := (SELECT id FROM players WHERE first_name='Diego'     AND last_name='Houssay'   LIMIT 1);
  p_lucas     INT := (SELECT id FROM players WHERE first_name='Lucas'     AND last_name='Pérez'     LIMIT 1);
  p_gonzalo   INT := (SELECT id FROM players WHERE first_name='Gonzalo'   AND last_name='Martínez'  LIMIT 1);
  p_matias    INT := (SELECT id FROM players WHERE first_name='Matías'    AND last_name='Rodríguez' LIMIT 1);
  p_francisco INT := (SELECT id FROM players WHERE first_name='Francisco' AND last_name='Somalo'    LIMIT 1);
  p_agustin   INT := (SELECT id FROM players WHERE first_name='Agustín'   AND last_name='Humble'    LIMIT 1);

  -- match ids
  m1 INT := (SELECT id FROM matches WHERE opponent='Los Pumas'        AND season='Apertura 2026' LIMIT 1);
  m2 INT := (SELECT id FROM matches WHERE opponent='El Tigre'         AND season='Apertura 2026' LIMIT 1);
  m3 INT := (SELECT id FROM matches WHERE opponent='Los Lobos'        AND season='Apertura 2026' LIMIT 1);
  m4 INT := (SELECT id FROM matches WHERE opponent='Atlético Central' AND season='Apertura 2026' LIMIT 1);
  m5 INT := (SELECT id FROM matches WHERE opponent='Los Leones'       AND season='Apertura 2026' LIMIT 1);
  m6 INT := (SELECT id FROM matches WHERE opponent='FC Estrella'      AND season='Apertura 2026' LIMIT 1);
  m7 INT := (SELECT id FROM matches WHERE opponent='Los Osos'         AND season='Apertura 2026' LIMIT 1);
  m8 INT := (SELECT id FROM matches WHERE opponent='Deportivo Norte'  AND season='Apertura 2026' LIMIT 1);
  m9 INT := (SELECT id FROM matches WHERE opponent='Real Sur'         AND season='Apertura 2026' LIMIT 1);
  m10 INT := (SELECT id FROM matches WHERE opponent='Club Rojo'       AND season='Apertura 2026' LIMIT 1);

BEGIN

-- ── Match 1: vs. Los Pumas 3-1 ───────────────────────────────────────────────
INSERT INTO match_events (match_id, player_id, event_type, event_time) VALUES
  (m1, p_federico,  'goal',        12),
  (m1, p_diego,     'goal',        34),
  (m1, p_agustin,   'assist',      34),
  (m1, p_martin,    'goal',        67),
  (m1, p_sebastian, 'yellow_card', 55);

-- ── Match 2: vs. El Tigre 2-2 ────────────────────────────────────────────────
INSERT INTO match_events (match_id, player_id, event_type, event_time) VALUES
  (m2, p_diego,    'goal',   20),
  (m2, p_federico, 'assist', 20),
  (m2, p_agustin,  'goal',   78);

-- ── Match 3: vs. Los Lobos 4-0 ───────────────────────────────────────────────
INSERT INTO match_events (match_id, player_id, event_type, event_time) VALUES
  (m3, p_diego,    'goal',   10),
  (m3, p_federico, 'goal',   25),
  (m3, p_agustin,  'assist', 25),
  (m3, p_martin,   'goal',   45),
  (m3, p_gonzalo,  'assist', 45),
  (m3, p_lucas,    'goal',   72);

-- ── Match 4: vs. Atlético Central 1-2 ────────────────────────────────────────
INSERT INTO match_events (match_id, player_id, event_type, event_time) VALUES
  (m4, p_francisco, 'goal',        60),
  (m4, p_martin,    'assist',      60),
  (m4, p_ramiro,    'yellow_card', 85);

-- ── Match 5: vs. Los Leones 2-0 ──────────────────────────────────────────────
INSERT INTO match_events (match_id, player_id, event_type, event_time) VALUES
  (m5, p_diego,   'goal',   30),
  (m5, p_martin,  'assist', 30),
  (m5, p_agustin, 'goal',   55),
  (m5, p_lucas,   'assist', 55);

-- ── Match 6: vs. FC Estrella 1-1 ─────────────────────────────────────────────
INSERT INTO match_events (match_id, player_id, event_type, event_time) VALUES
  (m6, p_federico, 'goal',   40),
  (m6, p_gonzalo,  'assist', 40);

-- ── Match 7: vs. Los Osos 3-2 ────────────────────────────────────────────────
INSERT INTO match_events (match_id, player_id, event_type, event_time) VALUES
  (m7, p_diego,     'goal',        15),
  (m7, p_martin,    'goal',        50),
  (m7, p_agustin,   'assist',      50),
  (m7, p_federico,  'goal',        80),
  (m7, p_martin,    'assist',      80),
  (m7, p_sebastian, 'yellow_card', 70);

-- ── Match 8: vs. Deportivo Norte 2-1 ─────────────────────────────────────────
INSERT INTO match_events (match_id, player_id, event_type, event_time) VALUES
  (m8, p_lucas,     'goal',   22),
  (m8, p_sebastian, 'goal',   60),
  (m8, p_matias,    'assist', 60);

-- ── Match 9: vs. Real Sur 0-2 (loss, no goals) ───────────────────────────────
INSERT INTO match_events (match_id, player_id, event_type, event_time) VALUES
  (m9, p_francisco, 'yellow_card', 30),
  (m9, p_sebastian, 'red_card',    78);

-- ── Match 10: vs. Club Rojo 3-0 ──────────────────────────────────────────────
INSERT INTO match_events (match_id, player_id, event_type, event_time) VALUES
  (m10, p_federico, 'goal',   18),
  (m10, p_agustin,  'assist', 18),
  (m10, p_diego,    'goal',   35),
  (m10, p_martin,   'assist', 35),
  (m10, p_agustin,  'goal',   88);

END $$;

-- ─────────────────────────────────────────────────────────────────────────────
-- MVP Votes (voter_token = deterministic seed values)
-- ─────────────────────────────────────────────────────────────────────────────
DO $$
DECLARE
  p_federico  INT := (SELECT id FROM players WHERE first_name='Federico'  AND last_name='Decono'  LIMIT 1);
  p_diego     INT := (SELECT id FROM players WHERE first_name='Diego'     AND last_name='Houssay' LIMIT 1);
  p_francisco INT := (SELECT id FROM players WHERE first_name='Francisco' AND last_name='Somalo'  LIMIT 1);
  p_martin    INT := (SELECT id FROM players WHERE first_name='Martín'    AND last_name='García'  LIMIT 1);
  p_lucas     INT := (SELECT id FROM players WHERE first_name='Lucas'     AND last_name='Pérez'   LIMIT 1);
  p_agustin   INT := (SELECT id FROM players WHERE first_name='Agustín'   AND last_name='Humble'  LIMIT 1);
  p_sebastian INT := (SELECT id FROM players WHERE first_name='Sebastián' AND last_name='López'   LIMIT 1);

  m1  INT := (SELECT id FROM matches WHERE opponent='Los Pumas'        AND season='Apertura 2026' LIMIT 1);
  m2  INT := (SELECT id FROM matches WHERE opponent='El Tigre'         AND season='Apertura 2026' LIMIT 1);
  m3  INT := (SELECT id FROM matches WHERE opponent='Los Lobos'        AND season='Apertura 2026' LIMIT 1);
  m4  INT := (SELECT id FROM matches WHERE opponent='Atlético Central' AND season='Apertura 2026' LIMIT 1);
  m5  INT := (SELECT id FROM matches WHERE opponent='Los Leones'       AND season='Apertura 2026' LIMIT 1);
  m6  INT := (SELECT id FROM matches WHERE opponent='FC Estrella'      AND season='Apertura 2026' LIMIT 1);
  m7  INT := (SELECT id FROM matches WHERE opponent='Los Osos'         AND season='Apertura 2026' LIMIT 1);
  m8  INT := (SELECT id FROM matches WHERE opponent='Deportivo Norte'  AND season='Apertura 2026' LIMIT 1);
  m9  INT := (SELECT id FROM matches WHERE opponent='Real Sur'         AND season='Apertura 2026' LIMIT 1);
  m10 INT := (SELECT id FROM matches WHERE opponent='Club Rojo'        AND season='Apertura 2026' LIMIT 1);
BEGIN

INSERT INTO mvp_votes (match_id, player_id, voter_token) VALUES
  (m1,  p_diego,     'seed-m1-v1'),
  (m1,  p_diego,     'seed-m1-v2'),
  (m1,  p_federico,  'seed-m1-v3'),
  (m2,  p_diego,     'seed-m2-v1'),
  (m2,  p_agustin,   'seed-m2-v2'),
  (m3,  p_federico,  'seed-m3-v1'),
  (m3,  p_diego,     'seed-m3-v2'),
  (m3,  p_federico,  'seed-m3-v3'),
  (m4,  p_francisco, 'seed-m4-v1'),
  (m5,  p_diego,     'seed-m5-v1'),
  (m5,  p_martin,    'seed-m5-v2'),
  (m6,  p_federico,  'seed-m6-v1'),
  (m7,  p_federico,  'seed-m7-v1'),
  (m7,  p_diego,     'seed-m7-v2'),
  (m7,  p_martin,    'seed-m7-v3'),
  (m8,  p_lucas,     'seed-m8-v1'),
  (m8,  p_lucas,     'seed-m8-v2'),
  (m9,  p_sebastian, 'seed-m9-v1'),
  (m10, p_diego,     'seed-m10-v1'),
  (m10, p_agustin,   'seed-m10-v2'),
  (m10, p_federico,  'seed-m10-v3')
ON CONFLICT (match_id, voter_token) DO NOTHING;

END $$;

-- ─────────────────────────────────────────────────────────────────────────────
-- Refresh materialized view so stats are immediately visible
-- ─────────────────────────────────────────────────────────────────────────────
REFRESH MATERIALIZED VIEW player_season_stats;
