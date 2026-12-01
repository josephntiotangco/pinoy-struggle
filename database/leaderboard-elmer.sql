-- JT-2026/12/01 - allow elmer on existing solo and co-op leaderboards
BEGIN;

ALTER TABLE leaderboard_runs
  DROP CONSTRAINT IF EXISTS leaderboard_runs_fighter_check,
  DROP CONSTRAINT IF EXISTS leaderboard_runs_partner_fighter_check,
  ADD CONSTRAINT leaderboard_runs_fighter_check CHECK (fighter IN ('juan', 'ana', 'jose', 'maria', 'elmer')),
  ADD CONSTRAINT leaderboard_runs_partner_fighter_check CHECK (partner_fighter IN ('juan', 'ana', 'jose', 'maria', 'elmer'));

ALTER TABLE leaderboard_bests
  DROP CONSTRAINT IF EXISTS leaderboard_bests_fighter_check,
  DROP CONSTRAINT IF EXISTS leaderboard_bests_partner_fighter_check,
  ADD CONSTRAINT leaderboard_bests_fighter_check CHECK (fighter IN ('juan', 'ana', 'jose', 'maria', 'elmer')),
  ADD CONSTRAINT leaderboard_bests_partner_fighter_check CHECK (partner_fighter IN ('juan', 'ana', 'jose', 'maria', 'elmer'));

COMMIT;
