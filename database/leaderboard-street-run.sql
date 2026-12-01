-- JT-2026/11/28 - add points and co-op fighters for street run rankings
BEGIN;

ALTER TABLE leaderboard_runs
  ADD COLUMN IF NOT EXISTS points integer CHECK (points > 0),
  -- ADD COLUMN IF NOT EXISTS partner_fighter text CHECK (partner_fighter IN ('juan', 'ana', 'jose', 'maria')),
  -- JT-2026/12/01 - support elmer as the co-op partner on new runs
  ADD COLUMN IF NOT EXISTS partner_fighter text CHECK (partner_fighter IN ('juan', 'ana', 'jose', 'maria', 'elmer')),
  DROP CONSTRAINT IF EXISTS leaderboard_runs_mode_check;

ALTER TABLE leaderboard_runs
  ADD CONSTRAINT leaderboard_runs_mode_check CHECK (mode IN ('arena', 'survival', 'street-run', 'street-run-coop'));

ALTER TABLE leaderboard_bests
  ADD COLUMN IF NOT EXISTS points integer CHECK (points > 0),
  -- ADD COLUMN IF NOT EXISTS partner_fighter text CHECK (partner_fighter IN ('juan', 'ana', 'jose', 'maria')),
  -- JT-2026/12/01 - allow elmer as the co-op partner on new personal bests
  ADD COLUMN IF NOT EXISTS partner_fighter text CHECK (partner_fighter IN ('juan', 'ana', 'jose', 'maria', 'elmer')),
  DROP CONSTRAINT IF EXISTS leaderboard_bests_mode_check;

ALTER TABLE leaderboard_bests
  ADD CONSTRAINT leaderboard_bests_mode_check CHECK (mode IN ('arena', 'survival', 'street-run', 'street-run-coop'));

CREATE INDEX IF NOT EXISTS leaderboard_bests_points_rank
  ON leaderboard_bests (mode, points DESC, active_ms, achieved_at, player_key)
  WHERE points IS NOT NULL;

COMMIT;
