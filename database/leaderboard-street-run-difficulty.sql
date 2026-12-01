-- JT-2026/12/01 - give normal and hard street run their own solo and co-op rankings
BEGIN;

ALTER TABLE leaderboard_runs DROP CONSTRAINT IF EXISTS leaderboard_runs_mode_check;
ALTER TABLE leaderboard_runs ADD CONSTRAINT leaderboard_runs_mode_check CHECK (mode IN (
  'arena', 'survival', 'street-run', 'street-run-coop',
  'street-run-normal', 'street-run-hard', 'street-run-coop-normal', 'street-run-coop-hard'
));

ALTER TABLE leaderboard_bests DROP CONSTRAINT IF EXISTS leaderboard_bests_mode_check;
ALTER TABLE leaderboard_bests ADD CONSTRAINT leaderboard_bests_mode_check CHECK (mode IN (
  'arena', 'survival', 'street-run', 'street-run-coop',
  'street-run-normal', 'street-run-hard', 'street-run-coop-normal', 'street-run-coop-hard'
));

COMMIT;
