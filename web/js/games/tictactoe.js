// ═══ کلندی — دوز v0.5 (بازطراحی کامل) ═══
// مهره‌های ⨯ و ⭕ با انیمیشنِ کشیده‌شدن، خطِ پیروزی، امتیازِ جلسه.
// کامپیوتر minimax کامل با ۲۵٪ خطای دوستانه.

import { renderLegend, clearBoard, delay } from "./ui.js";

const WINS = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const faNum = (n) => String(n).replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);

const X_SVG = `<svg viewBox="0 0 100 100" class="mark-svg mx">
  <line x1="22" y1="22" x2="78" y2="78"/>
  <line x1="78" y1="22" x2="22" y2="78"/>
</svg>`;
const O_SVG = `<svg viewBox="0 0 100 100" class="mark-svg mo">
  <circle cx="50" cy="50" r="27"/>
</svg>`;

function winner(b) {
  for (const [a, c, d] of WINS) {
    if (b[a] && b[a] === b[c] && b[a] === b[d]) return { who: b[a], line: [a, c, d] };
  }
  return b.every(Boolean) ? { who: "draw", line: [] } : null;
}

function minimax(b, isAi) {
  const w = winner(b);
  if (w) return { score: w.who === "O" ? 10 : w.who === "X" ? -10 : 0 };
  const scores = [];
  for (let i = 0; i < 9; i++) {
    if (b[i]) continue;
    b[i] = isAi ? "O" : "X";
    const r = minimax(b, !isAi);
    b[i] = null;
    scores.push({ i, score: r.score });
  }
  return isAi
    ? scores.reduce((m, x) => (x.score > m.score ? x : m))
    : scores.reduce((m, x) => (x.score < m.score ? x : m));
}

export function startTTT({ status, board, controls, legend }) {
  let b = Array(9).fill(null);
  let score = { w: 0, l: 0, d: 0 };
  let busy = false;
  let over = false;

  clearBoard(board);

  function drawLegend() {
    renderLegend(legend, [
      { name: "شما (⨯)", cls: "pl-x", me: true, turn: !over },
      { name: "کامپیوتر (⭕)", cls: "pl-o", me: false, turn: false },
    ]);
  }

  function draw() {
    board.className = "game-board ttt2-board";
    const w = winner(b);
    board.innerHTML = b.map((v, i) => {
      const winCell = w && w.line.includes(i);
      return `<button class="ttt2-cell ${v || ""} ${winCell ? "win" : ""}" data-i="${i}" ${v || busy || over ? "disabled" : ""}>${v === "X" ? X_SVG : v === "O" ? O_SVG : ""}</button>`;
    }).join("");
  }

  function update(msg) {
    status.innerHTML = `${msg}<span class="ttt2-score">
      <b class="sc-x">⨯ ${faNum(score.w)}</b><b class="sc-d">${faNum(score.d)}</b><b class="sc-o">⭕ ${faNum(score.l)}</b></span>`;
    controls.innerHTML = "";
    const btn = document.createElement("button");
    btn.className = "primary-btn";
    btn.textContent = "دورِ تازه";
    btn.onclick = () => { b = Array(9).fill(null); over = false; busy = false; draw(); drawLegend(); update("نوبت شما — ⨯ در هر خانه بگذارید"); };
    controls.appendChild(btn);
  }

  function finish(w) {
    over = true;
    draw();
    board.classList.add(w.who === "X" ? "x-won" : w.who === "O" ? "o-won" : "drawn");
    if (w.who === "X") { score.w++; update("🏆 خطِ سه‌تاییِ شما کامل شد!"); }
    else if (w.who === "O") { score.l++; update("🤖 کامپیوتر خط زد — دورِ تازه!"); }
    else { score.d++; update("🤝 مساوی — یکی دیگر؟"); }
    drawLegend();
  }

  async function aiMove() {
    busy = true;
    update("کامپیوتر فکر می‌کند…");
    await delay(460);
    const empties = b.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
    let choice;
    const useRandom = empties.length === 9 || Math.random() < 0.25;
    if (useRandom) choice = empties[Math.floor(Math.random() * empties.length)];
    else choice = minimax([...b], true).i;
    b[choice] = "O";
    busy = false;
    draw();
    const w = winner(b);
    if (w) return finish(w);
    drawLegend();
    update("نوبت شما — ⨯ در هر خانه بگذارید");
  }

  board.onclick = (e) => {
    const cell = e.target.closest(".ttt2-cell");
    if (!cell || busy || over || b[+cell.dataset.i]) return;
    b[+cell.dataset.i] = "X";
    draw();
    const w = winner(b);
    if (w) return finish(w);
    drawLegend();
    aiMove();
  };

  draw();
  drawLegend();
  update("نوبت شما — ⨯ در هر خانه بگذارید");
  return () => {};
}
