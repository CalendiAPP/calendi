// ═══ کلندی — منچ چهارنفره v0.7 (بازطراحی کامل) ═══
// تختهٔ حرفه‌ای: خانه‌های رنگیِ گوشه با قابِ گرد، ستارهٔ خانه‌های امن،
// مسیرِ کرم با فلشِ شروع، ستونِ خانهِ رنگی، مرکزِ پین‌ویلِ چهاررنگ،
// مهره‌های براقِ سه‌بعدی، انیمیشنِ پرشِ قوسی و گرفتن، حلقهٔ نوبت.
// کاربر (قرمز ★) + سه کامپیوتر (سبز، زرد، آبی). دو‌زبانه (fa/en).

import { renderLegend, clearBoard, dieHTML, rollDie, delay } from "./ui.js";
import { L, D } from "../i18n.js";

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
const COLORS = () => [L("gLuRed"), L("gLuGreen"), L("gLuYellow"), L("gLuBlue")];
const MAX = 56;
const absIdx = (p, s) => (START[p] + s) % 52;

function pathCenter(abs) {
  const [c, r] = PATH[abs];
  return [((c + 0.5) / 15) * 100, ((r + 0.5) / 15) * 100];
}

export function startLudo({ status, board, controls, legend }) {
  const steps = [[-1, -1, -1, -1], [-1, -1, -1, -1], [-1, -1, -1, -1], [-1, -1, -1, -1]];
  let turn = 0;
  let sixStreak = 0;
  let over = false;
  let awaiting = null;
  let busy = false;
  let timer = null;

  clearBoard(board);
  board.className = "game-board ludo3-board";

  /* ─── ساخت تخته ─── */
  const bases = [
    { r: "1 / 7", c: "1 / 7", cls: "base-p0" },
    { r: "1 / 7", c: "10 / 16", cls: "base-p1" },
    { r: "10 / 16", c: "10 / 16", cls: "base-p2" },
    { r: "10 / 16", c: "1 / 7", cls: "base-p3" },
  ];
  /* v0.7.5: مرکزِ دقیقِ هر چرخشِ خانه (درصدِ تخته) — مهره دقیقاً داخلِ دایره می‌نشیند */
  const slotPos = [];   // slotPos[p][k] = {x, y} درصد
  bases.forEach((b, p) => {
    const d = document.createElement("div");
    d.className = `ludo3-base ${b.cls}`;
    d.style.gridRow = b.r;
    d.style.gridColumn = b.c;
    d.innerHTML = `<span class="ludo3-base-frame"></span>`;
    slotPos.push([]);
    for (let k = 0; k < 4; k++) {
      const slot = document.createElement("span");
      slot.className = "ludo3-slot";
      slot.style.top = `${(k % 2 === 0 ? 22 : 60)}%`;
      slot.style.left = `${(k < 2 ? 22 : 60)}%`;
      d.appendChild(slot);
      slotPos[p].push(slot);
    }
    board.appendChild(d);
  });
  // پس از چیدمانِ DOM: مرکزِ واقعیِ هر slot بر حسب درصدِ تخته
  const br = board.getBoundingClientRect();
  slotPos.forEach((arr) => arr.forEach((el, k) => {
    const r = el.getBoundingClientRect();
    arr[k] = {
      x: ((r.left + r.width / 2 - br.left) / br.width) * 100,
      y: ((r.top + r.height / 2 - br.top) / br.height) * 100,
    };
  }));
  for (let i = 0; i < 52; i++) {
    const [c, r] = PATH[i];
    const d = document.createElement("div");
    d.className = "ludo3-cell";
    d.style.gridRowStart = r + 1;
    d.style.gridColumnStart = c + 1;
    const si = START.indexOf(i);
    if (si >= 0) {
      d.classList.add(`start-p${si}`, "safe");
      d.innerHTML = `<span class="cell-star">★</span><span class="cell-arrow a${si}">➜</span>`;
    }
    board.appendChild(d);
  }
  HOME.forEach((col, p) => {
    col.forEach(([c, r], k) => {
      const d = document.createElement("div");
      d.className = `ludo3-cell home-p${p}`;
      d.style.gridRowStart = r + 1;
      d.style.gridColumnStart = c + 1;
      d.innerHTML = `<span class="home-dot" style="opacity:${(k + 1) / 5.5}"></span>`;
      board.appendChild(d);
    });
  });
  const goal = document.createElement("div");
  goal.className = "ludo3-goal";
  goal.style.gridRow = "8 / 9";
  goal.style.gridColumn = "8 / 9";
  goal.innerHTML = `<span class="g-tri t0"></span><span class="g-tri t1"></span><span class="g-tri t2"></span><span class="g-tri t3"></span><span class="g-star">★</span>`;
  board.appendChild(goal);

  /* ─── مهره‌ها ─── */
  const tokEls = [];
  for (let p = 0; p < 4; p++) {
    for (let i = 0; i < 4; i++) {
      const t = document.createElement("div");
      t.className = `ludo3-token p${p}` + (p === 0 ? " me" : "");
      t.title = p === 0 ? L("gLuYourToken") : L("gLuAiToken", { v: COLORS()[p] });
      t.innerHTML = `<span class="tok-ring"></span>${p === 0 ? `<span class="tok-star">★</span>` : ""}`;
      board.appendChild(t);
      tokEls.push(t);
    }
  }

  function placeTokens() {
    const spots = {};
    for (let p = 0; p < 4; p++) {
      for (let i = 0; i < 4; i++) {
        const step = steps[p][i];
        let x, y;
        if (step === -1) {
          const sp = slotPos[p][i];           // v0.7.5: مرکزِ دقیقِ دایرهٔ خانه
          x = sp.x; y = sp.y;
        } else if (step === 56) {
          const off = spots["G"] || 0; spots["G"] = off + 1;
          x = 50 + (off % 2 === 0 ? -4 : 4);
          y = 50 + (off < 2 ? -4 : 4);
        } else if (step === EXIT_STEP) {
          const abs = (START[p] - 1 + 52) % 52;
          const key = `P${abs}`;
          const off = spots[key] || 0; spots[key] = off + 1;
          [x, y] = pathCenter(abs);
          x += off * 2.6 - 2.6; y -= off * 2.6;
        } else if (step >= 51) {
          const [c, r] = HOME[p][step - 51];
          [x, y] = [((c + 0.5) / 15) * 100, ((r + 0.5) / 15) * 100];
        } else {
          [x, y] = pathCenter(absIdx(p, step));
          const key = `P${absIdx(p, step)}`;
          const off = spots[key] || 0; spots[key] = off + 1;
          x += off * 2.6 - 2.6;
          y -= off * 2.6;
        }
        const el = tokEls[p * 4 + i];
        el.style.left = `${x}%`;
        el.style.top = `${y}%`;
        el.style.transform = "translate(-50%,-50%)";
        el.style.transitionDuration = ".16s";
      }
    }
  }

  /* ─── منطق ─── */
  function movable(p, dice) {
    const out = [];
    for (let i = 0; i < 4; i++) {
      const s = steps[p][i];
      if (s === -1 && dice === 6) out.push({ i, kind: "exit" });
      else if (s === EXIT_STEP && dice > 0) out.push({ i, kind: "move" });   // v0.7.4: از خانهٔ پیش از شروع با هر تاس
      else if (s >= 0 && s < 56 && s + dice <= 56) out.push({ i, kind: s + dice === 56 ? "goal" : "move" });
    }
    return out;
  }

  /* v0.7.4: خروجِ مهره از خانه، یک خانه قبل از خانهٔ شروع می‌نشیند (START-1) — قاعدهٔ رایجِ منچِ ایرانی */
  const EXIT_STEP = -2;

  function captures(p, i, dice) {
    const s = steps[p][i];
    if (s === -1) return false;
    if (s === EXIT_STEP) {
      const t0 = (START[p] - 1 + 52) % 52;
      if (START.includes(t0)) return false;
      for (let q = 0; q < 4; q++) {
        if (q === p) continue;
        for (let j = 0; j < 4; j++) {
          const sj = steps[q][j];
          if (sj >= 0 && sj <= 50 && absIdx(q, sj) === t0) return true;
        }
      }
      return false;
    }
    if (s + dice > 50) return false;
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

  function tokenSpotXY(p, i, step) {
    if (step === -1) {
      const sp = slotPos[p][i];               // v0.7.5
      return [sp.x, sp.y];
    }
    if (step === EXIT_STEP) {
      // خانهٔ یک‌قدم‌قبلِ شروع: ENDِ مسیرِ این بازیکن (آخرین خانهٔ مشترکِ پیش از START)
      const abs = (START[p] - 1 + 52) % 52;
      return pathCenter(abs);
    }
    if (step === 56) return [50, 50];
    if (step >= 51) {
      const [c, r] = HOME[p][step - 51];
      return [((c + 0.5) / 15) * 100, ((r + 0.5) / 15) * 100];
    }
    return pathCenter(absIdx(p, step));
  }

  async function animateMove(p, i, dice) {
    const el = tokEls[p * 4 + i];
    el.classList.add("moving");
    const from = steps[p][i];
    const path = [];
    if (from === -1) path.push(EXIT_STEP);           // v0.7.4: بیرون‌آمدن در خانهٔ پیش از شروع
    else if (from === EXIT_STEP) { for (let s = 0; s <= Math.min(dice, 56); s++) path.push(s); }
    else for (let s = from + 1; s <= Math.min(from + dice, 56); s++) path.push(s);
    for (const s of path) {
      const [x, y] = tokenSpotXY(p, i, s);
      el.style.left = `${x}%`;
      el.style.top = `${y}%`;
      await delay(150);
    }
    el.classList.remove("moving");
    steps[p][i] = path[path.length - 1];
    let captured = false;
    const ns = steps[p][i];
    if (ns === EXIT_STEP) {
      const t0 = (START[p] - 1 + 52) % 52;
      if (!START.includes(t0)) {
        for (let q = 0; q < 4; q++) {
          if (q === p) continue;
          for (let j = 0; j < 4; j++) {
            const sj = steps[q][j];
            if (sj >= 0 && sj <= 50 && absIdx(q, sj) === t0) {
              steps[q][j] = -1; captured = true;
              const cel = tokEls[q * 4 + j];
              cel.classList.add("captured");
              const csp = slotPos[q][j];      // v0.7.5: بازگشت به مرکزِ دایرهٔ خانه
              cel.style.left = `${csp.x}%`;
              cel.style.top = `${csp.y}%`;
              setTimeout(() => cel.classList.remove("captured"), 500);
            }
          }
        }
      }
    }
    if (ns >= 0 && ns <= 50) {
      const target = absIdx(p, ns);
      if (!START.includes(target)) {
        for (let q = 0; q < 4; q++) {
          if (q === p) continue;
          for (let j = 0; j < 4; j++) {
            const sj = steps[q][j];
            if (sj >= 0 && sj <= 50 && absIdx(q, sj) === target) {
              steps[q][j] = -1;
              captured = true;
              const cel = tokEls[q * 4 + j];
              cel.classList.add("captured");
              const csp = slotPos[q][j];      // v0.7.5: بازگشت به مرکزِ دایرهٔ خانه
              cel.style.left = `${csp.x}%`;
              cel.style.top = `${csp.y}%`;
              setTimeout(() => cel.classList.remove("captured"), 500);
            }
          }
        }
      }
    }
    return captured;
  }

  const nameOf = (p) => (p === 0 ? L("gLuYouRed") : L("gLuCpuRed", { v: COLORS()[p] }));

  function drawLegend() {
    renderLegend(legend, [0, 1, 2, 3].map((p) => ({
      name: `${COLORS()[p]} · ${D(steps[p].filter((s) => s === 56).length)}/${D(4)}`,
      cls: `pl-${["red", "green", "yellow", "blue"][p]}`,
      me: p === 0, turn: p === turn && !over,
    })));
  }

  const chip = (v) => `<span class="ludo2-chip">${dieHTML(v)}</span>`;

  function setTurnRing() {
    board.classList.remove("turn-p0", "turn-p1", "turn-p2", "turn-p3");
    if (!over) board.classList.add(`turn-p${turn}`);
  }

  function update(msg, rollable) {
    status.innerHTML = `<span class="gs-msg">${msg}</span>`;
    drawLegend();
    setTurnRing();
    controls.innerHTML = "";
    if (over) {
      const btn = document.createElement("button");
      btn.className = "primary-btn";
      btn.textContent = L("gLuPlayAgain");
      btn.onclick = () => startLudo({ status, board, controls, legend });
      controls.appendChild(btn);
      return;
    }
    if (rollable) {
      const btn = document.createElement("button");
      btn.className = "primary-btn dice-btn";
      btn.innerHTML = `<span class="dice-ico">🎲</span> ${L("gRoll")}`;
      btn.onclick = userRoll;
      controls.appendChild(btn);
    }
    if (awaiting) {
      controls.appendChild(Object.assign(document.createElement("span"), {
        className: "game-hint", textContent: L("gLuPick"),
      }));
    }
  }

  function finishCheck(p) {
    if (steps[p].every((s) => s === 56)) {
      over = true;
      placeTokens();
      board.classList.remove("turn-p0", "turn-p1", "turn-p2", "turn-p3");
      board.classList.add("winner-p" + p);
      update(p === 0 ? L("gLuWin") : L("gLuLose", { v: nameOf(p) }));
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
      if (s === EXIT_STEP && cap) sc += 30;
      else if (s + dice >= 51) sc += 40;
      if (s >= 0 && s !== EXIT_STEP && s + dice <= 50 && START.includes(absIdx(p, s + dice))) sc += 12;
      sc += s < 0 ? 0 : (s === EXIT_STEP ? 0 : s);
      if (sc > bestScore) { bestScore = sc; best = { ...m, cap }; }
    }
    return best;
  }

  async function doMove(p, i, dice, cap) {
    busy = true;
    cap = await animateMove(p, i, dice);
    const s = steps[p][i];
    const where = s === 56 ? L("gLuGoal") : s === EXIT_STEP ? L("gLuExit") : s >= 51 ? L("gLuHomeCol") : cap ? L("gLuCap") : "";
    placeTokens();
    busy = false;
    if (finishCheck(p)) return;
    const again = dice === 6 || cap;
    if (again) {
      update(`${nameOf(p)}: ${chip(dice)} ${where} ${L("gLuAgain")}`);
      if (p === 0) setTimeout(() => update(L("gLuYourRoll"), true), 750);
      else timer = setTimeout(aiRoll, 950);
      return;
    }
    update(`${nameOf(p)}: ${chip(dice)} ${where}`);
    setTimeout(() => {
      turn = (p + 1) % 4;
      if (turn === 0) update(L("gLuYourRoll"), true);
      else aiTurn();
    }, 950);
  }

  async function userRoll() {
    if (over || turn !== 0 || awaiting || busy) return;
    const v = rollDie();
    sixStreak = v === 6 ? sixStreak + 1 : 0;
    if (sixStreak === 3) {
      sixStreak = 0;
      update(L("gLuThreeSix"));
      setTimeout(nextTurn, 950);
      return;
    }
    const moves = movable(0, v);
    if (!moves.length) {
      update(`${chip(v)} ${L("gLuNoMove")}${v === 6 ? L("gLuRollAgain") : ""}`);
      if (v === 6) setTimeout(userRoll, 950);
      else setTimeout(() => { turn = 1; aiTurn(); }, 1150);
      return;
    }
    if (moves.length === 1 || !moves.some((m) => captures(0, m.i, v))) {
      const m = bestMove(0, v, moves);
      doMove(0, m.i, v, m.cap);
      return;
    }
    awaiting = { dice: v, moves };
    update(`${chip(v)} ${L("gLuPick")}`);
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
    if (turn === 0) update(L("gLuYourRoll"), true);
    else aiTurn();
  }

  function aiTurn() {
    update(L("gLuAiTurn", { v: nameOf(turn) }));
    timer = setTimeout(aiRoll, 850);
  }

  async function aiRoll() {
    if (over) return;
    const p = turn;
    const v = rollDie();
    sixStreak = v === 6 ? sixStreak + 1 : 0;
    if (sixStreak === 3) {
      sixStreak = 0;
      update(L("gLuAiThreeSix", { v: nameOf(p) }));
      setTimeout(nextTurn, 850);
      return;
    }
    const moves = movable(p, v);
    if (!moves.length) {
      update(`${nameOf(p)}: ${chip(v)} ${L("gLuAiNoMove", { v: "" })}`);
      if (v === 6) timer = setTimeout(aiRoll, 850);
      else setTimeout(nextTurn, 850);
      return;
    }
    const m = bestMove(p, v, moves);
    doMove(p, m.i, v, m.cap);
  }

  placeTokens();
  update(L("gLuStart"), true);
  return () => { clearTimeout(timer); };
}
