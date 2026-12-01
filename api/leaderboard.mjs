import { createHash, randomBytes, randomUUID } from "node:crypto";
//JT-2026/11/30 - validate campaign scores against the same chapter data as the game
import STREET_RUN from "../street-run-stage.js";

//JT-2026/11/26 - serve the web player profile, run checkpoints, and public rankings
const COOKIE = "pinoy_struggle_player";
// const MODES = new Set(["arena", "survival"]);
//JT-2026/11/28 - give street run solo and co-op separate rankings
// const STREET_MODES = new Set(["street-run", "street-run-coop"]);
// const MODES = new Set(["arena", "survival", ...STREET_MODES]);
//JT-2026/12/01 - map each ranked street run mode to its difficulty rules
const STREET_MODES = new Map(Object.values(STREET_RUN.difficulties).flatMap(rules =>
  ["street-run", "street-run-coop"].map(mode => [mode + rules.suffix, rules]))
);
const MODES = new Set(["arena", "survival", ...STREET_MODES.keys()]);
// const FIGHTERS = new Set(["juan", "gloria"]);
//JT-2026/11/28 - accept all four fighters on ranked runs
// const FIGHTERS = new Set(["juan", "ana", "jose", "maria"]);
//JT-2026/12/01 - accept elmer as a ranked solo or co-op fighter
const FIGHTERS = new Set(["juan", "ana", "jose", "maria", "elmer"]);
const RUN_ID = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/u;

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const token = request.headers.get("cookie")?.match(/(?:^|;\s*)pinoy_struggle_player=([a-f0-9]{64})(?:;|$)/u)?.[1];
    const playerKey = token ? hashToken(token) : null;
    try {
      if (request.method === "GET") {
        const mode = url.searchParams.get("mode");
        if (mode === null) {
          const rows = playerKey ? await query("SELECT nickname FROM leaderboard_players WHERE player_key = $1", [playerKey]) : [];
          return json({ nickname: rows[0]?.nickname ?? null });
        }
        // if (!MODES.has(mode)) return json({ error: "Choose Arena or Survival." }, 400);
        //JT-2026/11/28 - route points-based rankings to the street run query
        if (!MODES.has(mode)) return json({ error: "Choose a ranked game mode." }, 400);
        if (STREET_MODES.has(mode)) return json(await streetRankings(mode, playerKey));
        return json(await rankings(mode, playerKey));
      }
      if (request.method !== "POST") return json({ error: "Method not allowed." }, 405, { Allow: "GET, POST" });
      if (request.headers.get("origin") !== url.origin) return json({ error: "Use the game website." }, 403);
      if (!request.headers.get("content-type")?.startsWith("application/json")) return json({ error: "Expected JSON." }, 415);
      const body = await request.json().catch(() => null);
      if (!body || typeof body !== "object") return json({ error: "Invalid request." }, 400);
      if (body.action === "profile") return await saveProfile(body.nickname, token, url.protocol === "https:");
      if (!playerKey) return json({ error: "Enter a nickname to save scores." }, 401);
      if (body.action === "start") return await startRun(body, playerKey);
      if (body.action === "clear") return await saveClear(body, playerKey);
      //JT-2026/11/28 - record points when a street run ends
      if (body.action === "score") return await saveStreetScore(body, playerKey);
      return json({ error: "Invalid request." }, 400);
    } catch {
      return json({ error: "The leaderboard is temporarily unavailable." }, 503);
    }
  },
};

//JT-2026/11/26 - send parameterized queries through neons serverless sql endpoint
async function query(sql, params) {
  const connectionString = process.env.DATABASE_URL;
  const database = new URL(connectionString);
  if (!["postgres:", "postgresql:"].includes(database.protocol) || !database.hostname.endsWith(".neon.tech")) {
    throw new Error("Expected a Neon connection string.");
  }
  const endpoint = "https://" + database.hostname.replace(/^[^.]+\./u, "api.") + "/sql";
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Neon-Connection-String": connectionString,
      "Neon-Raw-Text-Output": "false",
      "Neon-Array-Mode": "false",
    },
    body: JSON.stringify({ query: sql, params: params.map(value => value === null ? null : String(value)) }),
    redirect: "error",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("Neon query failed.");
  const { rows } = await response.json();
  return rows;
}

//JT-2026/11/26 - hide reusable session tokens from database records
function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

//JT-2026/11/26 - return fresh responses without caching private player data
function json(body, status = 200, headers = {}) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

//JT-2026/11/26 - keep the same player when a nickname changes
async function saveProfile(value, existingToken, secure) {
  const nickname = typeof value === "string" ? value.normalize("NFKC").trim() : "";
  if (!/^[\p{L}\p{M}\p{N} ._’'-]{2,20}$/u.test(nickname) || !/[\p{L}\p{N}]/u.test(nickname)) {
    return json({ error: "Use 2–20 characters with letters or numbers." }, 400);
  }
  const token = existingToken ?? randomBytes(32).toString("hex");
  await query(`
    INSERT INTO leaderboard_players (player_key, nickname)
    VALUES ($1, $2)
    ON CONFLICT (player_key) DO UPDATE SET nickname = EXCLUDED.nickname
  `, [hashToken(token), nickname]);
  const cookie = `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000${secure ? "; Secure" : ""}`;
  return json({ nickname }, 200, { "Set-Cookie": cookie });
}

//JT-2026/11/26 - issue a run id tied to the player and selected fighter
// async function startRun({ mode, fighter }, playerKey) {
//JT-2026/11/28 - accept existing clients and store ana's current fighter id
// async function startRun({ mode, fighter: requestedFighter }, playerKey) {
//JT-2026/11/28 - accept a second fighter on street run co-op attempts
async function startRun({ mode, fighter: requestedFighter, partner }, playerKey) {
  const fighter = requestedFighter === "gloria" ? "ana" : requestedFighter;
  if (!MODES.has(mode) || !FIGHTERS.has(fighter)) return json({ error: "Invalid mode or fighter." }, 400);
  if (STREET_MODES.has(mode)) return await startStreetRankRun(mode, fighter, partner ?? null, playerKey);
  const runId = randomUUID();
  const rows = await query(`
    WITH expired AS (
      DELETE FROM leaderboard_runs
      WHERE player_key = $2 AND created_at < now() - interval '24 hours'
    ), started AS (
      INSERT INTO leaderboard_runs (id, player_key, mode, fighter)
      SELECT $1::uuid, player_key, $3, $4 FROM leaderboard_players WHERE player_key = $2
      RETURNING player_key, mode
    )
    SELECT best.cleared, best.active_ms AS "activeMs"
    FROM started LEFT JOIN leaderboard_bests best USING (player_key, mode)
  `, [runId, playerKey, mode, fighter]);
  if (!rows.length) return json({ error: "Enter a nickname to save scores." }, 401);
  return json({ runId, personalBest: rows[0].cleared === null ? null : rows[0] }, 201);
}

//JT-2026/11/26 - save a sequential clear and update the best score atomically
async function saveClear({ runId, cleared, activeMs }, playerKey) {
  if (typeof runId !== "string" || !RUN_ID.test(runId) ||
      // !Number.isInteger(cleared) || cleared < 1 || cleared > 24 ||
      //JT-2026/12/01 - accept clear counts through the expanded survival campaign
      !Number.isInteger(cleared) || cleared < 1 || cleared > 36 ||
      !Number.isInteger(activeMs) || activeMs < 1 || activeMs > 86400000) {
    return json({ error: "Invalid score." }, 400);
  }
  const rows = await query(`
    WITH checkpoint AS (
      UPDATE leaderboard_runs
      SET cleared = $3, active_ms = $4
      WHERE id = $1::uuid AND player_key = $2
        AND created_at >= now() - interval '24 hours'
        -- JT-2026/11/28 - restrict checkpoint saves to the clear-based modes
        AND mode IN ('arena', 'survival')
        -- AND $3 <= CASE mode WHEN 'arena' THEN 20 ELSE 24 END
        -- JT-2026/12/01 - validate progress against the length of each mode
        AND $3 <= CASE mode WHEN 'arena' THEN 25 ELSE 36 END
        AND (
          (cleared = $3 - 1 AND active_ms < $4) OR
          (cleared = $3 AND active_ms = $4)
        )
      RETURNING player_key, mode, fighter, cleared, active_ms
    ), best AS (
      INSERT INTO leaderboard_bests (player_key, mode, fighter, cleared, active_ms)
      SELECT player_key, mode, fighter, cleared, active_ms FROM checkpoint
      ON CONFLICT (player_key, mode) DO UPDATE SET
        fighter = EXCLUDED.fighter, cleared = EXCLUDED.cleared,
        active_ms = EXCLUDED.active_ms, achieved_at = now()
      WHERE EXCLUDED.cleared > leaderboard_bests.cleared
        OR (EXCLUDED.cleared = leaderboard_bests.cleared AND EXCLUDED.active_ms < leaderboard_bests.active_ms)
      RETURNING cleared, active_ms
    )
    SELECT COALESCE(best.cleared, previous.cleared) AS cleared,
           COALESCE(best.active_ms, previous.active_ms) AS "activeMs",
           checkpoint.mode
    FROM checkpoint
    LEFT JOIN best ON true
    LEFT JOIN leaderboard_bests previous USING (player_key, mode)
  `, [runId, playerKey, cleared, activeMs]);
  if (!rows.length) return json({ error: "This checkpoint is out of order or the run has expired." }, 409);
  const [saved] = rows;
  // A concurrent run may have inserted the best after this statement's snapshot.
  if (saved.cleared === null) {
    const [best] = await query(`
      SELECT cleared, active_ms AS "activeMs"
      FROM leaderboard_bests WHERE player_key = $1 AND mode = $2
    `, [playerKey, saved.mode]);
    return json({ personalBest: best ?? null });
  }
  return json({ personalBest: { cleared: saved.cleared, activeMs: saved.activeMs } });
}

//JT-2026/11/26 - rank each mode by clears and active play time
async function rankings(mode, playerKey) {
  const rows = await query(`
    WITH ranked AS (
      SELECT p.nickname, b.fighter, b.cleared, b.active_ms AS "activeMs",
             COALESCE(b.player_key = $2, false) AS "isYou",
             row_number() OVER (ORDER BY b.cleared DESC, b.active_ms, b.achieved_at, b.player_key)::int AS rank
      FROM leaderboard_bests b JOIN leaderboard_players p USING (player_key)
      WHERE b.mode = $1
    )
    SELECT * FROM ranked WHERE rank <= 20 OR "isYou" ORDER BY rank
  `, [mode, playerKey]);
  return { entries: rows.filter(row => Number(row.rank) <= 20), personalBest: rows.find(row => row.isYou === true) ?? null };
}

//JT-2026/11/28 - bind a street run to the browser profile and selected fighters
async function startStreetRankRun(mode, fighter, partner, playerKey) {
  // const validPartner = mode === "street-run-coop" ? FIGHTERS.has(partner) : partner === null;
  //JT-2026/12/01 - enforce the partner requirement on every ranked co-op difficulty
  const validPartner = mode.startsWith("street-run-coop") ? FIGHTERS.has(partner) : partner === null;
  if (!validPartner) return json({ error: "Invalid Street Run fighter selection." }, 400);
  const runId = randomUUID();
  const rows = await query(`
    WITH expired AS (
      DELETE FROM leaderboard_runs
      WHERE player_key = $2 AND created_at < now() - interval '24 hours'
    ), started AS (
      INSERT INTO leaderboard_runs (id, player_key, mode, fighter, partner_fighter)
      SELECT $1::uuid, player_key, $3, $4, $5 FROM leaderboard_players WHERE player_key = $2
      RETURNING player_key, mode
    )
    SELECT best.points, best.active_ms AS "activeMs"
    FROM started LEFT JOIN leaderboard_bests best USING (player_key, mode)
  `, [runId, playerKey, mode, fighter, partner]);
  if (!rows.length) return json({ error: "Enter a nickname to save scores." }, 401);
  return json({ runId, personalBest: rows[0].points === null ? null : rows[0] }, 201);
}

//JT-2026/11/30 - save cumulative scores in chapter order without changing completed checkpoints
// async function saveStreetScore({ runId, events, activeMs }, playerKey) {
//JT-2026/12/01 - validate the submitted score against the difficulty selected at the start
async function saveStreetScore({ runId, events, activeMs, mode = null }, playerKey) {
  const values = STREET_RUN.points;
  if (typeof runId !== "string" || !RUN_ID.test(runId) ||
      !Number.isInteger(activeMs) || activeMs < 1 || activeMs > 86400000 ||
      !Array.isArray(events) || !events.length || events.length > Object.keys(values).length ||
      new Set(events).size !== events.length ||
      events.some(id => typeof id !== "string" || !Object.hasOwn(values, id))) {
    return json({ error: "Invalid score." }, 400);
  }
  if (mode !== null && !STREET_MODES.has(mode)) return json({ error: "Invalid Street Run difficulty." }, 400);
  const rules = STREET_MODES.get(mode) ?? STREET_RUN.difficulties.easy;
  let points = 0;
  let cleared = 0;
  let chapterIndex = 0;
  let previousPoints = null;
  for (const [index, stage] of STREET_RUN.stages.entries()) {
    const chapterPoints = events.reduce((total, id) => total + (stage.points[id] ?? 0), 0);
    if (!chapterPoints) continue;
    if (cleared !== index) return json({ error: "Clear the earlier chapters before scoring here." }, 400);
    previousPoints = index ? points : null;
    chapterIndex = index;
    points += chapterPoints;
    // cleared += Number(events.includes(stage.boss.id));
    //JT-2026/12/01 - require all gate defenders before accepting a ranked boss clear
    const bossDefeated = events.includes(stage.boss.id);
    if (bossDefeated && STREET_RUN.gateDefenders(stage, rules).some(enemy => !events.includes(enemy.id))) {
      return json({ error: "Defeat the gate defenders before submitting a boss clear." }, 400);
    }
    cleared += Number(bossDefeated);
  }
  const rows = await query(`
    WITH finished AS (
      UPDATE leaderboard_runs
      SET points = $3, active_ms = $4, cleared = $5
      WHERE id = $1::uuid AND player_key = $2
        -- AND mode IN ('street-run', 'street-run-coop')
        -- JT-2026/12/01 - allow old clients to submit scores to the easy boards only
        AND (mode = $8::text OR ($8::text IS NULL AND mode IN ('street-run', 'street-run-coop')))
        AND created_at >= now() - interval '24 hours'
        AND (
          (points IS NULL AND $6::integer IS NULL)
          OR (points = $3 AND active_ms = $4 AND cleared = $5)
          OR (cleared = $7 AND points = $6 AND points < $3 AND active_ms < $4)
        )
      RETURNING player_key, mode, fighter, partner_fighter, cleared, points, active_ms
    ), best AS (
      INSERT INTO leaderboard_bests (player_key, mode, fighter, partner_fighter, cleared, points, active_ms)
      SELECT player_key, mode, fighter, partner_fighter, GREATEST(1, cleared), points, active_ms FROM finished
      ON CONFLICT (player_key, mode) DO UPDATE SET
        fighter = EXCLUDED.fighter, partner_fighter = EXCLUDED.partner_fighter, cleared = EXCLUDED.cleared, points = EXCLUDED.points,
        active_ms = EXCLUDED.active_ms, achieved_at = now()
      WHERE EXCLUDED.points > leaderboard_bests.points
        OR (EXCLUDED.points = leaderboard_bests.points AND EXCLUDED.active_ms < leaderboard_bests.active_ms)
      RETURNING points, active_ms
    )
    SELECT COALESCE(best.points, previous.points) AS points,
           COALESCE(best.active_ms, previous.active_ms) AS "activeMs",
           finished.mode
    FROM finished
    LEFT JOIN best ON true
    LEFT JOIN leaderboard_bests previous USING (player_key, mode)
  `, [
    // runId, playerKey, points, activeMs, cleared, previousPoints, chapterIndex,
    //JT-2026/12/01 - bind the optional difficulty mode to the same score update
    runId, playerKey, points, activeMs, cleared, previousPoints, chapterIndex, mode,
  ]);
  if (!rows.length) return json({ error: "This score is out of order or the run has expired." }, 409);
  const [saved] = rows;
  if (saved.points === null) {
    const [best] = await query(`
      SELECT points, active_ms AS "activeMs"
      FROM leaderboard_bests WHERE player_key = $1 AND mode = $2
    `, [playerKey, saved.mode]);
    return json({ personalBest: best ?? null });
  }
  return json({ personalBest: { points: saved.points, activeMs: saved.activeMs } });
}

//JT-2026/11/28 - rank street run points and break ties by active play time
async function streetRankings(mode, playerKey) {
  const rows = await query(`
    WITH ranked AS (
      SELECT p.nickname, b.fighter, b.partner_fighter AS partner, b.points, b.active_ms AS "activeMs",
             COALESCE(b.player_key = $2, false) AS "isYou",
             row_number() OVER (ORDER BY b.points DESC, b.active_ms, b.achieved_at, b.player_key)::int AS rank
      FROM leaderboard_bests b JOIN leaderboard_players p USING (player_key)
      WHERE b.mode = $1 AND b.points IS NOT NULL
    )
    SELECT * FROM ranked WHERE rank <= 20 OR "isYou" ORDER BY rank
  `, [mode, playerKey]);
  return { entries: rows.filter(row => Number(row.rank) <= 20), personalBest: rows.find(row => row.isYou === true) ?? null };
}
