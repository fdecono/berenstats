-- Migration 004: Rename default team to Berenjeneitor
UPDATE teams SET name = 'Berenjeneitor' WHERE id = 1;
