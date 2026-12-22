// ═══ کلندی — تخته نرد v0.7 (بازطراحی حرفه‌ای) ═══
// تختهٔ چوبی با فیلتِ سبز، شمارهٔ خانه‌ها، مهره‌های سه‌بعدی، تاسِ متحرک،
// تختِ خانه‌کردن، پیپِ شمار، پرتابِ آغازین برای تعیینِ شروع‌کننده.
// قواعد: ورود از بار، زدن مهرهٔ تنها، خانه‌کردن با تاسِ دقیق/بالاتر، جفت‌ها ۴ حرکت.
// هوش مصنوعی: جست‌وجوی توالی حرکت‌ها با ارزیابی (زدن، خانه‌سازی، امنیت، خروج).

import { renderLegend, clearBoard, rollDie, delay } from "./ui.js";
import { L, D } from "../i18n.js";

const HOME_LO = 0, HOME_HI = 5;        // خانهٔ سفید (کاربر)
const AI_HOME_LO = 18, AI_HOME_HI = 23; // خانهٔ تیره (کامپیوتر)

function initialState() {
  const pts = Array(24).fill(null);
  const put = (i, n, o) => { pts[i] = { n, o }; };
  put(23, 2, 0); put(12, 5, 0); put(7, 3, 0); put(5, 5, 0);   // سفید
  put(0, 2, 1); put(11, 5, 1); put(16, 3, 1); put(18, 5, 1);  // تیره
  return { pts, bar: [0, 0], off: [0, 0] };
}

const clone = (s) => ({ pts: s.pts.map((p) => (p ? { ...p } : null)), bar: [...s.bar], off: [...s.off] });

function enterPoint(player, die) {
  return player === 0 ? 24 - die : die - 1;
}

function allHome(s, player) {
  if (s.bar[player] > 0) return false;
  const [lo, hi] = player === 0 ? [HOME_LO, HOME_HI] : [AI_HOME_LO, AI_HOME_HI];
  for (let i = 0; i < 24; i++) {
    const p = s.pts[i];
    if (p && p.o === player && (i < lo || i > hi)) return false;
  }
  return true;
}

function furthestHome(s, player) {
  if (player === 0) {
    for (let i = HOME_HI; i >= HOME_LO; i--) if (s.pts[i] && s.pts[i].o === 0) return i;
  } else {
    for (let i = AI_HOME_LO; i <= AI_HOME_HI; i++) if (s.pts[i] && s.pts[i].o === 1) return i;
  }
  return -1;
}

/** حرکت‌های مجاز برای یک تاس */
function legalMoves(s, player, die) {
  const out = [];
  const opp = 1 - player;
  const dir = player === 0 ? -1 : 1;
  const blocked = (j) => s.pts[j] && s.pts[j].o === opp && s.pts[j].n >= 2;
  const canBear = allHome(s, player);

  if (s.bar[player] > 0) {
    const j = enterPoint(player, die);
    if (!blocked(j)) out.push({ from: "bar", to: j, die });
    return out;
  }
  for (let i = 0; i < 24; i++) {
    const p = s.pts[i];
    if (!p || p.o !== player) continue;
    const j = i + dir * die;
    if (j >= 0 && j < 24) {
      if (!blocked(j)) out.push({ from: i, to: j, die });
    } else if (canBear) {
      const exact = player === 0 ? i - die === -1 : i + die === 24;
      const over = player === 0 ? i - die < -1 : i + die > 23;
      if (exact || (over && furthestHome(s, player) === i)) out.push({ from: i, to: "off", die });
    }
  }
  return out;
}

function applyMove(s, player, m) {
  if (m.from === "bar") s.bar[player]--;
  else {
    const p = s.pts[m.from];
    p.n--;
    if (p.n === 0) s.pts[m.from] = null;
  }
  if (m.to === "off") {
    s.off[player]++;
  } else {
    const opp = 1 - player;
    const d = s.pts[m.to];
    if (d && d.o === opp && d.n === 1) {
      s.bar[opp]++;
      s.pts[m.to] = { n: 1, o: player };
    } else if (d) d.n++;
    else s.pts[m.to] = { n: 1, o: player };
  }
}

function pipCount(s, player) {
  let pip = s.bar[player] * 25;
  for (let i = 0; i < 24; i++) {
    const p = s.pts[i];
    if (p && p.o === player) pip += (player === 0 ? i + 1 : 24 - i) * p.n;
  }
  return pip;
}

function scoreState(s, player) {
  const opp = 1 - player;
  let score = 0;
  score += s.bar[opp] * 16;
  score += s.off[player] * 20;
  score += (pipCount(s, opp) - pipCount(s, player)) * 0.45;
  let blots = 0, points = 0;
  for (let i = 0; i < 24; i++) {
    const p = s.pts[i];
    if (p && p.o === player) {
      if (p.n === 1) blots++;
      else if (p.n >= 2) points++;
    }
  }
  score += points * 3.2 - blots * 5.5;
  return score;
}

let nodes = 0;
function bestSequence(s, player, dice) {
  nodes = 0;
  let best = null, bestScore = -Infinity;
  const rec = (st, rem, seq) => {
    if (nodes++ > 22000) return;
    const uniq = [...new Set(rem)];
    const moves = uniq.flatMap((d) => legalMoves(st, player, d));
    if (!moves.length || !rem.length) {
      const sc = scoreState(st, player);
      if (sc > bestScore) { bestScore = sc; best = { seq: [...seq], end: st }; }
      return;
    }
    for (const m of moves) {
      const st2 = clone(st);
      applyMove(st2, player, m);
      const idx = rem.indexOf(m.die);
      rec(st2, [...rem.slice(0, idx), ...rem.slice(idx + 1)], [...seq, m]);
    }
  };
  rec(clone(s), [...dice], []);
  return best || { seq: [], end: clone(s) };
}

/* ─── رابط کاربری — تختهٔ حرفه‌ای ─── */

const CELL_OF = (i) => {
  // نگاشت نقطه → (سطر، ستون 1-14) — ستون ۷ بار، ستون ۱۴ تختِ خانه‌کردن
  if (i >= 12 && i <= 17) return { row: 0, col: i - 11 };       // 12..17 بالا-چپ
  if (i >= 18) return { row: 0, col: i - 10 };                  // 18..23 بالا-راست
  if (i >= 6 && i <= 11) return { row: 1, col: 12 - i };        // 11..6 پایین-چپ
  return { row: 1, col: 13 - i };                               // 5..0 پایین-راست
};

const POINT_NUM = (i) => i + 1; // شمارهٔ استاندارد خانه‌ها (۱ تا ۲۴)

export function startBackgammon({ status, board, controls, legend }) {
  let s = initialState();
  let dice = [];          // تاس‌های باقی‌ماندهٔ نوبت
  let rolled = [];        // همهٔ تاس‌ها برای نمایش
  let sel = null;         // { from: i | "bar" }
  let hints = [];         // حرکت‌های مجاز از انتخاب فعلی
  let undoStack = [];
  let busy = false;
  let over = false;
  let aiActive = false;
  let timer = null;
  let lastMove = null;    // { from, to } برای برجسته‌سازی
  let statusMsg = "";
  let opening = true;     // پرتابِ تعیینِ شروع

  clearBoard(board);

  function drawLegend() {
    renderLegend(legend, [
      { name: L("gBgYouWhite"), cls: "pl-white", me: true, turn: !busy && !over && !aiActive && rolled.length > 0 },
      { name: L("gBgCpuBlack"), cls: "pl-black", me: false, turn: aiActive && !over },
    ]);
  }

  function pointHTML(i) {
    const { row, col } = CELL_OF(i);
    const p = s.pts[i];
    const triCls = row === 0 ? "tri-down" : "tri-up";
    const alt = (col % 2 === 1) !== (row === 1);
    let stack = "";
    if (p) {
      const shown = Math.min(p.n, 5);
      for (let k = 0; k < shown; k++) {
        const posStyle = row === 0 ? `top:${k * 16}%` : `bottom:${k * 16}%`;
        stack += `<span class="bg2-chk p${p.o}" style="${posStyle}"></span>`;
      }
      if (p.n > 5) stack += `<b class="bg2-count" style="${row === 0 ? "top:66%" : "bottom:66%"}">${D(p.n)}</b>`;
    }
    const isSel = p && p.o === 0 && sel?.from === i;
    const isHint = hints.some((h) => h.to === i);
    const isLast = lastMove && (lastMove.to === i || lastMove.from === i);
    return `<div class="bg2-point ${row === 0 ? "top" : "bottom"} ${alt ? "alt" : ""} ${isSel ? "sel" : ""} ${isHint ? "hint" : ""} ${isLast ? "last" : ""}"
      data-point="${i}" style="grid-row:${row + 1};grid-column:${col}">
      <span class="bg2-num">${D(POINT_NUM(i))}</span>
      <span class="bg2-tri ${triCls} ${alt ? "a" : "b"}"></span>
      ${stack}
      ${isHint ? '<i class="bg2-hint-dot"></i>' : ""}
    </div>`;
  }

  function diceHTML() {
    if (!rolled.length) return "";
    const cls = opening ? "open" : "";
    return `<span class="bg2-dice">${rolled.map((d, k) =>
      `<span class="die ${cls} ${k < rolled.length - dice.length ? "used" : ""}" data-v="${d}"><b>${dotsHTML(d)}</b></span>`).join("")}</span>`;
  }
  function dotsHTML(v) {
    const dots = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
    return Array.from({ length: 9 }, (_, i) => `<i class="${dots[v].includes(i + 1) ? "d on" : "d"}"></i>`).join("");
  }

  function render() {
    let html = "";
    for (let i = 0; i < 24; i++) html += pointHTML(i);
    // بار (ستون ۷)
    const offHint = hints.some((h) => h.to === "off");
    html += `<div class="bg2-bar" data-point="bar">
      <span class="bg2-bar-cap">${L("gBgBar")}</span>
      ${s.bar[1] > 0 ? `<span class="bg2-chk p1" style="top:12%"><b>${s.bar[1] > 1 ? D(s.bar[1]) : ""}</b></span>` : ""}
      ${s.bar[0] > 0 ? `<span class="bg2-chk p0" style="bottom:12%"><b>${s.bar[0] > 1 ? D(s.bar[0]) : ""}</b></span>` : ""}
    </div>`;
    // تختِ خانه‌کردن (ستون ۱۴)
    html += `<div class="bg2-off">
      <div class="bg2-off-half top${aiActive && hints.some((h) => h.to === "off") ? " hint" : ""}">
        <b>${L("gBgBlack")}</b><span class="bg2-off-stack">${D(s.off[1])}</span>
      </div>
      <div class="bg2-off-half bottom ${offHint ? "hint" : ""}" data-point="off">
        <b>${L("gBgWhite")}</b><span class="bg2-off-stack">${D(s.off[0])}</span>
      </div>
    </div>`;
    board.className = "game-board bg2-board";
    board.innerHTML = html;

    const pip = `<span class="bg2-pip">${L("gBgPip", { a: D(pipCount(s, 0)), b: D(pipCount(s, 1)) })}</span>`;
    status.innerHTML = `<span class="gs-msg">${statusMsg}</span>${diceHTML()}${pip}`;
    drawLegend();
  }

  function controlsHTML() {
    controls.innerHTML = "";
    if (over) {
      const btn = document.createElement("button");
      btn.className = "primary-btn";
      btn.textContent = L("gBgPlayAgain");
      btn.onclick = () => startBackgammon({ status, board, controls, legend });
      controls.appendChild(btn);
      return;
    }
    if (undoStack.length && !aiActive) {
      const u = document.createElement("button");
      u.className = "ghost-btn";
      u.textContent = L("gBgUndo");
      u.onclick = () => {
        const prev = undoStack.pop();
        s = prev.s; dice = prev.dice; sel = null; hints = []; lastMove = null;
        render(); turnContinue();
      };
      controls.appendChild(u);
    }
    if (!aiActive && rolled.length === 0 && !opening) {
      const b = document.createElement("button");
      b.className = "primary-btn dice-btn";
      b.innerHTML = `<span class="dice-ico">🎲</span> ${L("gRoll")}`;
      b.onclick = userRoll;
      controls.appendChild(b);
    }
  }

  function anyMove(player, rem) {
    return [...new Set(rem)].some((d) => legalMoves(s, player, d).length);
  }

  async function rollDiceAnim(finalA, finalB) {
    // چرخشِ تصویریِ تاس‌ها
    rolled = [finalA, finalB];
    const el = board.querySelector(".bg2-dice");
    if (el) el.classList.add("spin");
    render();
    await delay(430);
    if (el) el.classList.remove("spin");
  }

  /* ── پرتابِ آغازین: هر طرف یک تاس؛ بزرگ‌تر شروع می‌کند و همان دو تاس را بازی می‌کند ── */
  async function openingRoll() {
    statusMsg = L("gBgOpening");
    render();
    await delay(900);
    let a, b;
    do {
      a = rollDie(); b = rollDie();
      rolled = [a, b];
      statusMsg = L("gBgOpeningYou", { a: D(a), b: D(b) });
      render();
      await delay(950);
      if (a === b) {
        statusMsg = L("gBgOpeningWin", { v: "—" });
        render();
        await delay(800);
      }
    } while (a === b);
    opening = false;
    dice = [a, b];
    rolled = [a, b];
    undoStack = [];
    if (a > b) {
      statusMsg = `${L("gYou")} ▸ ${L("gBgRolled", { a: D(a), b: D(b), extra: "" })}`;
      if (!anyMove(0, dice)) {
        statusMsg = L("gBgNoMove");
        render();
        await delay(1100);
        return aiTurn();
      }
      render(); controlsHTML();
    } else {
      statusMsg = `${L("gCpu")} ▸ ${L("gBgAiRolled", { a: D(a), b: D(b), extra: "" })}`;
      await delay(700);
      aiTurn({ preset: [a, b] });
    }
  }

  async function userRoll() {
    if (busy || over || rolled.length) return;
    const d1 = rollDie(), d2 = rollDie();
    dice = d1 === d2 ? [d1, d1, d1, d1] : [d1, d2];
    rolled = [...dice];
    undoStack = [];
    sel = null; hints = []; lastMove = null;
    await rollDiceAnim(d1, d2);
    statusMsg = L("gBgRolled", { a: D(d1), b: D(d2), extra: d1 === d2 ? L("gBgDoubles") : "" });
    if (!anyMove(0, dice)) {
      statusMsg = L("gBgNoMove");
      render(); controlsHTML();
      await delay(1100);
      return aiTurn();
    }
    render(); controlsHTML();
  }

  function turnContinue() {
    if (s.off[0] === 15) {
      over = true;
      statusMsg = L("gBgWin");
      aiActive = false; busy = false;
      render(); controlsHTML();
      return;
    }
    if (over) return;
    if (!dice.length || !anyMove(0, dice)) {
      statusMsg = !dice.length ? L("gBgDone") : L("gBgNoMoves");
      render(); controlsHTML();
      setTimeout(() => aiTurn(), 900);
    } else {
      render(); controlsHTML();
    }
  }

  function destFor(from) {
    const uniq = [...new Set(dice)];
    const out = [];
    for (const d of uniq) {
      for (const m of legalMoves(s, 0, d)) {
        if (m.from === from && !out.some((x) => x.to === m.to)) out.push(m);
      }
    }
    return out;
  }

  function userMove(m) {
    undoStack.push({ s: clone(s), dice: [...dice] });
    applyMove(s, 0, m);
    lastMove = { from: m.from, to: m.to };
    const idx = dice.indexOf(m.die);
    dice.splice(idx, 1);
    sel = null; hints = [];
    statusMsg = m.to === "off" ? L("gBgOff") : L("gBgMoved");
    turnContinue();
  }

  board.onclick = (e) => {
    if (busy || over || aiActive || !rolled.length) return;
    const el = e.target.closest("[data-point]");
    if (!el) return;
    const key = el.dataset.point;
    if (key === "bar") {
      if (s.bar[0] > 0) {
        sel = { from: "bar" };
        hints = destFor("bar");
        render();
      }
      return;
    }
    if (key === "off") {
      const m = hints.find((h) => h.to === "off");
      if (m) userMove(m);
      return;
    }
    const i = +key;
    const m = hints.find((h) => h.to === i);
    if (m) return userMove(m);
    const p = s.pts[i];
    if (p && p.o === 0) {
      sel = { from: i };
      hints = destFor(i);
      render();
    } else if (sel) {
      sel = null; hints = [];
      render();
    }
  };

  async function aiTurn({ preset } = {}) {
    aiActive = true;
    busy = true;
    sel = null; hints = []; lastMove = null;
    let d1, d2;
    if (preset) { [d1, d2] = preset; }
    else { d1 = rollDie(); d2 = rollDie(); }
    dice = d1 === d2 ? [d1, d1, d1, d1] : [d1, d2];
    rolled = [...dice];
    await rollDiceAnim(d1, d2);
    statusMsg = L("gBgAiRolled", { a: D(d1), b: D(d2), extra: d1 === d2 ? L("gAiDoubles") : "" });
    render();
    if (!anyMove(1, dice)) {
      statusMsg = L("gBgAiNoMove");
      render();
      await delay(900);
      aiActive = false; busy = false;
      rolled = [];
      statusMsg = L("gBgYourTurn");
      render(); controlsHTML();
      return;
    }
    await delay(650);
    const { seq } = bestSequence(s, 1, dice);
    for (const m of seq) {
      applyMove(s, 1, m);
      lastMove = { from: m.from, to: m.to };
      const idx = dice.indexOf(m.die);
      dice.splice(idx, 1);
      statusMsg = m.to === "off" ? "🤖 " + L("gBgAiOff") : m.from === "bar" ? "🤖 " + L("gBgAiBar") : "🤖 " + L("gBgAiMove");
      render();
      await delay(640);
    }
    lastMove = null;
    aiActive = false;
    busy = false;
    rolled = [];
    if (s.off[1] === 15) {
      over = true;
      statusMsg = L("gBgAiDone");
      render(); controlsHTML();
      return;
    }
    statusMsg = L("gBgYourTurn");
    render(); controlsHTML();
  }

  statusMsg = L("gBgYourTurn");
  render();
  controlsHTML();
  drawLegend();
  openingRoll();

  return () => { clearTimeout(timer); };
}
