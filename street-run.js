"use strict";

//JT-2026/11/30 - share street physics and define the campaign enemies
const STREET_FLOOR = 426;
const STREET_BOSS_GATE = 830;
//JT-2026/12/01 - keep healing and fresh fighters within the same hp limit
const STREET_PLAYER_MAX_HEALTH = 100;
const STREET_HEAL_AMOUNT = 35;
const STREET_MONSTER_FRAME = { width: 504, height: 201, x: 156, y: 192 };
const STREET_FIGHTERS = {
  // juan: { art: "hero_0", frame: { width: 504, height: 234, x: 156, y: 225 }, shot: [2, 2] },
  // ana: { art: ANA_ATLASES.base, frame: ANA_FRAME, shot: [3, 2] },
  //JT-2026/12/02 - use the new grounded stances and throwing poses in street run
  juan: { art: WORK_FIGHTERS.juan.profile.id, frame: WORK_FIGHTER_FRAME, shot: [8, 4] },
  ana: { art: WORK_FIGHTERS.ana.profile.id, frame: WORK_FIGHTER_FRAME, shot: [3, 1] },
  jose: { art: JOSE_PROFILE.id, frame: JOSE_FRAME, shot: [2, 1] },
  maria: { art: MARIA_ATLASES.base, frame: MARIA_FRAME, shot: [3, 3] },
  //JT-2026/12/01 - make elmer selectable in street run with his parcel throw pose
  elmer: { art: ELMER_ATLASES.base, frame: ELMER_FRAME, shot: [3, 3] },
};
const STREET_ENEMIES = {
  snatcher: { art: "snatcher_0", health: 42, width: 46, height: 64, scale: .46, speed: 128, reach: 58, windup: .46, damage: 12, strike: 63 },
  rider: { art: "kamote_rider_0", health: 78, width: 76, height: 62, scale: .46, speed: 82, reach: 250, windup: .68, damage: 17, dash: { time: .44, speed: 570 } },
  lookout: { art: "snatcher_0", health: 38, width: 44, height: 64, scale: .46, speed: 44, reach: 340, windup: .63, damage: 10, throwSpeed: 255 },
  ebike: { art: "ebike_0", health: 56, width: 64, height: 61, scale: .48, speed: 135, reach: 166, windup: .52, damage: 12, dash: { time: .3, speed: 530 } },
  traffic: { art: "traffic_0", health: 98, width: 104, height: 78, scale: .58, speed: 65, reach: 106, windup: .76, damage: 15, strike: 113 },
  stress: { art: "stress_0", health: 51, width: 51, height: 67, scale: .5, speed: 178, reach: 57, windup: .43, damage: 11, strike: 70 },
  bills: { art: "billing_0", health: 104, width: 65, height: 81, scale: .57, speed: 74, reach: 99, windup: .77, damage: 16, strike: 109 },
  emotional: { art: "emotional_damage_0", health: 68, width: 58, height: 76, scale: .52, speed: 49, reach: 330, windup: .72, damage: 12, throwSpeed: 288 },
  lubak: { art: "lubak_sa_daan_0", health: 77, width: 68, height: 53, scale: .54, reach: 112, windup: .68, damage: 16, strike: 120 },
  petrolyo: { art: "gasoline_0", health: 117, width: 73, height: 86, scale: .57, speed: 82, reach: 103, windup: .66, damage: 19, strike: 118 },
  //JT-2026/12/01 - mix quick chasers, wide strikes, and balcony throws in padre faura
  matapobre: { art: "matapobre_0", health: 65, width: 57, height: 73, scale: .5, speed: 153, reach: 59, windup: .43, damage: 13, strike: 72 },
  lipunan: { art: "lipunan_0", health: 104, width: 70, height: 82, scale: .56, speed: 69, reach: 108, windup: .75, damage: 17, strike: 124 },
  politiko: { art: "congressman_0", health: 80, width: 62, height: 76, scale: .54, speed: 41, reach: 315, windup: .76, damage: 11, throwSpeed: 278 },
  //JT-2026/12/01 - add kahirapan as a close range threat at the palace
  kahirapan: { art: "kahirapan_0", health: 127, width: 75, height: 83, scale: .59, speed: 66, reach: 112, windup: .77, damage: 19, strike: 134 },
  boss: { art: "bossy_0", health: 520, width: 164, height: 198, scale: 1.22, moves: ["slam", "barrage"], coOpHealth: 180 },
  mayabang: { art: "mayabang_0", health: 690, width: 274, height: 111, scale: 1.52, moves: ["suv-dash", "debris"], coOpHealth: 235 },
  loans: { art: "loans_0", health: 820, width: 210, height: 207, scale: 1.43, moves: ["payment-due", "debt-volley"], coOpHealth: 270 },
  baha: { art: "baha_0", health: 950, width: 225, height: 182, scale: 1.5, moves: ["flood-surge", "downpour"], coOpHealth: 310 },
  inflation: { art: "inflation_0", health: 1060, width: 230, height: 198, scale: 1.55, moves: ["price-crush", "rising-prices"], coOpHealth: 350 },
  //JT-2026/12/01 - give the courthouse boss its own gavel and paperwork attacks
  injustice: { art: "injustice_0", health: 1180, width: 224, height: 210, scale: 1.57, moves: ["gavel-slam", "docket-drop"], coOpHealth: 380 },
  //JT-2026/12/01 - make the final politiko taller and give it palace attacks
  politikoBoss: { art: "congressman_0", health: 1320, width: 232, height: 222, scale: 1.65, moves: ["executive-order", "red-tape"], coOpHealth: 420 },
  //JT-2026/12/01 - let the maypajo boss chase fighters across the final arena
  adik: { art: "adik_0", health: 1500, width: 199, height: 216, scale: 1.65, moves: ["corner-ambush", "alley-volley"], coOpHealth: 500 },
  //JT-2026/12/01 - give the new batasan opponents distinct ranges and a two-pattern boss
  unruly: { art: "unruly_0", health: 64, width: 53, height: 74, scale: .51, speed: 156, reach: 65, windup: .48, damage: 13, strike: 78 },
  rushHour: { art: "rush_hour_0", health: 145, width: 138, height: 67, scale: .68, speed: 66, reach: 228, windup: .88, damage: 19, dash: { time: .42, speed: 545 } },
  calamity: { art: "climate_change_0", health: 155, width: 94, height: 88, scale: .66, speed: 76, reach: 118, windup: .84, damage: 20, strike: 138 },
  tax: { art: "ph_taxes_0", health: 118, width: 74, height: 83, scale: .54, speed: 48, reach: 278, windup: .87, damage: 14, throwSpeed: 282 },
  budgetDebt: { art: "ph_budget_0", health: 1640, width: 230, height: 210, scale: 1.60, moves: ["payment-due", "debt-volley"], coOpHealth: 550 },
};
const STREET_SHOTS = {
  throw: { name: "Throw", damage: 11, speed: 505, delay: .29, radius: 5, color: "#f8e2b7", cue: "throw" },
  wave: { name: "Energy Wave", damage: 23, speed: 720, delay: .22, radius: 12, color: "#8ff1ff", cue: "wave" },
  basooka: { name: "Basooka", damage: 38, speed: 560, delay: .38, radius: 15, color: "#ffbf73", cue: "blast" },
};
const STREET_KEYS = [
  { KeyA: "left", KeyD: "right", KeyW: "jump", KeyS: "drop", KeyF: "fire" },
  { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "jump", ArrowDown: "drop", KeyL: "fire" },
];
const STREET_CUES = {
  throw: ["freesound_community-throw_object-97796.mp3", .7, .23],
  wave: ["edr-pulse-laser-blast-135820.mp3", 0, .23],
  blast: ["soundreality-blaster-fx-343681.mp3", 0, .3],
  pickup: ["modestas123123-cash-register-kaching-sound-effect-125042.mp3", 0, .36],
  impact: ["rsf_studios-car-crash-swerving-and-crash-592672.mp3", .36, .42],
  thump: ["dragon-studio-boom-copyright-free-487662.mp3", 0, .27],
  //JT-2026/12/01 - use the gavel sound when justice delayed strikes
  gavel: ["hammer.mp3", 1.68, .35],
};

//JT-2026/11/28 - wire the chapter setup, hud, and local inputs
const streetElement = id => document.getElementById("street-" + id);
const streetCanvas = streetElement("canvas");
const streetContext = streetCanvas.getContext("2d");
const streetView = { width: streetCanvas.width, height: streetCanvas.height };
const streetSetup = streetElement("setup");
//JT-2026/12/01 - read the difficulty from the shared web or solo lobby
const streetDifficulty = streetElement("difficulty");
// const streetFighters = [streetElement("fighter-1"), streetElement("fighter-2")];
//JT-2026/12/01 - allow the offline game to provide only one fighter slot
const streetFighters = [streetElement("fighter-1"), streetElement("fighter-2")].filter(Boolean);
const streetCards = streetFighters.map((_, index) => ({
  name: streetElement("name-" + (index + 1)),
  health: streetElement("health-" + (index + 1)),
  weapon: streetElement("weapon-" + (index + 1)),
}));
const streetImages = new Map();
const streetClips = new Map();
const streetHeld = new Map();
const streetPressed = [new Set(), new Set()];
let streetRun = null;
let streetReady = false;
let streetSound = true;
let streetLastFrame = 0;

prepareStreetSetup();
window.addEventListener("keydown", streetKeyDown);
window.addEventListener("keyup", event => streetHeld.delete(event.code));
window.addEventListener("blur", clearStreetInput);
document.addEventListener("visibilitychange", () => {
  if (document.hidden && streetPlaying()) toggleStreetPause();
});
streetElement("pause").addEventListener("click", toggleStreetPause);
streetElement("continue").addEventListener("click", () => {
  if (streetRun.phase === "paused") toggleStreetPause();
  else if (streetRun.phase === "chapter-cleared") enterStreetChapter(streetRun.chapter + 1);
  else startStreetRun();
});
streetElement("setup-button").addEventListener("click", showStreetSetup);
streetElement("sound").addEventListener("click", toggleStreetSound);
requestAnimationFrame(streetFrame);

//JT-2026/11/28 - offer all four fighters and load the stage art before enabling play
function prepareStreetSetup() {
  //JT-2026/12/01 - show difficulty choices and default the lobby to normal
  if (streetDifficulty) {
    for (const [id, rules] of Object.entries(STREET_RUN_DIFFICULTIES)) {
      streetDifficulty.add(new Option(rules.label, id));
    }
    streetDifficulty.value = "normal";
    streetDifficulty.addEventListener("change", showStreetDifficulty);
    showStreetDifficulty();
  }
  streetFighters.forEach((select, index) => {
    for (const [id, name] of Object.entries(FIGHTER_NAMES)) select.add(new Option(name, id));
    select.addEventListener("change", () => showStreetPortrait(index));
  });
  streetFighters[0].value = selectedFighter();
  // streetFighters[1].value = streetFighters[0].value === "ana" ? "juan" : "ana";
  // streetFighters.forEach((_, index) => showStreetPortrait(index));
  // streetSetup.addEventListener("change", () => {
  //   streetElement("choice-2").hidden = streetSetup.elements.players.value !== "2";
  // });
  //JT-2026/12/01 - configure co-op only when the page provides a second slot
  if (streetFighters[1]) {
    streetFighters[1].value = streetFighters[0].value === "ana" ? "juan" : "ana";
    streetSetup.addEventListener("change", () => {
      streetElement("choice-2").hidden = streetSetup.elements.players.value !== "2";
    });
  }
  streetFighters.forEach((_, index) => showStreetPortrait(index));
  streetSetup.addEventListener("submit", event => {
    event.preventDefault();
    if (streetReady) startStreetRun();
  });
  for (const button of streetElement("touch").querySelectorAll("[data-action]")) {
    const player = Number(button.closest("[data-player]").dataset.player);
    button.addEventListener("pointerdown", event => {
      if (!streetPlaying()) return;
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      holdStreetInput("touch-" + event.pointerId, player, button.dataset.action);
    });
    for (const name of ["pointerup", "pointercancel", "lostpointercapture"]) {
      button.addEventListener(name, event => streetHeld.delete("touch-" + event.pointerId));
    }
  }
  const sprites = new Set([...Object.values(STREET_FIGHTERS), ...Object.values(STREET_ENEMIES)].map(spec => spec.art));
  const assets = [...STREET_RUN_STAGES.map(stage => stage.backdrop), ...[...sprites].map(id => id + ".png")];
  Promise.all(assets.map(async file => {
    const image = new Image();
    image.src = "assets/arcade/" + file;
    await image.decode();
    streetImages.set(file, image);
  })).then(() => {
    streetReady = true;
    streetElement("start").disabled = false;
    streetElement("status").textContent = "Choose your fighters to begin.";
    drawStreet();
  }).catch(() => {
    streetElement("status").textContent = "Street Run art could not load. Reload the page to try again.";
  });
}

//JT-2026/11/28 - match each player slot and the idle preview to its fighter
function showStreetPortrait(index) {
  const id = streetFighters[index].value;
  const portrait = streetElement("portrait-" + (index + 1));
  portrait.src = "assets/arcade/previews/" + STREET_FIGHTERS[id].art + ".png";
  if (streetReady && !streetRun && index === 0) drawStreet();
}

//JT-2026/11/30 - start a solo or co-op campaign with a single score
function startStreetRun() {
  // const count = Number(streetSetup.elements.players.value);
  //JT-2026/12/01 - default to solo when the app supplies no player count control
  const count = Number(streetSetup.elements.players?.value ?? 1);
  const players = streetFighters.slice(0, count).map((choice, index) => ({
    id: choice.value, index, name: FIGHTER_NAMES[choice.value],
  }));
  // streetRun = { players, scored: new Set(), points: 0, checkpointPoints: 0 };
  // const rankMode = count === 2 ? "street-run-coop" : "street-run";
  //JT-2026/12/01 - keep the chosen difficulty fixed for the whole ranked run
  const rules = STREET_RUN_DIFFICULTIES[streetDifficulty?.value ?? "easy"];
  streetRun = { players, rules, scored: new Set(), points: 0, checkpointPoints: 0 };
  const rankMode = (count === 2 ? "street-run-coop" : "street-run") + rules.suffix;
  globalThis.pinoyLeaderboard?.start(rankMode, players[0].id, players[1]?.id);
  // streetElement("rank-link").href = "./index.html#leaderboard-" + rankMode;
  //JT-2026/12/01 - set the leaderboard link when available on the web page
  const rankLink = streetElement("rank-link");
  if (rankLink) rankLink.href = "./index.html#leaderboard-" + rankMode;
  document.body.classList.add("street-running");
  streetSetup.hidden = true;
  streetElement("hud").hidden = false;
  // streetElement("player-2").hidden = count === 1;
  // streetElement("touch-2").hidden = count === 1;
  //JT-2026/12/01 - toggle co-op hud and touch controls on pages that include them
  if (streetFighters[1]) {
    streetElement("player-2").hidden = count === 1;
    streetElement("touch-2").hidden = count === 1;
  }
  enterStreetChapter(0);
}

//JT-2026/11/30 - apply the current chapters ledges and boss health
function makeStreetEnemy({ id, kind, x, platform }, count) {
  const spec = STREET_ENEMIES[kind];
  // const health = spec.health + (count === 2 ? spec.coOpHealth ?? 0 : 0);
  //JT-2026/12/01 - scale minions and bosses independently for the selected difficulty
  const baseHealth = spec.health + (count === 2 ? spec.coOpHealth ?? 0 : 0);
  const factor = spec.moves ? streetRun.rules.bossHealth : streetRun.rules.minionHealth;
  const health = Math.round(baseHealth * factor);
  const ledge = streetRun.stage.platforms[platform];
  return {
    id, kind, spec, ledge, x, startX: x, y: ledge?.y ?? STREET_FLOOR, direction: 1,
    health, maxHealth: health, attack: null, cooldown: .85, turn: 0, hurt: 0, walking: false,
  };
}

//JT-2026/11/28 - map shared keyboard controls and support arrow keys in solo play
function streetKeyDown(event) {
  if (!streetRun || event.altKey || event.metaKey || event.ctrlKey) return;
  if (event.code === "Escape" && (streetPlaying() || streetRun.phase === "paused")) {
    event.preventDefault();
    if (!event.repeat) toggleStreetPause();
    return;
  }
  if (!streetPlaying()) return;
  const first = STREET_KEYS[0][event.code];
  const second = STREET_KEYS[1][event.code];
  const index = !first && streetRun.players.length === 2 ? 1 : 0;
  const action = first ?? second ?? (streetRun.players.length === 1 && ["Space", "KeyJ"].includes(event.code) ? "fire" : null);
  if (!action) return;
  event.preventDefault();
  holdStreetInput(event.code, index, action);
}

//JT-2026/11/28 - track a new press once while move and fire inputs may be held
function holdStreetInput(source, index, action) {
  if (streetHeld.has(source)) return;
  streetHeld.set(source, { index, action });
  streetPressed[index].add(action);
}

//JT-2026/11/28 - query a player's keyboard or touch controls
function streetHeldAction(index, action) {
  for (const input of streetHeld.values()) {
    if (input.index === index && input.action === action) return true;
  }
  return false;
}

//JT-2026/11/28 - release both players' controls on pause or restart
function clearStreetInput() {
  streetHeld.clear();
  streetPressed.forEach(keys => keys.clear());
}

//JT-2026/11/28 - keep the roster selectable between runs
function showStreetSetup() {
  streetRun = null;
  document.body.classList.remove("street-running");
  clearStreetInput();
  for (const id of ["result", "hud", "boss", "touch"]) streetElement(id).hidden = true;
  streetSetup.hidden = false;
  showStreetChapter(0);
  streetElement("status").textContent = "Choose your fighters to begin.";
  drawStreet();
  streetElement("start").focus();
}

//JT-2026/11/28 - pause the chapter clock and resume at the same point
function toggleStreetPause() {
  if (streetRun.phase === "paused") {
    // streetRun.phase = streetRun.gate ? "boss" : "street";
    //JT-2026/12/01 - resume the same encounter after pausing at the gate
    streetRun.phase = streetRun.resumePhase;
    streetElement("result").hidden = true;
    streetElement("pause").textContent = "Pause";
    streetElement("pause").focus();
  } else if (streetPlaying()) {
    clearStreetInput();
    //JT-2026/12/01 - distinguish the gate defenders from the boss when pausing
    streetRun.resumePhase = streetRun.phase;
    streetRun.phase = "paused";
    streetElement("pause").textContent = "Resume";
    showStreetResult("Paused", "Resume to continue the chapter.", "Resume");
  }
}

//JT-2026/11/28 - advance the street or boss encounter only while playing
function streetPlaying() {
  // return streetRun?.phase === "street" || streetRun?.phase === "boss";
  //JT-2026/12/01 - advance the gate fight using the normal street controls
  return streetRun?.phase === "street" || streetRun?.phase === "checkpoint" || streetRun?.phase === "boss";
}

//JT-2026/11/28 - step gameplay independently from the sound effects
function streetFrame(now) {
  const dt = streetLastFrame ? Math.min(.034, (now - streetLastFrame) / 1000) : 0;
  streetLastFrame = now;
  if (streetPlaying()) {
    updateStreet(dt);
    drawStreet();
  }
  requestAnimationFrame(streetFrame);
}

//JT-2026/11/28 - advance fighters, stage encounters, projectiles, and objectives
function updateStreet(dt) {
  streetRun.age += dt;
  globalThis.pinoyLeaderboard?.tick(dt);
  for (const player of streetRun.players) {
    if (player.health > 0) moveStreetPlayer(player, dt);
  }
  streetPressed.forEach(keys => keys.clear());
  const living = streetRun.players.filter(player => player.health > 0);
  if (!streetRun.gate) updateStreetCamera(living);
  for (const enemy of streetRun.enemies) {
    if (enemy.health > 0 && (enemy.attack || inStreetView(enemy.x, 120))) updateStreetEnemy(enemy, living, dt);
  }
  collectStreetPickups(living, dt);
  moveStreetShots(dt);
  moveStreetHazards(living, dt);
  streetRun.awards = streetRun.awards.filter(award => {
    award.y -= 35 * dt;
    award.life -= dt;
    return award.life > 0;
  });
  streetRun.sparks = streetRun.sparks.filter(particle => {
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += 330 * dt;
    particle.life -= dt;
    return particle.life > 0;
  });
  refreshStreetHud();
  if (!living.some(player => player.health > 0)) finishStreetRun(false);
  // else if (streetRun.gate && !streetRun.enemies[0].health) finishStreetRun(true);
  //JT-2026/12/01 - defeat the gate defenders before advancing to the boss
  else if (streetRun.phase === "checkpoint" && streetRun.enemies.every(enemy => !enemy.health)) beginStreetBoss();
  else if (streetRun.phase === "boss" && !streetRun.enemies[0].health) finishStreetRun(true);
}

//JT-2026/11/30 - slow fighters in floodwater and keep elevated movement at full speed
function moveStreetPlayer(player, dt) {
  const { index } = player;
  const keys = streetPressed[index];
  const direction = Number(streetHeldAction(index, "right")) - Number(streetHeldAction(index, "left"));
  player.walk = direction !== 0;
  if (direction) player.direction = direction;
  const left = streetRun.gate ? 335 : Math.max(STREET_BOSS_GATE - 66, streetRun.camera + 15);
  const right = streetRun.gate ? streetView.width - 24 : Math.min(streetRun.stage.length - 24, streetRun.camera + streetView.width - 19);
  const wading = player.grounded && !player.platform && !keys.has("jump") &&
    streetRun.stage.puddles?.some(({ x, width }) => player.x >= x && player.x < x + width);
  const speed = wading ? 200 : 275;
  player.x = Math.max(left, Math.min(right, player.x + direction * speed * dt));
  player.invulnerable = Math.max(0, player.invulnerable - dt);
  player.firePose = Math.max(0, player.firePose - dt);
  player.fireWait = Math.max(0, player.fireWait - dt);
  player.powerTime = Math.max(0, player.powerTime - dt);
  if (!player.powerTime) player.weapon = "throw";

  if (player.platform && (player.x < player.platform.x || player.x > player.platform.x + player.platform.width)) {
    player.grounded = false;
    player.platform = null;
  }
  if (player.grounded && keys.has("drop") && player.platform) {
    player.dropThrough = player.platform;
    player.grounded = false;
    player.platform = null;
    player.velocity = 95;
  } else if (player.grounded && keys.has("jump")) {
    player.grounded = false;
    player.platform = null;
    player.velocity = -555;
  }
  if (!player.grounded) landStreetPlayer(player, dt);
  if (!player.fireWait && (keys.has("fire") || streetHeldAction(index, "fire"))) fireStreetShot(player);
}

//JT-2026/11/28 - land on the highest crossed platform or on the street
function landStreetPlayer(player, dt) {
  const previousY = player.y;
  player.velocity += 1370 * dt;
  player.y += player.velocity * dt;
  if (player.velocity < 0) return;
  let landing = null;
  for (const platform of streetRun.stage.platforms) {
    if (platform !== player.dropThrough && player.x >= platform.x && player.x <= platform.x + platform.width &&
        previousY <= platform.y && player.y >= platform.y && (!landing || platform.y < landing.y)) {
      landing = platform;
    }
  }
  if (player.dropThrough && player.y > player.dropThrough.y) player.dropThrough = null;
  if (landing || player.y >= STREET_FLOOR) {
    player.platform = landing;
    player.y = landing?.y ?? STREET_FLOOR;
    player.grounded = true;
    player.velocity = 0;
  }
}

//JT-2026/11/28 - pan west without leaving either live player offscreen
function updateStreetCamera(players) {
  const leader = Math.min(...players.map(player => player.x));
  const trailer = Math.max(...players.map(player => player.x));
  const next = Math.max(0, leader - streetView.width * .64, trailer - streetView.width + 36);
  streetRun.camera = Math.min(streetRun.camera, next);
  if (leader <= STREET_BOSS_GATE && trailer <= streetView.width - 24) {
    // streetRun.phase = "boss";
    // streetRun.gate = true;
    // streetRun.camera = 0;
    // streetRun.enemies = [makeStreetEnemy(streetRun.stage.boss, streetRun.players.length)];
    // streetRun.shots = [];
    // streetRun.hazards = [];
    // streetElement("boss").hidden = false;
    // streetElement("status").textContent = streetRun.stage.challenge;
    // playStreetCue("impact");
    //JT-2026/12/01 - bring any skipped gate defenders into the reachable arena
    streetRun.gate = true;
    streetRun.camera = 0;
    const remaining = streetGateDefenders(streetRun.stage, streetRun.rules).filter(enemy => !streetRun.scored.has(enemy.id));
    if (!remaining.length) {
      beginStreetBoss();
      return;
    }
    streetRun.phase = "checkpoint";
    streetRun.enemies = remaining.map((spawn, index) =>
      makeStreetEnemy({ ...spawn, x: 520 - index * 58 }, streetRun.players.length));
    streetRun.shots = [];
    streetRun.hazards = [];
  }
}

//JT-2026/11/28 - spawn unlimited ranged shots with the current player's damage boost
function fireStreetShot(player) {
  const shot = STREET_SHOTS[player.weapon];
  streetRun.shots.push({
    x: player.x + player.direction * 24, y: player.y - 40, speed: player.direction * shot.speed,
    damage: shot.damage + player.bonus, radius: shot.radius, color: shot.color, life: 1.3,
  });
  player.fireWait = shot.delay;
  player.firePose = .14;
  playStreetCue(shot.cue);
}

//JT-2026/11/30 - pick street and boss attacks and mark their lanes before impact
function updateStreetEnemy(enemy, players, dt) {
  enemy.hurt = Math.max(0, enemy.hurt - dt);
  enemy.walking = false;
  if (enemy.attack) {
    resolveStreetEnemyAttack(enemy, players, dt);
    return;
  }
  enemy.cooldown = Math.max(0, enemy.cooldown - dt);
  const target = players.reduce((nearest, player) =>
    Math.abs(player.x - enemy.x) < Math.abs(nearest.x - enemy.x) ? player : nearest);
  if (enemy.spec.moves) {
    if (!enemy.cooldown) {
      const kind = enemy.spec.moves[enemy.turn++ % enemy.spec.moves.length];
      const time = enemy.health <= enemy.maxHealth / 2 ? .68 : .9;
      if (kind === "suv-dash") {
        const end = enemy.x === enemy.startX ? 780 : enemy.startX;
        enemy.direction = Math.sign(end - enemy.x);
        enemy.attack = { kind, time: time + .14, end };
      } else if (kind === "debris") {
        enemy.direction = Math.sign(target.x - enemy.x) || enemy.direction;
        enemy.attack = { kind, time, rows: [STREET_FLOOR - 18, STREET_FLOOR - 112] };
      } else if (kind === "payment-due" || kind === "downpour") {
        const zones = [...new Set(players.map(player => Math.round(player.x / 12) * 12))];
        enemy.attack = kind === "downpour"
          ? { kind, time: time + .23, zones, radius: 54, top: 0 }
          : { kind, time: time + .24, zones, radius: 80, top: STREET_FLOOR - 52 };
      } else if (kind === "flood-surge") {
        enemy.attack = { kind, time: time + .18, top: STREET_FLOOR - 57 };
      } else if (kind === "price-crush") {
        const center = Math.round(target.x / 12) * 12;
        enemy.attack = { kind, time: time + .27, zones: [center], radius: 112, top: STREET_FLOOR - 108 };
      } else if (kind === "rising-prices") {
        enemy.attack = {
          kind, time, edge: enemy.x + enemy.spec.width / 2, speed: 405,
          tags: [{ y: STREET_FLOOR - 23, rise: 35 }, { y: STREET_FLOOR - 88, rise: 64 }, { y: STREET_FLOOR - 147, rise: 86 }],
        };
      } else if (kind === "gavel-slam") {
        //JT-2026/12/01 - mark the low lane from the gavel to the far edge
        enemy.attack = { kind, time: time + .24, edge: enemy.x + enemy.spec.width / 2, top: STREET_FLOOR - 54 };
      } else if (kind === "docket-drop") {
        //JT-2026/12/01 - mark the columns where falling case files will land
        const zones = [...new Set(players.map(player => Math.round(player.x / 16) * 16))];
        enemy.attack = { kind, time: time + .12, zones, radius: 41, top: 52 };
      } else if (kind === "executive-order") {
        //JT-2026/12/01 - warn which side of the palace gate is about to close
        const divider = 630;
        const towardExit = target.x >= divider;
        enemy.attack = {
          kind, time: time + .58,
          start: towardExit ? divider : 0,
          end: towardExit ? streetView.width : divider,
        };
      } else if (kind === "red-tape") {
        //JT-2026/12/01 - mark low and high tape lanes with a gap for the guard platforms
        enemy.attack = { kind, time, edge: enemy.x + enemy.spec.width / 2, rows: [STREET_FLOOR - 15, STREET_FLOOR - 156] };
      } else if (kind === "corner-ambush") {
        //JT-2026/12/01 - lock the landing spot so the fighter can move away before impact
        const landing = Math.max(218, Math.min(streetView.width - 110, Math.round(target.x / 12) * 12));
        enemy.direction = Math.sign(landing - enemy.x) || enemy.direction;
        enemy.attack = {
          kind, time: time + .13, origin: enemy.x, landing, flight: 0,
          radius: 87, top: STREET_FLOOR - 59,
        };
      } else if (kind === "alley-volley") {
        //JT-2026/12/01 - aim debris toward the nearest fighter after landing
        enemy.direction = Math.sign(target.x - enemy.x) || enemy.direction;
        enemy.attack = {
          kind, time, edge: enemy.x + enemy.direction * 72,
          projectiles: [
            { y: STREET_FLOOR - 16, speed: enemy.direction * 450, fall: 0 },
            { y: STREET_FLOOR - 155, speed: enemy.direction * 378, fall: -28 },
          ],
        };
      } else if (kind === "debt-volley") {
        const aimed = Math.max(230, Math.min(STREET_FLOOR - 68, target.y - 48));
        enemy.attack = { kind, time, rows: [STREET_FLOOR - 16, aimed] };
      } else {
        enemy.attack = { kind, time, y: target.y - 42 };
      }
    }
    return;
  }
  const distance = target.x - enemy.x;
  enemy.direction = Math.sign(distance) || enemy.direction;
  const inReach = enemy.ledge && enemy.spec.strike
    ? players.some(player => Math.abs(player.x - enemy.x) <= enemy.spec.reach && Math.abs(player.y - enemy.y) < 55)
    : Math.abs(distance) <= enemy.spec.reach;
  if (!enemy.cooldown && inReach) {
    enemy.attack = { kind: enemy.kind, time: enemy.spec.windup, dash: enemy.spec.dash?.time, x: target.x, y: target.y - 40 };
  } else if (enemy.spec.speed && Math.abs(distance) > 48) {
    enemy.walking = true;
    enemy.x += enemy.direction * enemy.spec.speed * dt;
    if (enemy.ledge) enemy.x = Math.max(enemy.ledge.x + 20, Math.min(enemy.ledge.x + enemy.ledge.width - 20, enemy.x));
  }
}

//JT-2026/11/30 - resolve market strikes and the price crush and rising prices attacks
function resolveStreetEnemyAttack(enemy, players, dt) {
  const attack = enemy.attack;
  attack.time -= dt;
  if (attack.time > 0) return;
  if (enemy.spec.dash) {
    attack.dash -= dt;
    enemy.x = Math.max(28, Math.min(streetRun.stage.length - 25, enemy.x + enemy.direction * enemy.spec.dash.speed * dt));
    for (const player of players) {
      if (player.y > STREET_FLOOR - 35 && Math.abs(player.x - enemy.x) < 52) hurtStreetPlayer(player, enemy.spec.damage);
    }
    if (attack.dash > 0) return;
  } else if (enemy.spec.strike) {
    for (const player of players) {
      if (player.y > enemy.y - 55 && player.y <= enemy.y + 24 && Math.abs(player.x - enemy.x) < enemy.spec.strike) {
        hurtStreetPlayer(player, enemy.spec.damage);
      }
    }
    if (enemy.kind === "lubak" || enemy.kind === "petrolyo") {
      streetSparks(enemy.x, enemy.y - 5, enemy.kind === "petrolyo" ? "#ff995e" : "#a89769", 10);
      playStreetCue("thump");
    }
  } else if (enemy.spec.throwSpeed) {
    const y = enemy.y - 40;
    const dx = attack.x - enemy.x;
    const dy = attack.y - y;
    const travel = Math.hypot(dx, dy) || 1;
    streetRun.hazards.push({
      x: enemy.x, y, speed: dx * enemy.spec.throwSpeed / travel, fall: dy * enemy.spec.throwSpeed / travel,
      width: 19, height: 12, damage: enemy.spec.damage, life: 1.9, kind: "paper",
    });
    playStreetCue("throw");
  } else if (attack.kind === "slam") {
    streetRun.hazards.push({ x: enemy.x + 92, y: STREET_FLOOR - 15, speed: 350, width: 74, height: 28, damage: 20, life: 2.2, kind: "slam" });
    streetSparks(enemy.x + 88, STREET_FLOOR - 8, "#ffb15d", 14);
    playStreetCue("impact");
  } else if (attack.kind === "suv-dash") {
    if (!attack.moving) playStreetCue("impact");
    attack.moving = true;
    const distance = Math.abs(attack.end - enemy.x);
    enemy.x += enemy.direction * Math.min(distance, 760 * dt);
    for (const player of players) {
      if (player.y > STREET_FLOOR - 57 && Math.abs(player.x - enemy.x) < enemy.spec.width / 2 + 10) {
        hurtStreetPlayer(player, 24);
      }
    }
    if (distance > 760 * dt) return;
    enemy.x = attack.end;
  } else if (attack.kind === "debris") {
    for (const y of attack.rows) {
      streetRun.hazards.push({
        x: enemy.x + enemy.direction * 117, y, speed: enemy.direction * 400,
        width: 37, height: 13, damage: 18, life: 2.25, kind: "debris",
      });
    }
    playStreetCue("impact");
  } else if (attack.kind === "payment-due" || attack.kind === "price-crush") {
    const damage = attack.kind === "price-crush" ? 29 : 25;
    for (const x of attack.zones) {
      streetSparks(x, STREET_FLOOR - 8, "#f1a96a", 20);
      for (const player of players) {
        if (player.y > attack.top && Math.abs(player.x - x) < attack.radius) hurtStreetPlayer(player, damage);
      }
    }
    playStreetCue("thump");
  } else if (attack.kind === "rising-prices") {
    for (const { y, rise } of attack.tags) {
      streetRun.hazards.push({
        x: attack.edge, y, speed: attack.speed, fall: -rise,
        width: 34, height: 23, damage: 20, life: 2, kind: "price-tag",
      });
    }
    playStreetCue("pickup");
  } else if (attack.kind === "gavel-slam") {
    //JT-2026/12/01 - send the gavel shockwave through the marked ground lane
    streetRun.hazards.push({
      x: attack.edge, y: (attack.top + STREET_FLOOR) / 2, speed: 475,
      width: 106, height: STREET_FLOOR - attack.top, damage: 30, life: 1.8, kind: "gavel-wave",
    });
    streetSparks(attack.edge, STREET_FLOOR - 8, "#ecb875", 22);
    playStreetCue("gavel");
  } else if (attack.kind === "docket-drop") {
    //JT-2026/12/01 - let the falling stacks hit fighters until they reach the floor
    const fall = 405;
    for (const x of attack.zones) {
      streetRun.hazards.push({
        x, y: attack.top, speed: 0, fall, width: attack.radius * 2 - 28, height: 32,
        damage: 24, life: (STREET_FLOOR - attack.top) / fall, kind: "case-file",
      });
    }
    playStreetCue("throw");
  } else if (attack.kind === "executive-order") {
    //JT-2026/12/01 - hit fighters on the marked side when the order lands
    for (const player of players) {
      if (player.x >= attack.start && player.x < attack.end) hurtStreetPlayer(player, 31);
    }
    for (let x = attack.start + 40; x < attack.end; x += 80) {
      streetSparks(x, STREET_FLOOR - 9, "#ec7463", 8);
    }
    playStreetCue("thump");
  } else if (attack.kind === "red-tape") {
    //JT-2026/12/01 - sweep the marked lanes with horizontal red tape
    for (const y of attack.rows) {
      streetRun.hazards.push({
        x: attack.edge, y, speed: 410, width: 98, height: 20,
        damage: 23, life: 1.7, kind: "red-tape",
      });
    }
    playStreetCue("throw");
  } else if (attack.kind === "corner-ambush") {
    //JT-2026/12/01 - move adik through the jump and test the marked ground area at landing
    attack.flight = Math.min(1, attack.flight + dt / .52);
    enemy.x = attack.origin + (attack.landing - attack.origin) * attack.flight;
    enemy.y = STREET_FLOOR - Math.sin(attack.flight * Math.PI) * 94;
    if (attack.flight < 1) return;
    enemy.y = STREET_FLOOR;
    for (const player of players) {
      if (Math.abs(player.x - attack.landing) < attack.radius && player.y > attack.top) hurtStreetPlayer(player, 34);
    }
    streetSparks(attack.landing, STREET_FLOOR - 10, "#eea774", 25);
    playStreetCue("thump");
  } else if (attack.kind === "alley-volley") {
    //JT-2026/12/01 - throw debris along the marked paths in either direction
    for (const projectile of attack.projectiles) {
      streetRun.hazards.push({
        ...projectile, x: attack.edge, width: 59, height: 22,
        damage: 26, life: 2.3, kind: "debris",
      });
    }
    playStreetCue("throw");
  } else if (attack.kind === "flood-surge") {
    streetRun.hazards.push({
      x: enemy.x + enemy.spec.width / 2, y: (attack.top + STREET_FLOOR) / 2, speed: 450,
      width: 107, height: STREET_FLOOR - attack.top, damage: 26, life: 2.15, kind: "surge",
    });
    playStreetCue("thump");
  } else if (attack.kind === "downpour") {
    for (const x of attack.zones) {
      streetRun.hazards.push({
        x, y: STREET_FLOOR / 2, speed: 0, width: attack.radius * 2 - 28,
        height: STREET_FLOOR, damage: 22, life: .2, kind: "downpour",
      });
      streetSparks(x, STREET_FLOOR - 6, "#8fe6f6", 15);
    }
    playStreetCue("thump");
  } else if (attack.kind === "debt-volley") {
    for (const y of attack.rows) {
      streetRun.hazards.push({
        x: enemy.x + enemy.spec.width / 2, y, speed: 385,
        width: 40, height: 16, damage: 18, life: 2.4, kind: "notice",
      });
    }
    playStreetCue("pickup");
  } else if (attack.kind === "barrage") {
    for (const offset of [-35, 0, 35]) {
      const y = Math.max(225, Math.min(STREET_FLOOR - 12, attack.y + offset));
      streetRun.hazards.push({ x: enemy.x + 78, y, speed: 375, width: 31, height: 12, damage: 15, life: 2.2, kind: "paper" });
    }
    playStreetCue("throw");
  }
  enemy.attack = null;
  // enemy.cooldown = enemy.spec.moves && enemy.health <= enemy.maxHealth / 2 ? .82 : enemy.ledge ? 1.8 : 1.23;
  //JT-2026/12/01 - shorten recovery on hard while keeping attack warnings readable
  const recovery = enemy.spec.moves && enemy.health <= enemy.maxHealth / 2 ? .82 : enemy.ledge ? 1.8 : 1.23;
  enemy.cooldown = recovery * streetRun.rules.recovery;
}

//JT-2026/11/28 - award points when each timed weapon or damage boost is first collected
function collectStreetPickups(players, dt) {
  for (const pickup of streetRun.pickups) {
    if (pickup.wait > 0) {
      pickup.wait = Math.max(0, pickup.wait - dt);
      continue;
    }
    if (pickup.wait < 0) continue;
    // const player = players.find(fighter => fighter.health && Math.abs(fighter.x - pickup.x) < 29 &&
    //   pickup.y <= fighter.y && pickup.y >= fighter.y - 72 &&
    //   (!streetRun.scored.has(pickup.id) || fighter.weapon !== pickup.kind || !fighter.powerTime));
    //JT-2026/12/01 - leave heal pickups available for injured living fighters
    const player = players.find(fighter => fighter.health && Math.abs(fighter.x - pickup.x) < 29 &&
      pickup.y <= fighter.y && pickup.y >= fighter.y - 72 &&
      (pickup.kind === "heal"
        ? fighter.health < STREET_PLAYER_MAX_HEALTH
        : !streetRun.scored.has(pickup.id) || fighter.weapon !== pickup.kind || !fighter.powerTime));
    if (!player) continue;
    // if (pickup.kind === "damage") {
    //JT-2026/12/01 - restore up to 35 hp once and show the amount recovered
    if (pickup.kind === "heal") {
      const restored = Math.min(STREET_HEAL_AMOUNT, STREET_PLAYER_MAX_HEALTH - player.health);
      player.health += restored;
      pickup.wait = -1;
      streetRun.awards.push({ x: pickup.x, y: pickup.y - 19, label: "+" + restored + " HP", life: .75 });
    } else if (pickup.kind === "damage") {
      player.bonus += 9;
      pickup.wait = -1;
    } else {
      player.weapon = pickup.kind;
      player.powerTime = 60;
      pickup.wait = 23;
    }
    // awardStreetPoints(pickup.id, pickup.x, pickup.y - 19);
    //JT-2026/12/01 - keep healing out of the run score and ranked event list
    if (pickup.kind !== "heal") awardStreetPoints(pickup.id, pickup.x, pickup.y - 19);
    streetSparks(pickup.x, pickup.y, "#b6f2ad", 9);
    playStreetCue("pickup");
  }
}

//JT-2026/11/28 - award knockout points when a shot defeats a living target
function moveStreetShots(dt) {
  streetRun.shots = streetRun.shots.filter(shot => {
    const previousX = shot.x;
    shot.x += shot.speed * dt;
    shot.life -= dt;
    if (shot.life <= 0 || !inStreetView(shot.x, 52)) return false;
    const target = streetRun.enemies.find(enemy => enemy.health > 0 &&
      Math.min(previousX, shot.x) < enemy.x + enemy.spec.width / 2 + shot.radius &&
      Math.max(previousX, shot.x) > enemy.x - enemy.spec.width / 2 - shot.radius &&
      shot.y - shot.radius < enemy.y && shot.y + shot.radius > enemy.y - enemy.spec.height);
    if (!target) return true;
    target.health = Math.max(0, target.health - shot.damage);
    target.hurt = .1;
    if (!target.health) awardStreetPoints(target.id, target.x, target.y - target.spec.height);
    streetSparks(shot.x, shot.y, shot.color, target.health ? 5 : 14);
    return false;
  });
}

//JT-2026/11/28 - move ground and angled projectiles through the dodge lanes
function moveStreetHazards(players, dt) {
  streetRun.hazards = streetRun.hazards.filter(hazard => {
    hazard.x += hazard.speed * dt;
    hazard.y += (hazard.fall ?? 0) * dt;
    hazard.life -= dt;
    if (hazard.life <= 0 || !inStreetView(hazard.x, 72)) return false;
    for (const player of players) {
      if (Math.abs(player.x - hazard.x) < 14 + hazard.width / 2 &&
        player.y > hazard.y - hazard.height / 2 && player.y - 62 < hazard.y + hazard.height / 2) {
        hurtStreetPlayer(player, hazard.damage);
      }
    }
    return true;
  });
}

//JT-2026/11/28 - grant a brief window to escape after taking damage
function hurtStreetPlayer(player, damage) {
  if (!player.health || player.invulnerable > 0) return;
  // player.health = Math.max(0, player.health - damage);
  //JT-2026/12/01 - scale incoming hits by the selected difficulty
  player.health = Math.max(0, player.health - Math.round(damage * streetRun.rules.damage));
  player.invulnerable = .78;
  streetSparks(player.x, player.y - 37, "#ff8657", 9);
}

//JT-2026/11/30 - record the cumulative score and offer the next chapter after a win
function finishStreetRun(won) {
  const next = won ? STREET_RUN_STAGES[streetRun.chapter + 1] : null;
  streetRun.phase = next ? "chapter-cleared" : won ? "won" : "lost";
  clearStreetInput();
  streetElement("pause").disabled = true;
  streetElement("touch").hidden = true;
  const chapter = "Chapter " + (streetRun.chapter + 1);
  const title = next ? chapter + " cleared" : won ? "Street Run cleared" : "Run ended";
  streetElement("status").textContent = title + ".";
  if (streetRun.points > streetRun.checkpointPoints) {
    globalThis.pinoyLeaderboard?.score(streetRun.scored);
    streetRun.checkpointPoints = streetRun.points;
  }
  streetElement("final-score").textContent = streetRun.points.toLocaleString("en") + " points";
  streetElement("rank").hidden = false;
  showStreetResult(
    title,
    next ? next.story : won ? "Congrats nagtagumpay ka bilang Pilipino! " + streetRun.stage.victory : streetRun.stage.defeat,
    next ? "Next chapter · " + next.location.split(",")[0] : won ? "Play again" : "Retry run"
  );
}

//JT-2026/11/28 - present a pause or result with a clear next action
function showStreetResult(title, copy, action) {
  streetElement("result-title").textContent = title;
  streetElement("result-copy").textContent = copy;
  streetElement("continue").textContent = action;
  streetElement("result").hidden = false;
  streetElement("continue").focus();
}

//JT-2026/11/28 - show health, power-up time, and the live run score
function refreshStreetHud() {
  streetElement("pause").disabled = !streetPlaying();
  const score = streetElement("score");
  const points = streetRun.points.toLocaleString("en");
  if (score.textContent !== points) score.textContent = points;
  for (const player of streetRun.players) {
    const card = streetCards[player.index];
    const name = "P" + (player.index + 1) + " " + player.name;
    const timer = player.powerTime ? " · " + Math.ceil(player.powerTime) + "s" : "";
    const bonus = player.bonus ? " · +" + player.bonus + " damage" : "";
    const weapon = player.health ? STREET_SHOTS[player.weapon].name + timer + bonus : "K.O.";
    if (card.name.textContent !== name) card.name.textContent = name;
    card.health.value = player.health;
    if (card.weapon.textContent !== weapon) card.weapon.textContent = weapon;
  }
  // if (streetRun.gate) {
  //JT-2026/12/01 - count gate defenders until the boss health bar is available
  if (streetRun.phase === "checkpoint") {
    const remaining = streetRun.enemies.filter(enemy => enemy.health > 0).length;
    const status = streetElement("status");
    const text = "Gate defenders remaining · " + remaining;
    if (status.textContent !== text) status.textContent = text;
  } else if (streetRun.phase === "boss") {
    const boss = streetRun.enemies[0];
    streetElement("boss-health").max = boss.maxHealth;
    streetElement("boss-health").value = boss.health;
  }
}

//JT-2026/11/28 - avoid playing an effect when sound is muted or unavailable
function playStreetCue(name) {
  if (!streetSound) return;
  try {
    const [file, offset, volume] = STREET_CUES[name];
    if (!streetClips.has(name)) {
      const clip = new Audio("assets/" + file);
      clip.volume = volume;
      streetClips.set(name, clip);
    }
    const clip = streetClips.get(name);
    clip.currentTime = offset;
    clip.play().catch(() => {});
  } catch { /* The action continues when sound is unavailable. */ }
}

//JT-2026/11/28 - let the player switch between sound and muted play
function toggleStreetSound() {
  streetSound = !streetSound;
  const button = streetElement("sound");
  button.setAttribute("aria-pressed", String(streetSound));
  button.textContent = streetSound ? "Sound on" : "Sound off";
  if (!streetSound) for (const clip of streetClips.values()) clip.pause();
}

//JT-2026/11/28 - keep collision and rendering within the stage margins
function inStreetView(x, margin = 0) {
  const camera = streetRun?.camera ?? STREET_RUN_STAGES[0].length - streetView.width;
  return x >= camera - margin && x <= camera + streetView.width + margin;
}

//JT-2026/11/28 - create short pixel bursts for hit and pickup feedback
function streetSparks(x, y, color, count) {
  for (let index = 0; index < count; index++) {
    streetRun.sparks.push({
      x, y, color, vx: (Math.random() - .5) * 310, vy: -Math.random() * 175, life: .2 + Math.random() * .2,
    });
  }
}

//JT-2026/11/30 - draw the current chapters backdrop and traversal route
function drawStreet() {
  const ctx = streetContext;
  const { width, height } = streetView;
  const stage = streetRun?.stage ?? STREET_RUN_STAGES[0];
  const camera = streetRun?.camera ?? stage.length - width;
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = "#554738";
  ctx.fillRect(0, 0, width, height);
  const backdrop = streetImages.get(stage.backdrop);
  if (backdrop && stage !== STREET_TONDO_STAGE) {
    const scale = Math.max(width / backdrop.naturalWidth, height / backdrop.naturalHeight) * 1.22;
    const backgroundWidth = backdrop.naturalWidth * scale;
    const backgroundHeight = backdrop.naturalHeight * scale;
    const pan = camera / (stage.length - width);
    ctx.drawImage(backdrop, -(backgroundWidth - width) * pan, height - backgroundHeight, backgroundWidth, backgroundHeight);
  } else if (backdrop) {
    const tile = Math.round(backdrop.naturalWidth * height / backdrop.naturalHeight);
    const shift = camera * .24;
    const first = Math.floor(shift / tile);
    for (let index = first; index <= first + Math.ceil(width / tile); index++) {
      ctx.save();
      ctx.translate(Math.round(index * tile - shift), 0);
      if (index % 2) { ctx.translate(tile, 0); ctx.scale(-1, 1); }
      ctx.drawImage(backdrop, 0, 0, tile, height);
      ctx.restore();
    }
  }
  const shade = ctx.createLinearGradient(0, 0, 0, height);
  shade.addColorStop(0, "#29213200");
  shade.addColorStop(.66, "#211a2e11");
  shade.addColorStop(1, "#1c152a9c");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, width, height);
  ctx.save();
  ctx.translate(-Math.round(camera), 0);
  drawStreetSurfaces(camera, stage);
  if (streetRun) {
    for (const pickup of streetRun.pickups) if (!pickup.wait && inStreetView(pickup.x, 30)) drawStreetPickup(pickup);
    for (const enemy of streetRun.enemies) if (enemy.health && inStreetView(enemy.x, 160)) drawStreetEnemy(enemy);
    for (const player of streetRun.players) drawStreetFighter(player);
    for (const shot of streetRun.shots) drawStreetShot(shot);
    for (const hazard of streetRun.hazards) drawStreetHazard(hazard);
    for (const spark of streetRun.sparks) {
      ctx.fillStyle = spark.color;
      ctx.fillRect(Math.round(spark.x), Math.round(spark.y), 4, 4);
    }
    ctx.font = "bold 15px monospace";
    ctx.textAlign = "center";
    for (const award of streetRun.awards) {
      ctx.fillStyle = "#251916";
      // ctx.fillRect(award.x - 23, award.y - 13, 46, 17);
      // ctx.fillStyle = "#ffe4a3";
      // ctx.fillText("+" + award.value, award.x, award.y);
      //JT-2026/12/01 - distinguish restored hp from points in the floating feedback
      const width = award.label ? 70 : 46;
      ctx.fillRect(award.x - width / 2, award.y - 13, width, 17);
      ctx.fillStyle = award.label ? "#b6f2ad" : "#ffe4a3";
      ctx.fillText(award.label ?? "+" + award.value, award.x, award.y);
    }
    ctx.textAlign = "start";
  } else {
    drawStreetSprite(STREET_FIGHTERS[streetFighters[0].value].art, STREET_FIGHTERS[streetFighters[0].value].frame,
      0, 0, stage.length - 134, STREET_FLOOR, .56, -1);
  }
  ctx.restore();
}

//JT-2026/11/30 - draw raised crossings, shallow floodwater, and route signs
function drawStreetSurfaces(camera, stage) {
  const ctx = streetContext;
  const { palette } = stage;
  ctx.fillStyle = "#28272a";
  ctx.fillRect(camera - 2, STREET_FLOOR, streetView.width + 4, streetView.height - STREET_FLOOR);
  ctx.fillStyle = palette.curb;
  ctx.fillRect(camera - 2, STREET_FLOOR, streetView.width + 4, 4);
  for (let x = Math.floor(camera / 140) * 140; x < camera + streetView.width; x += 140) {
    ctx.fillStyle = palette.stripe;
    ctx.fillRect(x, STREET_FLOOR + 23, 64, 3);
  }
  for (const { x, width } of stage.puddles ?? []) {
    if (x > camera + streetView.width || x + width < camera) continue;
    ctx.fillStyle = "#234d63";
    ctx.fillRect(x, STREET_FLOOR, width, 22);
    ctx.fillStyle = "#72acb7";
    ctx.fillRect(x, STREET_FLOOR, width, 3);
    for (let i = 0; i < 4; i++) {
      const drift = ((streetRun?.age ?? 0) * 23 + i * 57) % (width - 18);
      ctx.fillRect(x + drift, STREET_FLOOR + 7 + i % 2 * 9, 18, 2);
    }
  }
  for (const { x, y, width } of stage.platforms) {
    if (!inStreetView(x + width / 2, 148)) continue;
    ctx.fillStyle = palette.post;
    ctx.fillRect(x + 9, y + 9, 6, STREET_FLOOR - y - 9);
    ctx.fillRect(x + width - 15, y + 9, 6, STREET_FLOOR - y - 9);
    ctx.fillStyle = palette.deck;
    ctx.fillRect(x, y, width, 15);
    ctx.fillStyle = palette.edge;
    ctx.fillRect(x, y, width, 4);
    ctx.fillStyle = palette.seam;
    for (let board = x + 16; board < x + width - 8; board += 23) ctx.fillRect(board, y + 5, 2, 7);
  }
  if (inStreetView(752, 160)) {
    ctx.fillStyle = "#2e2925";
    ctx.fillRect(696, 200, 135, 26);
    ctx.fillStyle = "#ffe2a0";
    ctx.font = "bold 14px monospace";
    ctx.fillText("← " + stage.sign, 707, 218);
  }
}

//JT-2026/11/28 - use one loader and frame sampler for the shared pixel sprites
function drawStreetSprite(art, frame, row, column, x, y, size, direction) {
  const image = streetImages.get(art + ".png");
  if (!image) return;
  const ctx = streetContext;
  const { width, height } = frame;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(direction, 1);
  ctx.drawImage(image, column * width, row * height, width, height, -frame.x * size, -frame.y * size, width * size, height * size);
  ctx.restore();
}

//JT-2026/11/28 - animate and identify the two fighters independently
function drawStreetFighter(player) {
  const ctx = streetContext;
  const fighter = STREET_FIGHTERS[player.id];
  const movingColumn = Math.floor(streetRun.age * 10) % 4;
  const [row, column] = !player.health ? [5, 0] : player.firePose ? fighter.shot : player.walk ? [1, movingColumn] : [0, 0];
  ctx.save();
  if (player.invulnerable && Math.floor(streetRun.age * 16) % 2) ctx.globalAlpha = .48;
  drawStreetSprite(fighter.art, fighter.frame, row, column, player.x, player.y, .56, player.direction);
  ctx.restore();
  if (!player.health || streetRun.players.length === 1) return;
  ctx.textAlign = "center";
  ctx.font = "bold 12px monospace";
  ctx.fillStyle = "#222429";
  ctx.fillRect(player.x - 14, player.y - 99, 28, 15);
  ctx.fillStyle = player.index ? "#ffe0a2" : "#acf9ff";
  ctx.fillText("P" + (player.index + 1), player.x, player.y - 87);
  ctx.textAlign = "start";
}

//JT-2026/11/30 - telegraph price crush zones and the path of rising price tags
function drawStreetEnemy(enemy) {
  const ctx = streetContext;
  const attack = enemy.attack;
  const row = attack ? 2 : enemy.walking ? 1 : 0;
  const column = attack ? (attack.time > 0 ? 0 : 2) : Math.floor(streetRun.age * 6) % 4;
  ctx.save();
  if (enemy.hurt) ctx.filter = "brightness(1.5)";
  drawStreetSprite(enemy.spec.art, STREET_MONSTER_FRAME, row, column, enemy.x, enemy.y, enemy.spec.scale, enemy.direction);
  ctx.restore();
  // if (!attack || attack.time <= 0) return;
  //JT-2026/12/01 - keep the ambush warning visible until adik lands
  if (!attack || (attack.time <= 0 && attack.kind !== "corner-ambush")) return;
  ctx.fillStyle = "#ff884c88";
  if (attack.kind === "slam") {
    ctx.fillRect(enemy.x + 75, STREET_FLOOR - 8, streetView.width - enemy.x, 8);
  } else if (attack.kind === "barrage") {
    ctx.fillRect(enemy.x + 72, attack.y - 38, streetView.width - enemy.x, 3);
    ctx.fillRect(enemy.x + 72, attack.y + 36, streetView.width - enemy.x, 3);
  } else if (attack.kind === "suv-dash") {
    const halfWidth = enemy.spec.width / 2;
    ctx.fillRect(Math.min(enemy.x, attack.end) - halfWidth, STREET_FLOOR - 7,
      Math.abs(attack.end - enemy.x) + enemy.spec.width, 7);
  } else if (attack.kind === "debris") {
    const edge = enemy.x + enemy.direction * 117;
    const farSide = enemy.direction > 0 ? streetView.width : 0;
    for (const y of attack.rows) ctx.fillRect(Math.min(edge, farSide), y - 2, Math.abs(farSide - edge), 4);
  } else if (attack.kind === "payment-due" || attack.kind === "price-crush") {
    const label = attack.kind === "price-crush" ? "PRICE CRUSH" : "PAYMENT DUE";
    for (const x of attack.zones) {
      ctx.fillStyle = "#a3363b70";
      ctx.fillRect(x - attack.radius, attack.top, attack.radius * 2, STREET_FLOOR - attack.top);
      ctx.fillStyle = "#ffcb86";
      ctx.fillRect(x - attack.radius, STREET_FLOOR - 5, attack.radius * 2, 5);
      ctx.font = "bold 13px monospace";
      ctx.fillText(label, x - 44, STREET_FLOOR - 12);
    }
  } else if (attack.kind === "rising-prices") {
    const distance = streetView.width - attack.edge;
    ctx.strokeStyle = "#ffd783a8";
    ctx.lineWidth = 2;
    ctx.setLineDash([9, 7]);
    ctx.beginPath();
    for (const { y, rise } of attack.tags) {
      ctx.moveTo(attack.edge, y);
      ctx.lineTo(streetView.width, y - rise * distance / attack.speed);
    }
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (attack.kind === "gavel-slam") {
    //JT-2026/12/01 - show the jump clearance before the gavel hits
    ctx.fillStyle = "#e9a15b62";
    ctx.fillRect(attack.edge, attack.top, streetView.width - attack.edge, STREET_FLOOR - attack.top);
    ctx.fillStyle = "#f8ba7a";
    ctx.fillRect(attack.edge, STREET_FLOOR - 5, streetView.width - attack.edge, 5);
  } else if (attack.kind === "docket-drop") {
    //JT-2026/12/01 - show where each stack will drop before release
    for (const x of attack.zones) {
      ctx.fillStyle = "#f3e3b13d";
      ctx.fillRect(x - attack.radius, attack.top, attack.radius * 2, STREET_FLOOR - attack.top);
      ctx.fillStyle = "#ffe8af";
      ctx.fillRect(x - attack.radius, attack.top, attack.radius * 2, 4);
    }
  } else if (attack.kind === "executive-order") {
    //JT-2026/12/01 - distinguish the closed side from the safe part of the arena
    const width = attack.end - attack.start;
    ctx.fillStyle = "#a52a413f";
    ctx.fillRect(attack.start, 0, width, STREET_FLOOR);
    ctx.fillStyle = "#ff9b7c";
    ctx.fillRect(attack.start, STREET_FLOOR - 5, width, 5);
    ctx.font = "bold 16px monospace";
    ctx.fillText("EXECUTIVE ORDER", attack.start + (width - 144) / 2, 100);
  } else if (attack.kind === "red-tape") {
    //JT-2026/12/01 - warn the player at the same heights as the tape collision
    ctx.fillStyle = "#d3506899";
    for (const y of attack.rows) ctx.fillRect(attack.edge, y - 10, streetView.width - attack.edge, 20);
  } else if (attack.kind === "corner-ambush") {
    //JT-2026/12/01 - show the ground area threatened by the landing
    const left = attack.landing - attack.radius;
    ctx.fillStyle = "#e1845980";
    ctx.fillRect(left, attack.top, attack.radius * 2, STREET_FLOOR - attack.top);
    ctx.fillStyle = "#ffd38a";
    ctx.fillRect(left, STREET_FLOOR - 5, attack.radius * 2, 5);
  } else if (attack.kind === "alley-volley") {
    //JT-2026/12/01 - draw the debris trajectory from the current side of the arena
    ctx.strokeStyle = "#ffc97c99";
    ctx.lineWidth = 2;
    ctx.setLineDash([9, 7]);
    ctx.beginPath();
    for (const { y, speed, fall } of attack.projectiles) {
      const edge = speed > 0 ? streetView.width : 0;
      ctx.moveTo(attack.edge, y);
      ctx.lineTo(edge, y + (edge - attack.edge) / speed * fall);
    }
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (attack.kind === "debt-volley") {
    const edge = enemy.x + enemy.spec.width / 2;
    for (const y of attack.rows) ctx.fillRect(edge, y - 4, streetView.width - edge, 8);
  } else if (attack.kind === "flood-surge") {
    const edge = enemy.x + enemy.spec.width / 2;
    ctx.fillStyle = "#54dcf55c";
    ctx.fillRect(edge, attack.top, streetView.width - edge, STREET_FLOOR - attack.top);
    ctx.fillStyle = "#91ebf6";
    ctx.fillRect(edge, STREET_FLOOR - 5, streetView.width - edge, 5);
  } else if (attack.kind === "downpour") {
    for (const x of attack.zones) {
      ctx.fillStyle = "#58bddb42";
      ctx.fillRect(x - attack.radius, 0, attack.radius * 2, STREET_FLOOR);
      ctx.fillStyle = "#aceafa";
      ctx.fillRect(x - attack.radius, STREET_FLOOR - 5, attack.radius * 2, 5);
    }
  } else if (enemy.spec.throwSpeed) {
    ctx.strokeStyle = "#ffbb7388";
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.moveTo(enemy.x, enemy.y - 40);
    ctx.lineTo(attack.x, attack.y);
    ctx.stroke();
    ctx.setLineDash([]);
  } else {
    const dash = enemy.spec.dash;
    const length = dash ? dash.time * dash.speed : attack.kind === "snatcher" ? 100 : enemy.spec.strike * 2;
    const x = enemy.x - (dash ? enemy.direction < 0 ? length : 0 : length / 2);
    ctx.fillRect(x, enemy.y - 4, length, 4);
  }
}

//JT-2026/11/28 - show readily identifiable weapon and damage pickups in the lane
function drawStreetPickup(pickup) {
  const ctx = streetContext;
  //JT-2026/12/01 - give the heal pickup a red medkit icon
  const y = Math.round(pickup.y + Math.sin(streetRun.age * 5) * 3);
  if (pickup.kind === "heal") {
    ctx.fillStyle = "#9b343f";
    ctx.fillRect(pickup.x - 14, y - 11, 28, 22);
    ctx.strokeStyle = "#ffc6ba";
    ctx.lineWidth = 2;
    ctx.strokeRect(pickup.x - 14, y - 11, 28, 22);
    ctx.fillStyle = "#fff4dd";
    ctx.fillRect(pickup.x - 3, y - 7, 6, 14);
    ctx.fillRect(pickup.x - 7, y - 3, 14, 6);
    return;
  }
  const color = pickup.kind === "damage" ? "#ace88b" : STREET_SHOTS[pickup.kind].color;
  const label = { wave: "W", basooka: "B", damage: "+" }[pickup.kind];
  // const y = Math.round(pickup.y + Math.sin(streetRun.age * 5) * 3);
  ctx.fillStyle = "#241f25";
  ctx.fillRect(pickup.x - 13, y - 13, 26, 26);
  ctx.lineWidth = 2;
  ctx.strokeStyle = color;
  ctx.strokeRect(pickup.x - 13, y - 13, 26, 26);
  ctx.fillStyle = color;
  ctx.font = "bold 16px monospace";
  ctx.fillText(label, pickup.x - 5, y + 6);
}

//JT-2026/11/28 - render the thrown prop and larger timed shots with short trails
function drawStreetShot(shot) {
  const ctx = streetContext;
  const x = Math.round(shot.x);
  const y = Math.round(shot.y);
  const r = shot.radius;
  ctx.fillStyle = shot.color;
  ctx.globalAlpha = .35;
  ctx.fillRect(shot.speed > 0 ? x - r * 3 : x, y - r / 2, r * 3, r);
  ctx.globalAlpha = 1;
  ctx.fillRect(x - r, y - r * .64, r * 2, r * 1.28);
  ctx.fillStyle = "#fff2dc";
  ctx.fillRect(x - r / 2, y - r * .32, r, r * .64);
}

//JT-2026/11/30 - render water and projectile impacts at their collision height
function drawStreetHazard(hazard) {
  const ctx = streetContext;
  const x = hazard.x - hazard.width / 2;
  const y = hazard.y - hazard.height / 2;
  if (hazard.kind === "surge" || hazard.kind === "downpour") {
    ctx.fillStyle = hazard.kind === "surge" ? "#3189a6d1" : "#49abd199";
    ctx.fillRect(x, y, hazard.width, hazard.height);
    ctx.fillStyle = "#b8eff5";
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(x + 5 + i * (hazard.width - 14) / 5, y + 7 + i % 3 * 9, 6, hazard.kind === "surge" ? 3 : hazard.height - 29);
    }
    return;
  }
  if (hazard.kind === "price-tag") {
    ctx.fillStyle = "#ffcc78";
    ctx.fillRect(x + 5, y, hazard.width - 5, hazard.height);
    ctx.fillRect(x, y + 5, 5, hazard.height - 10);
    ctx.fillStyle = "#663d2c";
    ctx.font = "bold 14px monospace";
    ctx.fillText("₱↑", x + 10, y + 16);
    return;
  }
  //JT-2026/12/01 - distinguish court documents and the gavel wave from other hazards
  if (hazard.kind === "case-file" || hazard.kind === "gavel-wave") {
    const documents = hazard.kind === "case-file";
    ctx.fillStyle = documents ? "#f0dfba" : "#e39251b8";
    ctx.fillRect(x, y, hazard.width, hazard.height);
    ctx.fillStyle = documents ? "#8e6458" : "#ffd79b";
    for (let band = 0; band < 3; band++) ctx.fillRect(x + 5, y + 6 + band * 7, hazard.width - 10, 2);
    return;
  }
  //JT-2026/12/01 - draw fast red ribbons across each marked lane
  if (hazard.kind === "red-tape") {
    ctx.fillStyle = "#871f3d";
    ctx.fillRect(x, y, hazard.width, hazard.height);
    ctx.fillStyle = "#f3837d";
    for (let stripe = 6; stripe < hazard.width; stripe += 18) ctx.fillRect(x + stripe, y + 2, 8, hazard.height - 4);
    return;
  }
  ctx.fillStyle = hazard.kind === "slam" ? "#ff9358" : hazard.kind === "notice" ? "#eadebf" : "#ffc278";
  ctx.fillRect(Math.round(x), Math.round(y), hazard.width, hazard.height);
  ctx.fillStyle = hazard.kind === "notice" ? "#9a6652" : "#fff0b2";
  ctx.fillRect(Math.round(x + hazard.width / 4), Math.round(y + hazard.height / 4), hazard.width / 2, 4);
}

//JT-2026/11/28 - award the first occurrence of each enemy knockout or pickup
function awardStreetPoints(id, x, y) {
  if (streetRun.scored.has(id)) return;
  const value = streetRun.stage.points[id];
  streetRun.scored.add(id);
  streetRun.points += value;
  streetRun.awards.push({ x, y, value, life: .75 });
}

//JT-2026/11/30 - start the next route with the same fighters and accumulated score
function enterStreetChapter(chapter) {
  const stage = STREET_RUN_STAGES[chapter];
  const { players } = streetRun;
  streetRun.stage = stage;
  Object.assign(streetRun, {
    chapter, phase: "street", camera: stage.length - streetView.width, age: 0, gate: false,
    enemies: stage.enemies.map(spawn => makeStreetEnemy(spawn, players.length)),
    pickups: stage.pickups.map(({ id, kind, x, platform }) => ({
      id, kind, x, y: (stage.platforms[platform]?.y ?? STREET_FLOOR) - 18, wait: 0,
    })),
    shots: [], hazards: [], sparks: [], awards: [],
  });
  for (const player of players) {
    Object.assign(player, {
      x: stage.length - 134 + player.index * 49,
      // y: STREET_FLOOR, velocity: 0, direction: -1, health: 100, grounded: true,
      //JT-2026/12/01 - initialize fighters at the same maximum hp used by heal pickups
      y: STREET_FLOOR, velocity: 0, direction: -1, health: STREET_PLAYER_MAX_HEALTH, grounded: true,
      platform: null, dropThrough: null, walk: false, invulnerable: 0, fireWait: 0, firePose: 0,
      weapon: "throw", powerTime: 0, bonus: 0,
    });
  }
  clearStreetInput();
  showStreetChapter(chapter);
  for (const id of ["result", "rank", "boss"]) streetElement(id).hidden = true;
  streetElement("touch").hidden = false;
  streetElement("pause").textContent = "Pause";
  streetElement("status").textContent = stage.route;
  //JT-2026/12/01 - display the selected difficulty throughout the run
  const difficultyLabel = streetElement("difficulty-name");
  if (difficultyLabel) difficultyLabel.textContent = streetRun.rules.label;
  window.scrollTo(0, 0);
  refreshStreetHud();
  drawStreet();
}

//JT-2026/11/30 - keep the heading, story, and boss label in sync with the route
function showStreetChapter(chapter) {
  const stage = STREET_RUN_STAGES[chapter];
  streetElement("chapter").textContent = "Street Run · Chapter " + (chapter + 1);
  streetElement("title").textContent = stage.title;
  streetElement("location").textContent = stage.location;
  streetElement("story").textContent = stage.story;
  streetElement("boss-name").textContent = stage.boss.name;
  streetElement("boss-health").setAttribute("aria-label", stage.boss.name + " health");
  document.title = "Street Run · " + stage.title;
}

//JT-2026/12/01 - describe the live difficulty choice in the lobby
function showStreetDifficulty() {
  streetElement("difficulty-hint").textContent = STREET_RUN_DIFFICULTIES[streetDifficulty.value].description;
}

//JT-2026/12/01 - start the boss only after the gate defenders are cleared
function beginStreetBoss() {
  streetRun.phase = "boss";
  streetRun.enemies = [makeStreetEnemy(streetRun.stage.boss, streetRun.players.length)];
  streetRun.shots = [];
  streetRun.hazards = [];
  streetElement("boss").hidden = false;
  streetElement("status").textContent = streetRun.stage.challenge;
  playStreetCue("impact");
}
