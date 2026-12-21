// ═══ کلندی — منچ چهارنفره v0.4 ═══
// کاربر قرمز + سه کامپیوتر (سبز، زرد، آبی). مهرهٔ کاربر با حلقهٔ سفید و ستاره مشخص است.

import { renderLegend, clearBoard, dieHTML, rollDie, delay, faNum } from "./ui.js";

const PATH = [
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
const START = [0, 13, 26, 39];
const HOME = [
  [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7]],
  [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5]],
  [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7]],
  [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9]],
];
const COLORS = ["قرمز", "سبز", "زرد", "آبی"];
const MAX = 56;

const absIdx = (p, s) => (START[p] + s) % 52;

export function startLudo({ status, board, controls, legend }) {
  const steps = [[-1, -1, -1, -1], [-1, -1, -1, -1], [-1, -1, -1, -1], [-1, -1, -1, -1]];
  let turn = 0;
  let sixStreak = 0;
  let over = false;
  let awaiting = null;
  let timer = null;

  clearBoard(board);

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
  for (let i = 0; i < 52; i++) {
    const [c, r] = PATH[i];
    const d = document.createElement("div");
    d.className = "ludo-cell";
    d.style.gridRowStart = r + 1;
    d.style.gridColumnStart = c + 1;
    const si = START.indexOf(i);
    if (si >= 0) d.classList.add(["start-red", "start-green", "start-yellow", "start-blue"][si]);
    board.appendChild(d);
  }
  HOME.forEach((col, p) => {
    col.forEach(([c, r]) => {
      const d = document.createElement("div");
      d.className = `ludo-cell home-${["red", "green", "yellow", "blue"][p]}`;
      d.style.gridRowStart = r + 1;
      d.style.gridColumnStart = c + 1;
      board.appendChild(d);
    });
  });
  const goal = document.createElement("div");
  goal.className = "ludo-goal";
  goal.style.gridRow = "8 / 9";
  goal.style.gridColumn = "8 / 9";
  board.appendChild(goal);

  const tokEls = [];
  for (let p = 0; p < 4; p++) {
    for (let i = 0; i < 4; i++) {
      const t = document.createElement("div");
      t.className = `ludo-token p${p}` + (p === 0 ? " me" : "");
      t.title = p === 0 ? "مهرهٔ شما" : `مهرهٔ کامپیوتر (${COLORS[p]})`;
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

  const cellXY = (col, row) => [((col + 0.5) / 15) * 100, ((row + 0.5) / 15) * 100];

  function placeTokens() {
    const spots = {};
    for (let p = 0; p < 4; p++) {
      for (let i = 0; i < 4; i++) {
        const step = steps[p][i];
        let x, y;
        if (step === -1) {
          const [c, r] = BASE_SLOTS[p][i];
          x = (c / 15) * 100; y = (r / 15) * 100;
        } else if (step === 56) {
          const off = spots["G"] || 0; spots["G"] = off + 1;
          const [cx, cy] = cellXY(7, 7);
          x = cx + (off % 2 === 0 ? -2.2 : 2.2);
          y = cy + (off < 2 ? -2.2 : 2.2);
        } else if (step >= 51) {
          const [c, r] = HOME[p][step - 51];
          [x, y] = cellXY(c, r);
          x += (spots[`H${p}${step}`] || 0) * 1.8 - 1.8;
          spots[`H${p}${step}`] = (spots[`H${p}${step}`] || 0) + 1;
        } else {
          const [c, r] = PATH[absIdx(p, step)];
          [x, y] = cellXY(c, r);
          const key = `P${absIdx(p, step)}`;
          const off = spots[key] || 0; spots[key] = off + 1;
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
    if (START.includes(target)) return false;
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
      if (!START.includes(target)) {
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

  const nameOf = (p) => (p === 0 ? "شما" : `کامپیوتر ${COLORS[p]}`);

  function drawLegend() {
    renderLegend(legend, COLORS.map((c, p) => ({
      name: c, cls: `pl-${["red", "green", "yellow", "blue"][p]}`, me: p === 0, turn: p === turn && !over,
    })));
  }

  const chip = (v) => `<span class="ludo-chip">${dieHTML(v)}</span>`;

  function update(msg, rollable) {
    status.innerHTML = msg;
    drawLegend();
    controls.innerHTML = "";
    if (over) {
      const btn = document.createElement("button");
      btn.className = "primary-btn";
      btn.textContent = "بازی دوباره";
      btn.onclick = () => startLudo({ status, board, controls, legend });
      controls.appendChild(btn);
      return;
    }
    if (rollable) {
      const btn = document.createElement("button");
      btn.className = "primary-btn";
      btn.textContent = "🎲 تاس بینداز";
      btn.onclick = userRoll;
      controls.appendChild(btn);
    }
    if (awaiting) {
      controls.appendChild(Object.assign(document.createElement("span"), {
        className: "game-hint", textContent: "مهرهٔ چشمک‌زنِ ستاره‌دارِ شما را بزنید",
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

  function clearPick() {
    awaiting = null;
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
      if (s >= 0 && s + dice <= 50 && START.includes(absIdx(p, s + dice))) sc += 12;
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
      update(`${nameOf(p)}: ${chip(dice)} ${where} — نوبتِ دوباره!`);
      if (p === 0) setTimeout(() => update("نوبت شما — تاس بیندازید", true), 700);
      else timer = setTimeout(aiRoll, 900);
      return;
    }
    update(`${nameOf(p)}: ${chip(dice)} ${where}`);
    setTimeout(() => {
      turn = (p + 1) % 4;
      if (turn === 0) update("نوبت شما — تاس بیندازید", true);
      else aiTurn();
    }, 900);
  }

  function userRoll() {
    if (over || turn !== 0 || awaiting) return;
    const v = rollDie();
    sixStreak = v === 6 ? sixStreak + 1 : 0;
    if (sixStreak === 3) {
      sixStreak = 0;
      update("سه شش پشت‌سرهم! نوبت می‌رود به بعدی.");
      setTimeout(nextTurn, 900);
      return;
    }
    const moves = movable(0, v);
    if (!moves.length) {
      update(`${chip(v)} حرکتی ندارید.${v === 6 ? " دوباره بیندازید" : ""}`);
      if (v === 6) setTimeout(userRoll, 900);
      else setTimeout(() => { turn = 1; aiTurn(); }, 1100);
      return;
    }
    if (moves.length === 1 || !moves.some((m) => captures(0, m.i, v))) {
      const m = bestMove(0, v, moves);
      doMove(0, m.i, v, m.cap);
      return;
    }
    awaiting = { dice: v, moves };
    update(`${chip(v)} کدام مهره؟`);
    for (const m of moves) {
      const el = tokEls[m.i];
      el.classList.add("pickable");
      el.onclick = () => {
        clearPick();
        doMove(0, m.i, v, captures(0, m.i, v));
      };
    }
  }

  function nextTurn() {
    turn = (turn + 1) % 4;
    if (turn === 0) update("نوبت شما — تاس بیندازید", true);
    else aiTurn();
  }

  function aiTurn() {
    update(`نوبت ${nameOf(turn)}…`);
    timer = setTimeout(aiRoll, 800);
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
      update(`${nameOf(p)}: ${chip(v)} حرکتی ندارد.`);
      if (v === 6) timer = setTimeout(aiRoll, 800);
      else setTimeout(nextTurn, 800);
      return;
    }
    const m = bestMove(p, v, moves);
    doMove(p, m.i, v, m.cap);
  }

  placeTokens();
  update("نوبت شما (قرمز ★) — با ۶ مهره بیرون می‌آید!", true);
  return () => { clearTimeout(timer); };
}
