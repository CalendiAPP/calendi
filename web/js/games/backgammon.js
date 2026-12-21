// ═══ کلندی — تخته نرد (کاربر سفید vs کامپیوتر تیره) v0.4 ═══
// قواعد: ورود از بار، زدن مهرهٔ تنها، خانه‌کردن با تاسِ دقیق/بالاتر، جفت‌ها ۴ حرکت.
// هوش مصنوعی: جست‌وجوی توالی حرکت‌ها با ارزیابی (زدن، خانه‌سازی، امنیت، خروج).

import { renderLegend, clearBoard, dieHTML, rollDie, delay, faNum } from "./ui.js";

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
  // سفید: بزرگ‌ترین اندیس اشغال‌شده در خانه؛ تیره: کوچک‌ترین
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

/* ─── رابط کاربری ─── */

const CELL_OF = (i) => {
  // نگاشت نقطه → (سطر، ستون 1-14)
  if (i >= 12 && i <= 17) return { row: 0, col: i - 11 };       // 12..17 بالا-چپ
  if (i >= 18) return { row: 0, col: i - 10 };                  // 18..23 بالا-راست
  if (i >= 6 && i <= 11) return { row: 1, col: 12 - i };        // 11..6 پایین-چپ
  return { row: 1, col: 13 - i };                               // 5..0 پایین-راست
};

export function startBackgammon({ status, board, controls, legend }) {
  let s = initialState();
  let dice = [];          // تاس‌های باقی‌ماندهٔ نوبت
  let rolled = [];        // همهٔ تاس‌ها برای نمایش
  let sel = null;         // { from: i | "bar" }
  let hints = [];         // حرکت‌های مجاز از انتخاب فعلی
  let undoStack = [];
  let busy = false;
  let over = false;
  let timer = null;

  clearBoard(board);

  function drawLegend() {
    renderLegend(legend, [
      { name: "شما (سفید)", cls: "pl-white", me: true, turn: !busy && !over && dice.length >= 0 && rolled.length > 0 && !aiTurnNow() },
      { name: "کامپیوتر (تیره)", cls: "pl-black", me: false, turn: aiTurnNow() && !over },
    ]);
  }
  let aiActive = false;
  function aiTurnNow() { return aiActive; }

  function pointHTML(i) {
    const { row, col } = CELL_OF(i);
    const p = s.pts[i];
    const triCls = row === 0 ? "tri-down" : "tri-up";
    const alt = (col % 2 === 1) !== (row === 1);
    let stack = "";
    if (p) {
      const shown = Math.min(p.n, 5);
      for (let k = 0; k < shown; k++) {
        const posStyle = row === 0 ? `top:${k * 17}%` : `bottom:${k * 17}%`;
        stack += `<span class="bg-chk p${p.o} ${k === shown - 1 && p.n > 5 ? "" : ""}" style="${posStyle}">${p.n > 5 && k === shown - 1 ? faNum(p.n) : ""}</span>`;
      }
    }
    const mine = p && p.o === 0;
    return `<div class="bg-point ${row === 0 ? "top" : "bottom"} ${alt ? "alt" : ""} ${mine && sel?.from === i ? "sel" : ""} ${hints.some((h) => h.to === i) ? "hint" : ""}"
      data-point="${i}" style="grid-row:${row + 1};grid-column:${col}">
      <span class="bg-tri ${triCls} ${alt ? "a" : "b"}"></span>${stack}</div>`;
  }

  function render() {
    let html = "";
    for (let i = 0; i < 24; i++) html += pointHTML(i);
    html += `<div class="bg-bar" data-point="bar"><span class="bg-bar-label">بار</span>`;
    for (let o = 0; o < 2; o++) {
      if (s.bar[o] > 0) html += `<span class="bg-chk p${o} ${o === 0 ? "bar-me" : "bar-ai"}">${s.bar[o] > 1 ? faNum(s.bar[o]) : ""}</span>`;
    }
    html += `</div>`;
    const offHint = hints.some((h) => h.to === "off");
    html += `<div class="bg-off"><div class="bg-off-half"><b>تیره</b>${faNum(s.off[1])}</div>
      <div class="bg-off-half ${offHint ? "hint" : ""}" data-point="off"><b>سفید</b>${faNum(s.off[0])}</div></div>`;
    board.className = "game-board bg-board";
    board.innerHTML = html;

    const diceHTML = rolled.map((d, k) =>
      dieHTML(d, k < rolled.length - dice.length ? "used" : "")).join("");
    const pip = `&nbsp;<span class="bg-pip">پیپ شما ${faNum(pipCount(s, 0))} — پیپ کامپیوتر ${faNum(pipCount(s, 1))}</span>`;
    status.innerHTML = (statusMsg || "") + (rolled.length ? `<span class="bg-dice">${diceHTML}</span>` : "") + pip;
    drawLegend();
  }

  let statusMsg = "";

  function controlsHTML() {
    controls.innerHTML = "";
    if (over) {
      const btn = document.createElement("button");
      btn.className = "primary-btn";
      btn.textContent = "بازی دوباره";
      btn.onclick = () => startBackgammon({ status, board, controls, legend });
      controls.appendChild(btn);
      return;
    }
    if (undoStack.length) {
      const u = document.createElement("button");
      u.className = "ghost-btn";
      u.textContent = "↩ واگردِ حرکت";
      u.onclick = () => {
        const prev = undoStack.pop();
        s = prev.s; dice = prev.dice; sel = null; hints = [];
        render(); turnContinue();
      };
      controls.appendChild(u);
    }
    if (!aiActive && rolled.length === 0) {
      const b = document.createElement("button");
      b.className = "primary-btn";
      b.textContent = "🎲 تاس بینداز";
      b.onclick = userRoll;
      controls.appendChild(b);
    }
  }

  function anyMove(player, rem) {
    return [...new Set(rem)].some((d) => legalMoves(s, player, d).length);
  }

  async function userRoll() {
    if (busy || over || rolled.length) return;
    const d1 = rollDie(), d2 = rollDie();
    dice = d1 === d2 ? [d1, d1, d1, d1] : [d1, d2];
    rolled = [...dice];
    undoStack = [];
    sel = null; hints = [];
    statusMsg = `🎲 شما ${faNum(d1)} و ${faNum(d2)}${d1 === d2 ? " (جفت!)" : ""} آوردید`;
    if (!anyMove(0, dice)) {
      render(); controlsHTML();
      statusMsg = "حرکتی ندارید — نوبت رد شد";
      render();
      await delay(1100);
      return aiTurn();
    }
    render(); controlsHTML();
  }

  function turnContinue() {
    if (s.off[0] === 15) {
      over = true;
      statusMsg = "🏆 همهٔ مهره‌های شما خانه شد — شما بردید!";
      aiActive = false; busy = false;
      render(); controlsHTML();
      return;
    }
    if (over) return;
    if (!dice.length || !anyMove(0, dice)) {
      if (!dice.length) statusMsg = "حرکت‌های شما تمام شد";
      else statusMsg = "حرکت دیگری ممکن نیست";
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
    const idx = dice.indexOf(m.die);
    dice.splice(idx, 1);
    sel = null; hints = [];
    statusMsg = m.to === "off" ? "مهره از صفحه خارج شد ✓" : "حرکت شد";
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
    // انتخاب مقصد؟
    const m = hints.find((h) => h.to === i);
    if (m) return userMove(m);
    // انتخاب مهرهٔ خود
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

  async function aiTurn() {
    aiActive = true;
    busy = true;
    sel = null; hints = [];
    const d1 = rollDie(), d2 = rollDie();
    dice = d1 === d2 ? [d1, d1, d1, d1] : [d1, d2];
    rolled = [...dice];
    statusMsg = `🤖 کامپیوتر ${faNum(d1)} و ${faNum(d2)}${d1 === d2 ? " (جفت)" : ""} آورد`;
    render();
    if (!anyMove(1, dice)) {
      statusMsg = "کامپیوتر حرکتی ندارد";
      render();
      await delay(900);
      aiActive = false; busy = false;
      rolled = [];
      statusMsg = "نوبت شما — تاس بیندازید";
      render(); controlsHTML();
      return;
    }
    await delay(600);
    const { seq } = bestSequence(s, 1, dice);
    for (const m of seq) {
      applyMove(s, 1, m);
      const idx = dice.indexOf(m.die);
      dice.splice(idx, 1);
      statusMsg = m.to === "off" ? "🤖 مهره‌اش را خانه کرد" :
        (m.from === "bar" ? "🤖 از بار وارد شد" : "🤖 حرکت کرد");
      render();
      await delay(620);
    }
    aiActive = false; busy = false;
    rolled = [];
    if (s.off[1] === 15) {
      over = true;
      statusMsg = "🤖 کامپیوتر همه را خانه کرد — باختید. دوباره تلاش کنید!";
      render(); controlsHTML();
      return;
    }
    statusMsg = "نوبت شما — تاس بیندازید";
    render(); controlsHTML();
  }

  statusMsg = "نوبت شما — تاس بیندازید (سفید به سمت راستِ پایین می‌رود)";
  render();
  controlsHTML();
  drawLegend();

  return () => { clearTimeout(timer); };
}
