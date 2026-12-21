// ═══ کلندی — بازی‌های محلی v0.3 ═══
// منچ چهارنفره (۱ کاربر + ۳ کامپیوتر) و مار و پله (کاربر vs کامپیوتر).
// بدون هیچ وابستگی — منطق و رندر کاملاً محلی و آفلاین.

const DIALOG = () => document.getElementById("gameDlg");

/* ─── قالب‌بندی اعداد فارسی ─── */
const faNum = (n) => String(n).replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);

/* ═══════════ تاس مشترک ═══════════ */

function dieHTML(v) {
  const dots = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
  const cells = Array.from({ length: 9 }, (_, i) =>
    `<i class="${dots[v].includes(i + 1) ? "d on" : "d"}"></i>`).join("");
  return `<span class="die"><b>${cells}</b></span>`;
}

function rollDie() {
  return 1 + Math.floor(Math.random() * 6);
}

/* ═══════════ مار و پله ═══════════ */

const SNL_LADDERS = { 4: 25, 13: 46, 33: 49, 42: 63, 50: 69, 62: 81, 74: 92 };
const SNL_SNAKES = { 27: 5, 40: 3, 43: 18, 54: 31, 66: 45, 76: 58, 89: 53, 99: 41 };

function snlCellPos(n) {
  const r = Math.floor((n - 1) / 10); // ردیف از پایین
  const k = (n - 1) % 10;
  const col = r % 2 === 0 ? k : 9 - k;
  return { row: 10 - r, col: col + 1 }; // 1-based برای CSS grid
}

function startSNL(status, board, controls) {
  let pos = [0, 0]; // 0 = بیرونِ صفحه (خانهٔ شروع)
  let turn = 0; // 0 = کاربر(قرمز)، 1 = کامپیوتر(آبی)
  let busy = false;
  let over = false;
  board.className = "game-board snl-board";
  board.innerHTML = "";

  // خانه‌ها
  const cells = {};
  for (let n = 1; n <= 100; n++) {
    const { row, col } = snlCellPos(n);
    const d = document.createElement("div");
    d.className = "snl-cell";
    d.style.gridRow = row;
    d.style.gridColumn = col;
    d.textContent = faNum(n);
    if (SNL_LADDERS[n]) d.classList.add("lad");
    if (SNL_SNAKES[n]) d.classList.add("snk");
    if (n === 100) d.classList.add("goal");
    board.appendChild(d);
    cells[n] = d;
  }
  // خطوط مار و پله
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "snl-lines");
  board.appendChild(svg);
  requestAnimationFrame(() => {
    for (const [a, b] of Object.entries(SNL_LADDERS)) drawLine(svg, cells[+a], cells[+b], "line-lad");
    for (const [a, b] of Object.entries(SNL_SNAKES)) drawLine(svg, cells[+a], cells[+b], "line-snk");
  });

  // مهره‌ها
  const tok = [];
  for (let i = 0; i < 2; i++) {
    const t = document.createElement("div");
    t.className = `snl-token p${i}`;
    board.appendChild(t);
    tok.push(t);
  }
  placeTokens();

  function placeTokens() {
    for (let i = 0; i < 2; i++) {
      if (pos[i] === 0) {
        tok[i].style.left = i === 0 ? "3%" : "97%";
        tok[i].style.top = "97%";
        tok[i].style.transform = "translate(-50%,-50%)";
        continue;
      }
      const c = cells[pos[i]].getBoundingClientRect();
      const b = board.getBoundingClientRect();
      tok[i].style.left = `${c.left - b.left + c.width / 2}px`;
      tok[i].style.top = `${c.top - b.top + c.height / 2}px`;
      tok[i].style.transform = `translate(-50%,-50%) translateX(${i === 0 ? "-30%" : "30%"})`;
    }
  }
  window.addEventListener("resize", placeTokens, { once: true });

  function drawLine(svg, a, b, cls) {
    const bb = board.getBoundingClientRect();
    const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
    const l = document.createElementNS("http://www.w3.org/2000/svg", "line");
    l.setAttribute("x1", ra.left - bb.left + ra.width / 2);
    l.setAttribute("y1", ra.top - bb.top + ra.height / 2);
    l.setAttribute("x2", rb.left - bb.left + rb.width / 2);
    l.setAttribute("y2", rb.top - bb.top + rb.height / 2);
    l.setAttribute("class", cls);
    svg.appendChild(l);
  }

  function update(msg) {
    status.innerHTML = msg;
    controls.innerHTML = "";
    if (over) {
      const btn = document.createElement("button");
      btn.className = "primary-btn";
      btn.textContent = "بازی دوباره";
      btn.onclick = () => startSNL(status, board, controls);
      controls.appendChild(btn);
      return;
    }
    if (turn === 0 && !busy) {
      const btn = document.createElement("button");
      btn.className = "primary-btn";
      btn.textContent = "🎲 تاس بینداز";
      btn.onclick = doRoll;
      controls.appendChild(btn);
    }
  }

  function doRoll() {
    if (busy || over) return;
    busy = true;
    const v = rollDie();
    update(`🎲 ${dieHTML(v)} — ${turn === 0 ? "شما" : "کامپیوتر"} ${faNum(v)} آورد`);
    setTimeout(() => {
      const mover = turn;
      let p = pos[mover];
      if (p + v > 100) {
        // بیشتر از ۱۰۰ — همین‌جا می‌ماند
      } else {
        p += v;
        if (SNL_LADDERS[p]) {
          p = SNL_LADDERS[p];
          setTimeout(() => updateStatus(`پله! بالا آمدید به ${faNum(p)}`), 400);
        } else if (SNL_SNAKES[p]) {
          p = SNL_SNAKES[p];
          setTimeout(() => updateStatus(`مار! پایین آمدید به ${faNum(p)}`), 400);
        }
        pos[mover] = p;
      }
      placeTokens();
      if (pos[mover] === 100) {
        over = true;
        update(`${mover === 0 ? "🎉 شما بردید!" : "🤖 کامپیوتر برد — دوباره تلاش کنید!"}`);
        return;
      }
      setTimeout(() => {
        turn = 1 - turn;
        busy = false;
        update(turn === 0 ? "نوبت شما — تاس بیندازید" : "نوبت کامپیوتر…");
        if (turn === 1) setTimeout(doRoll, 900);
      }, 650);
    }, 500);
  }

  function updateStatus(msg) {
    status.innerHTML = `${status.innerHTML}<em class="snl-event">${msg}</em>`;
  }

  update("نوبت شما — تاس بیندازید. اول به ۱۰۰ برسید!");
}

/* ═══════════ منچ چهارنفره ═══════════ */

const LUDO_PATH = [
  [1, 6], [2, 6], [3, 6], [4, 6], [5, 6],
  [6, 5], [6, 4], [6, 3], [6, 2], [6, 1], [6, 0],
  [7, 0],
  [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5],
  [9, 6], [10, 6], [11, 6], [12, 6], [13, 6], [14, 6],
  [14, 7],
  [14, 8], [13, 8], [12, 8], [11, 8], [10, 8], [9, 8],
  [8, 9], [8, 10], [8, 11], [8, 12], [8, 13], [8, 14],
  [7, 14],
  [6, 14], [6, 13], [6, 12], [6, 11], [6, 10], [6, 9],
  [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],
  [0, 7],
  [0, 6],
];
const LUDO_START = [0, 13, 26, 39]; // قرمز، سبز، زرد، آبی — ساعتگرد
const LUDO_HOME = [
  [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7]],
  [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5]],
  [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7]],
  [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9]],
];
const LUDO_GOAL = [7, 7];
const LUDO_COLORS = ["قرمز", "سبز", "زرد", "آبی"];
const LUDO_STEP_MAX = 56; // 51 خانهٔ مسیر (0..50) + 5 خانهٔ خانه (51..55) + هدف (56)

function absIdx(player, step) {
  return (LUDO_START[player] + step) % 52;
}

function startLudo(status, board, controls) {
  // steps: -1 = در پایه، 0..50 مسیر، 51..55 ستون خانه، 56 = خانهٔ هدف
  const steps = [
    [-1, -1, -1, -1],
    [-1, -1, -1, -1],
    [-1, -1, -1, -1],
    [-1, -1, -1, -1],
  ];
  let turn = 0; // 0 = کاربر (قرمز)
  let sixStreak = 0;
  let extra = false;
  let over = false;
  let awaitingPick = null; // {dice, moves}
  let aiTimer = null;

  board.className = "game-board ludo-board";
  board.innerHTML = "";

  // پایه‌ها
  const bases = [
    { r: "1 / 7", c: "1 / 7", cls: "base-red" },
    { r: "1 / 7", c: "10 / 16", cls: "base-green" },
    { r: "10 / 16", c: "10 / 16", cls: "base-yellow" },
    { r: "10 / 16", c: "1 / 7", cls: "base-blue" },
  ];
  for (const b of bases) {
    const d = document.createElement("div");
    d.className = `ludo-base ${b.cls}`;
    d.style.gridRow = b.r;
    d.style.gridColumn = b.c;
    board.appendChild(d);
  }
  // خانه‌های مسیر
  for (let i = 0; i < 52; i++) {
    const [c, r] = LUDO_PATH[i];
    const d = document.createElement("div");
    d.className = "ludo-cell";
    d.style.gridRowStart = r + 1;
    d.style.gridColumnStart = c + 1;
    const si = LUDO_START.indexOf(i);
    if (si >= 0) d.classList.add(["start-red", "start-green", "start-yellow", "start-blue"][si]);
    board.appendChild(d);
  }
  // ستون‌های خانه
  LUDO_HOME.forEach((col, p) => {
    col.forEach(([c, r]) => {
      const d = document.createElement("div");
      d.className = `ludo-cell home-${["red", "green", "yellow", "blue"][p]}`;
      d.style.gridRowStart = r + 1;
      d.style.gridColumnStart = c + 1;
      board.appendChild(d);
    });
  });
  // هدف مرکزی
  const goal = document.createElement("div");
  goal.className = "ludo-goal";
  goal.style.gridRow = "8 / 9";
  goal.style.gridColumn = "8 / 9";
  board.appendChild(goal);

  // مهره‌ها
  const tokEls = [];
  for (let p = 0; p < 4; p++) {
    for (let i = 0; i < 4; i++) {
      const t = document.createElement("div");
      t.className = `ludo-token p${p}`;
      board.appendChild(t);
      tokEls.push(t);
    }
  }

  const BASE_SLOTS = [
    [[2.2, 2.2], [3.8, 2.2], [2.2, 3.8], [3.8, 3.8]],
    [[11.2, 2.2], [12.8, 2.2], [11.2, 3.8], [12.8, 3.8]],
    [[11.2, 11.2], [12.8, 11.2], [11.2, 12.8], [12.8, 12.8]],
    [[2.2, 11.2], [3.8, 11.2], [2.2, 12.8], [3.8, 12.8]],
  ];

  function cellXY(col, row) {
    return [((col + 0.5) / 15) * 100, ((row + 0.5) / 15) * 100];
  }

  function placeTokens() {
    // مختصات هر مهره + شمارش اشتراک خانه
    const spots = {};
    for (let p = 0; p < 4; p++) {
      for (let i = 0; i < 4; i++) {
        const step = steps[p][i];
        let x, y;
        if (step === -1) {
          const [c, r] = BASE_SLOTS[p][i];
          x = (c / 15) * 100; y = (r / 15) * 100;
        } else if (step === 56) {
          const off = (spots["G"] || 0);
          spots["G"] = off + 1;
          const [cx, cy] = cellXY(7, 7);
          x = cx + (off % 2 === 0 ? -2.2 : 2.2);
          y = cy + (off < 2 ? -2.2 : 2.2);
        } else if (step >= 51) {
          const [c, r] = LUDO_HOME[p][step - 51];
          [x, y] = cellXY(c, r);
          const key = `H${p}${step}`;
          const off = spots[key] || 0;
          spots[key] = off + 1;
          x += off * 1.8 - 1.8;
        } else {
          const [c, r] = LUDO_PATH[absIdx(p, step)];
          [x, y] = cellXY(c, r);
          const key = `P${absIdx(p, step)}`;
          const off = spots[key] || 0;
          spots[key] = off + 1;
          x += off * 2.2 - 2.2;
          y -= off * 2.2;
        }
        const el = tokEls[p * 4 + i];
        el.style.left = `${x}%`;
        el.style.top = `${y}%`;
      }
    }
  }

  function movable(p, dice) {
    const out = [];
    for (let i = 0; i < 4; i++) {
      const s = steps[p][i];
      if (s === -1 && dice === 6) out.push({ i, kind: "exit" });
      else if (s >= 0 && s < 56 && s + dice <= 56) out.push({ i, kind: s + dice === 56 ? "goal" : "move" });
    }
    return out;
  }

  function captures(p, i, dice) {
    const s = steps[p][i];
    if (s === -1 || s + dice > 50) return false;
    const target = absIdx(p, s + dice);
    if (LUDO_START.includes(target)) return false; // خانه‌های شروع امن‌اند
    for (let q = 0; q < 4; q++) {
      if (q === p) continue;
      for (let j = 0; j < 4; j++) {
        const sj = steps[q][j];
        if (sj >= 0 && sj <= 50 && absIdx(q, sj) === target) return true;
      }
    }
    return false;
  }

  function applyMove(p, i, dice) {
    const s = steps[p][i];
    steps[p][i] = s === -1 ? 0 : s + dice;
    let captured = false;
    const ns = steps[p][i];
    if (ns <= 50) {
      const target = absIdx(p, ns);
      if (!LUDO_START.includes(target)) {
        for (let q = 0; q < 4; q++) {
          if (q === p) continue;
          for (let j = 0; j < 4; j++) {
            const sj = steps[q][j];
            if (sj >= 0 && sj <= 50 && absIdx(q, sj) === target) {
              steps[q][j] = -1;
              captured = true;
            }
          }
        }
      }
    }
    placeTokens();
    return captured;
  }

  function nameOf(p) {
    return p === 0 ? "شما" : `کامپیوتر ${LUDO_COLORS[p]}`;
  }

  function chip(v) {
    return `<span class="ludo-chip p${turn}">${dieHTML(v)}</span>`;
  }

  function update(msg, rollable) {
    if (over) {
      status.innerHTML = msg;
      controls.innerHTML = "";
      const btn = document.createElement("button");
      btn.className = "primary-btn";
      btn.textContent = "بازی دوباره";
      btn.onclick = () => startLudo(status, board, controls);
      controls.appendChild(btn);
      return;
    }
    status.innerHTML = msg;
    controls.innerHTML = "";
    if (rollable) {
      const btn = document.createElement("button");
      btn.className = "primary-btn";
      btn.textContent = "🎲 تاس بینداز";
      btn.onclick = userRoll;
      controls.appendChild(btn);
    }
    if (awaitingPick) {
      controls.appendChild(Object.assign(document.createElement("span"), {
        className: "game-hint", textContent: "مهرهٔ دلخواه را روی صفحه بزنید",
      }));
    }
  }

  function finishCheck(p) {
    if (steps[p].every((s) => s === 56)) {
      over = true;
      update(`${p === 0 ? "🏆 شما بردید!" : `🤖 ${nameOf(p)} برد — دوباره تلاش کنید!`}`);
      return true;
    }
    return false;
  }

  function userRoll() {
    if (over || turn !== 0 || awaitingPick) return;
    const v = rollDie();
    sixStreak = v === 6 ? sixStreak + 1 : 0;
    if (sixStreak === 3) {
      sixStreak = 0;
      update(`سه شش پشت‌سرهم! نوبت می‌رود به بعدی.`);
      setTimeout(nextTurn, 900);
      return;
    }
    const moves = movable(0, v);
    if (!moves.length) {
      update(`🎲 ${chip(v)} حرکتی ندارید.${v === 6 ? " دوباره بیندازید" : ""}`);
      if (v === 6) setTimeout(userRoll, 900);
      else setTimeout(() => { turn = 1; aiTurn(); }, 1100);
      return;
    }
    if (moves.length === 1 || !moves.some((m) => captures(0, m.i, v))) {
      // حرکت واحد یا بدون انتخابِ مؤثر — خودکار
      const m = bestMove(0, v, moves);
      doMove(0, m.i, v, m.cap);
      return;
    }
    // چند مهرهٔ قابل انتخاب — کاربر انتخاب می‌کند
    awaitingPick = { dice: v, moves };
    update(`🎲 ${chip(v)} کدام مهره؟ روی مهرهٔ چشمک‌زن بزنید.`);
    for (const m of moves) {
      const el = tokEls[m.i];
      el.classList.add("pickable");
      el.onclick = () => {
        clearPick();
        doMove(0, m.i, v, captures(0, m.i, v));
      };
    }
  }

  function clearPick() {
    awaitingPick = null;
    tokEls.forEach((el) => { el.classList.remove("pickable"); el.onclick = null; });
  }

  function bestMove(p, dice, moves) {
    let best = null, bestScore = -1;
    for (const m of moves) {
      let sc = 0;
      const cap = captures(p, m.i, dice);
      const s = steps[p][m.i];
      if (cap) sc += 100;
      if (m.kind === "goal") sc += 90;
      if (s === -1) sc += 55;
      else if (s + dice >= 51) sc += 40;
      if (s >= 0 && s + dice <= 50 && LUDO_START.includes(absIdx(p, s + dice))) sc += 12;
      sc += s < 0 ? 0 : s;
      if (sc > bestScore) { bestScore = sc; best = { ...m, cap }; }
    }
    return best;
  }

  function doMove(p, i, dice, cap) {
    applyMove(p, i, dice);
    const s = steps[p][i];
    const where = s === 56 ? "رسید به خانه!" : s >= 51 ? "در ستون خانه" : cap ? "و یک مهره گرفت!" : "";
    if (finishCheck(p)) return;
    const again = dice === 6 || cap;
    if (again) {
      update(`${nameOf(p)}: 🎲 ${chip(dice)} ${where} — نوبتِ دوباره!`);
      if (p === 0) setTimeout(() => update("نوبت شما — تاس بیندازید", true), 700);
      else aiTimer = setTimeout(aiRoll, 900);
      return;
    }
    update(`${nameOf(p)}: 🎲 ${chip(dice)} ${where}`);
    setTimeout(() => {
      turn = (p + 1) % 4;
      if (turn === 0) update("نوبت شما — تاس بیندازید", true);
      else aiTurn();
    }, 900);
  }

  function nextTurn() {
    turn = (turn + 1) % 4;
    if (turn === 0) update("نوبت شما — تاس بیندازید", true);
    else aiTurn();
  }

  function aiTurn() {
    const p = turn;
    update(`نوبت ${nameOf(p)}…`);
    aiTimer = setTimeout(aiRoll, 800);
  }

  function aiRoll() {
    if (over) return;
    const p = turn;
    const v = rollDie();
    sixStreak = v === 6 ? sixStreak + 1 : 0;
    if (sixStreak === 3) {
      sixStreak = 0;
      update(`${nameOf(p)}: سه شش! نوبت رد شد.`);
      setTimeout(nextTurn, 800);
      return;
    }
    const moves = movable(p, v);
    if (!moves.length) {
      update(`${nameOf(p)}: 🎲 ${chip(v)} حرکتی ندارد.`);
      if (v === 6) aiTimer = setTimeout(aiRoll, 800);
      else setTimeout(nextTurn, 800);
      return;
    }
    const m = bestMove(p, v, moves);
    doMove(p, m.i, v, m.cap);
  }

  placeTokens();
  update("نوبت شما (قرمز) — تاس بیندازید. با ۶ مهره بیرون می‌آید!", true);
  return () => { clearTimeout(aiTimer); };
}

/* ═══════════ دیالوگ و راه‌اندازی ═══════════ */

let cleanup = null;

export function initGames() {
  const dlg = DIALOG();
  dlg.querySelectorAll("[data-game]");
  document.getElementById("gamesSection").addEventListener("click", (e) => {
    const card = e.target.closest("[data-game]");
    if (!card) return;
    openGame(card.dataset.game);
  });
  document.getElementById("gameClose").addEventListener("click", () => dlg.close());
  document.getElementById("gameRestart").addEventListener("click", () => {
    const which = dlg.dataset.game;
    if (which) openGame(which);
  });
  dlg.addEventListener("close", () => { if (cleanup) cleanup(); cleanup = null; });
}

function openGame(which) {
  const dlg = DIALOG();
  const status = document.getElementById("gameStatus");
  const board = document.getElementById("gameBoard");
  const controls = document.getElementById("gameControls");
  document.getElementById("gameTitle").textContent =
    which === "ludo" ? "منچ چهارنفره — شما قرمز هستید" : "مار و پله — شما قرمز هستید";
  dlg.dataset.game = which;
  if (cleanup) cleanup();
  board.className = "game-board";
  board.innerHTML = "";
  status.textContent = "آماده‌سازی…";
  controls.innerHTML = "";
  dlg.showModal();
  requestAnimationFrame(() => {
    cleanup = which === "ludo"
      ? startLudo(status, board, controls)
      : startSNL(status, board, controls);
  });
}
