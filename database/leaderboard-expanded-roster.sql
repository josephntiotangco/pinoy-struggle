-- JT-2026/12/01 - expand arena and survival clear limits while keeping existing leaderboard rows
BEGIN;

ALTER TABLE leaderboard_runs
  DROP CONSTRAINT IF EXISTS leaderboard_runs_cleared_check,
  ADD CONSTRAINT leaderboard_runs_cleared_check CHECK (cleared BETWEEN 0 AND 36);

ALTER TABLE leaderboard_bests
  DROP CONSTRAINT IF EXISTS leaderboard_bests_cleared_check,
  ADD CONSTRAINT leaderboard_bests_cleared_check CHECK (cleared BETWEEN 1 AND 36);

COMMIT;
