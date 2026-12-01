"use strict";

//JT-2026/11/26 - enable nickname entry and score reporting on the web pages
(() => {
  const endpoint = "/api/leaderboard";
  //JT-2026/12/01 - group street run difficulty boards under solo and co-op
  const streetRankMode = /^(street-run(?:-coop)?)(-normal|-hard)?$/u;
  const form = document.getElementById("nickname-form");
  const result = document.querySelector("[data-rank-result]");
  const message = result?.querySelector("[data-rank-message]");
  const retry = result?.querySelector("[data-rank-retry]");
  let run;

  if (form) initializeHome();
  if (result) {
    globalThis.pinoyLeaderboard = {
      // start(mode, fighter) {
      //   run = { mode, fighter, seconds: 0, cleared: 0, queue: [] };
      //JT-2026/11/28 - include the second fighter when opening a co-op run
      start(mode, fighter, partner) {
        run = { mode, fighter, partner, seconds: 0, cleared: 0, queue: [] };
        flush(run);
      },
      tick(dt) {
        if (run && !run.closed) run.seconds += dt;
      },
      clear() {
        if (!run || run.closed) return;
        run.queue.push({ cleared: ++run.cleared, activeMs: Math.round(run.seconds * 1000) });
        flush(run);
      },
      //JT-2026/11/28 - submit the events earned in a completed street run
      score(events) {
        if (!run || run.closed || !isStreetRanking(run.mode) || !events.size) return;
        run.queue.push({ events: [...events], activeMs: Math.max(1, Math.round(run.seconds * 1000)) });
        flush(run);
      },
    };
    retry.addEventListener("click", () => flush(run));
  }

  //JT-2026/11/26 - reuse the saved browser profile or collect a nickname
  function initializeHome() {
    const input = document.getElementById("nickname");
    const submit = form.querySelector("button");
    const heading = document.getElementById("entry-heading");
    const status = document.getElementById("nickname-status");
    // const welcome = document.getElementById("player-welcome");
    const player = document.getElementById("player-nickname");
    const edit = document.getElementById("edit-nickname");
    const guest = document.getElementById("play-unranked");
    const board = document.getElementById("leaderboard");
    //JT-2026/12/01 - keep the selected difficulty when switching street run leaderboards
    const difficulty = document.getElementById("rank-difficulty");
    // const modeHeading = document.getElementById("mode-heading");
    let nickname = null;

    submit.disabled = true;
    request(endpoint).then(profile => {
      // if (profile.nickname) showMenu(profile.nickname);
      //JT-2026/12/01 - invite guests to save progress after checking for a saved nickname
      showMenu(profile.nickname, !profile.nickname);
    }).catch(() => {
      status.textContent = "Online rankings are unavailable. You can still play unranked.";
      // guest.hidden = false;
      //JT-2026/12/01 - let the player retry nickname entry without blocking gameplay
      edit.hidden = false;
    }).finally(() => { submit.disabled = false; });

    form.addEventListener("submit", async event => {
      event.preventDefault();
      submit.disabled = true;
      //JT-2026/12/01 - keep nickname form actions stable while saving
      guest.disabled = true;
      status.textContent = "Saving nickname…";
      try {
        const profile = await request(endpoint, { action: "profile", nickname: input.value });
        showMenu(profile.nickname);
        // modeHeading.focus();
        //JT-2026/12/01 - return focus to the selected fighter after saving
        document.querySelector('.fighter-options [aria-pressed="true"]')?.focus();
        // if (!board.hidden) loadBoard(board.querySelector('[aria-pressed="true"]').dataset.rankMode);
        //JT-2026/12/01 - refresh the exact difficulty board after saving a profile
        if (!board.hidden) loadBoard(board.dataset.rankMode);
      } catch (error) {
        status.textContent = error.message;
        // if (error.status >= 500) guest.hidden = false;
      } finally {
        submit.disabled = false;
        guest.disabled = false;
      }
    });

    edit.addEventListener("click", () => {
      // welcome.hidden = true;
      //JT-2026/12/01 - open the optional form to add or change a nickname
      player.hidden = true;
      edit.hidden = true;
      form.hidden = false;
      // heading.hidden = false;
      // input.value = nickname;
      // submit.textContent = "Save nickname";
      heading.textContent = nickname ? "Change nickname" : "Save your progress?";
      input.value = nickname ?? "";
      status.textContent = "";
      input.focus();
    });

    guest.addEventListener("click", () => {
      // showMenu(null);
      // status.textContent = "Playing unranked.";
      // modeHeading.focus();
      //JT-2026/12/01 - dismiss the prompt or cancel editing while keeping the saved profile
      showMenu(nickname);
      edit.focus();
    });

    //JT-2026/11/26 - let the public board open from any web game result
    for (const tab of board.querySelectorAll("[data-rank-mode]")) {
      // tab.addEventListener("click", () => loadBoard(tab.dataset.rankMode));
      //JT-2026/12/01 - apply the difficulty filter to street run tabs
      tab.addEventListener("click", () => {
        const mode = tab.dataset.rankMode;
        loadBoard(isStreetRanking(mode) ? mode + (difficulty?.value ?? "") : mode);
      });
    }
    //JT-2026/12/01 - show the selected difficulty for the active street run tab
    difficulty?.addEventListener("change", () => {
      const tab = board.querySelector('[data-rank-mode][aria-pressed="true"]');
      loadBoard(tab.dataset.rankMode + difficulty.value);
    });
    document.querySelector('a[href="#leaderboard"]').addEventListener("click", () => {
      if (location.hash === "#leaderboard") openBoard();
    });
    window.addEventListener("hashchange", openBoard);
    openBoard();

    //JT-2026/11/26 - unlock fighter selection and show the active nickname
    // function showMenu(name) {
    //   nickname = name;
    //   document.body.dataset.rankHome = "open";
    //   heading.hidden = true;
    //   form.hidden = true;
    //   guest.hidden = true;
    //   welcome.hidden = !name;
    //   edit.hidden = false;
    //   player.textContent = name ? "Playing as " + name : "";
    //   status.textContent = "";
    // }
    //JT-2026/12/01 - display the saved profile or an optional prompt above fighter selection
    function showMenu(name, prompt = false) {
      nickname = name;
      form.hidden = !prompt;
      edit.hidden = prompt;
      edit.textContent = name ? "Change nickname" : "Add nickname";
      player.hidden = !name;
      player.textContent = name ? "Playing as " + name : "";
      status.textContent = "";
    }

    //JT-2026/11/26 - open the requested mode from the leaderboard link
    function openBoard() {
      // if (location.hash !== "#leaderboard" && location.hash !== "#leaderboard-survival") return;
      // board.hidden = false;
      // loadBoard(location.hash === "#leaderboard-survival" ? "survival" : "arena");
      //JT-2026/11/28 - open the correct board from a street run result
      const mode = {
        "#leaderboard": "arena",
        "#leaderboard-survival": "survival",
        "#leaderboard-street-run": "street-run",
        "#leaderboard-street-run-coop": "street-run-coop",
        //JT-2026/12/01 - open the matching difficulty directly from the result screen
        "#leaderboard-street-run-normal": "street-run-normal",
        "#leaderboard-street-run-hard": "street-run-hard",
        "#leaderboard-street-run-coop-normal": "street-run-coop-normal",
        "#leaderboard-street-run-coop-hard": "street-run-coop-hard",
      }[location.hash];
      if (!mode) return;
      board.hidden = false;
      loadBoard(mode);
      board.scrollIntoView({ block: "start" });
    }
  }

  //JT-2026/11/26 - render fresh public ranks and the current players best
  async function loadBoard(mode) {
    const board = document.getElementById("leaderboard");
    const table = document.getElementById("rank-table");
    const entries = document.getElementById("rank-entries");
    const best = document.getElementById("rank-personal-best");
    const status = document.getElementById("rank-status");
    const requestId = String(Number(board.dataset.requestId ?? 0) + 1);
    board.dataset.requestId = requestId;
    //JT-2026/12/01 - keep the tab and difficulty selector in sync with the score query
    board.dataset.rankMode = mode;
    const streetMode = mode.match(streetRankMode);
    const street = Boolean(streetMode);
    const filter = document.getElementById("rank-difficulty-filter");
    if (filter) {
      filter.hidden = !street;
      if (street) document.getElementById("rank-difficulty").value = streetMode[2] ?? "";
    }
    for (const tab of board.querySelectorAll("[data-rank-mode]")) {
      // tab.setAttribute("aria-pressed", String(tab.dataset.rankMode === mode));
      //JT-2026/12/01 - highlight solo or co-op separately from difficulty
      tab.setAttribute("aria-pressed", String(tab.dataset.rankMode === (streetMode?.[1] ?? mode)));
    }
    // document.getElementById("rank-progress").textContent = mode === "arena" ? "Levels" : "Waves";
    //JT-2026/11/28 - display the scoring unit for each leaderboard
    // const street = isStreetRanking(mode);
    document.getElementById("rank-progress").textContent = street ? "Points" : mode === "arena" ? "Levels" : "Waves";
    table.caption.textContent = "Top 20 by " + (street ? "points" : "clears") + ", then by active play time.";
    status.textContent = "Loading rankings…";
    table.hidden = true;
    best.hidden = true;
    try {
      const data = await request(endpoint + "?mode=" + mode);
      if (board.dataset.requestId !== requestId) return;
      entries.replaceChildren();
      for (const entry of data.entries) {
        const row = document.createElement("tr");
        row.classList.toggle("rank-you", entry.isYou);
        // for (const value of [entry.rank, entry.nickname, entry.fighter === "gloria" ? "Gloria" : "Juan", entry.cleared, formatTime(entry.activeMs)]) {
        //JT-2026/11/28 - display the current fighter name on both existing and new scores
        // const fighter = FIGHTER_NAMES[canonicalFighterId(entry.fighter)];
        // for (const value of [entry.rank, entry.nickname, fighter, entry.cleared, formatTime(entry.activeMs)]) {
        //JT-2026/11/28 - show both fighters on co-op scores
        const fighter = FIGHTER_NAMES[canonicalFighterId(entry.fighter)];
        const partner = entry.partner ? " + " + FIGHTER_NAMES[canonicalFighterId(entry.partner)] : "";
        const progress = street ? Number(entry.points).toLocaleString("en") : entry.cleared;
        for (const value of [entry.rank, entry.nickname, fighter + partner, progress, formatTime(entry.activeMs)]) {
          const cell = document.createElement("td");
          cell.textContent = value;
          row.append(cell);
        }
        entries.append(row);
      }
      table.hidden = data.entries.length === 0;
      // status.textContent = table.hidden ? "No scores yet. Clear a " + (mode === "arena" ? "level" : "wave") + " to claim the first spot." : "";
      //JT-2026/11/28 - explain how to earn the first street run rank
      const firstScore = street
        ? "Finish a Street Run with points to claim the first spot."
        : "Clear a " + (mode === "arena" ? "level" : "wave") + " to claim the first spot.";
      status.textContent = table.hidden ? "No scores yet. " + firstScore : "";
      if (data.personalBest) {
        best.textContent = "Your rank #" + data.personalBest.rank + " · " + describeBest(data.personalBest, mode);
        best.hidden = false;
      }
    } catch (error) {
      if (board.dataset.requestId === requestId) status.textContent = error.message;
    }
  }

  //JT-2026/11/26 - submit clears in order and keep unsaved checkpoints available for retry
  async function flush(attempt) {
    if (attempt.saving || attempt.closed) return;
    attempt.saving = true;
    if (attempt === run) {
      retry.hidden = true;
      message.textContent = attempt.id ? "Saving score…" : "Connecting to the leaderboard…";
    }
    try {
      if (!attempt.id) {
        // const data = await request(endpoint, { action: "start", mode: attempt.mode, fighter: attempt.fighter });
        //JT-2026/11/28 - bind the co-op partner to the run before saving the score
        const data = await request(endpoint, { action: "start", mode: attempt.mode, fighter: attempt.fighter, partner: attempt.partner });
        attempt.id = data.runId;
        attempt.best = data.personalBest;
      }
      while (attempt.queue.length) {
        // const data = await request(endpoint, { action: "clear", runId: attempt.id, ...attempt.queue[0] });
        //JT-2026/11/28 - send street run scores through the existing retry queue
        const action = isStreetRanking(attempt.mode) ? "score" : "clear";
        // const data = await request(endpoint, { action, runId: attempt.id, ...attempt.queue[0] });
        //JT-2026/12/01 - bind street scores to the mode used to start the run
        const mode = action === "score" ? attempt.mode : undefined;
        const data = await request(endpoint, { action, mode, runId: attempt.id, ...attempt.queue[0] });
        attempt.best = data.personalBest;
        attempt.queue.shift();
      }
      // if (attempt === run) message.textContent = attempt.best ? describeBest(attempt.best, attempt.mode) : "Clear a " + (attempt.mode === "arena" ? "level" : "wave") + " to save a score.";
      //JT-2026/11/28 - describe when a street run score will be saved
      if (attempt === run) {
        const goal = isStreetRanking(attempt.mode)
          ? "Finish the run with points to save a score."
          : "Clear a " + (attempt.mode === "arena" ? "level" : "wave") + " to save a score.";
        message.textContent = attempt.best ? describeBest(attempt.best, attempt.mode) : goal;
      }
    } catch (error) {
      attempt.closed = error.status < 500;
      if (attempt === run) {
        // message.textContent = error.message;
        //JT-2026/12/01 - show guest results without asking for a nickname again
        message.textContent = error.status === 401 ? "Progress from this run is unranked." : error.message;
        retry.hidden = attempt.closed;
      }
    } finally {
      attempt.saving = false;
    }
  }

  //JT-2026/11/26 - keep database credentials behind the same origin api
  async function request(path, payload) {
    const options = payload ? {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      // keepalive: payload.action === "clear",
      //JT-2026/11/28 - let the score request finish when the player opens the leaderboard
      keepalive: payload.action === "clear" || payload.action === "score",
    } : {};
    const response = await fetch(path, options).catch(() => null);
    const data = response ? await response.json().catch(() => null) : null;
    if (response?.ok && data) return data;
    throw Object.assign(new Error(data?.error ?? "The leaderboard is temporarily unavailable."), {
      status: data ? response.status : 503,
    });
  }

  //JT-2026/11/26 - report play time and completed levels or waves
  function describeBest(best, mode) {
    //JT-2026/11/28 - summarize street run bests in points
    if (isStreetRanking(mode)) return "Personal best · " + Number(best.points).toLocaleString("en") + " points · " + formatTime(best.activeMs);
    const unit = mode === "arena" ? "level" : "wave";
    const total = Number(best.cleared);
    return "Personal best · " + total + " " + unit + (total === 1 ? "" : "s") + " · " + formatTime(best.activeMs);
  }

  //JT-2026/11/26 - display time to hundredths for leaderboard tie breaks
  function formatTime(activeMs) {
    const hundredths = Math.floor(Number(activeMs) / 10);
    const minutes = Math.floor(hundredths / 6000);
    const seconds = String(Math.floor(hundredths / 100) % 60).padStart(2, "0");
    return minutes + ":" + seconds + "." + String(hundredths % 100).padStart(2, "0");
  }

  //JT-2026/11/28 - identify the modes ranked by points
  function isStreetRanking(mode) {
    // return mode === "street-run" || mode === "street-run-coop";
    //JT-2026/12/01 - use points for every street run difficulty
    return streetRankMode.test(mode);
  }
})();
