// ═══ کلندی — دوز v0.7 (بازطراحی کامل) ═══
// رفعِ مشکلِ تغییرِ اندازهٔ خانه‌ها: شبکهٔ ۳×۳ کاملاً ثابت (aspect-ratio).
// خطوطِ کشیده‌شده مثل بازیِ کاغذی، مهره‌های ⨯ و ⭕ با انیمیشنِ ترسیم،
// خطِ پیروزیِ برش‌دهنده، پیش‌نمایشِ محوِ هاور، امتیازِ جلسه.
// کامپیوتر minimax کامل با ۲۵٪ خطای دوستانه. دو‌زبانه (fa/en).

import { renderLegend, clearBoard, delay } from "./ui.js";
import { L, D } from "../i18n.js";

const WINS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];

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

/** مرکز خانهٔ i برای خطِ پیروزی (۱۰۰×۱۰۰) */
const CELL_C = [
  [16.7, 16.7], [50, 16.7], [83.3, 16.7],
  [16.7, 50], [50, 50], [83.3, 50],
  [16.7, 83.3], [50, 83.3], [83.3, 83.3],
];

export function startTTT({ status, board, controls, legend }) {
  let b = Array(9).fill(null);
  let score = { w: 0, l: 0, d: 0 };
  let busy = false;
  let over = false;

  clearBoard(board);

  function drawLegend() {
    renderLegend(legend, [
      { name: L("gTtYou"), cls: "pl-x", me: true, turn: !over && !busy },
      { name: L("gTtAi"), cls: "pl-o", me: false, turn: busy && !over },
    ]);
  }

  function winLineHTML(w) {
    if (!w || !w.line.length) return "";
    const [a, c] = [w.line[0], w.line[2]];
    const [x1, y1] = CELL_C[a];
    const [x2, y2] = CELL_C[c];
    return `<svg class="ttt3-winline" viewBox="0 0 100 100" preserveAspectRatio="none">
      <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>
    </svg>`;
  }

  function draw() {
    const w = winner(b);
    board.className = "game-board ttt3-board";
    board.innerHTML = b.map((v, i) => {
      const winCell = w && w.line.includes(i);
      return `<button class="ttt3-cell ${v || ""} ${winCell ? "win" : ""}" data-i="${i}" ${v || busy || over ? "disabled" : ""}>
        ${v === "X" ? X_SVG : v === "O" ? O_SVG : `<span class="ttt3-ghost" data-ghost="${i}"></span>`}
      </button>`;
    }).join("") + winLineHTML(w);
  }

  function update(msg) {
    status.innerHTML = `<span class="gs-msg">${msg}</span>
      <span class="ttt2-score">
        <b class="sc-x">⨯ ${D(score.w)}</b><b class="sc-d">${D(score.d)}</b><b class="sc-o">⭕ ${D(score.l)}</b>
      </span>`;
    controls.innerHTML = "";
    const btn = document.createElement("button");
    btn.className = "primary-btn";
    btn.textContent = L("gNewRound");
    btn.onclick = () => { b = Array(9).fill(null); over = false; busy = false; draw(); drawLegend(); update(L("gTtYourTurn")); };
    controls.appendChild(btn);
  }

  function finish(w) {
    over = true;
    draw();
    if (w.who === "X") { score.w++; update(L("gTtYouWin")); }
    else if (w.who === "O") { score.l++; update(L("gTtAiWin")); }
    else { score.d++; update(L("gTtDraw")); }
    drawLegend();
  }

  async function aiMove() {
    busy = true;
    update(L("gTtThinking"));
    drawLegend();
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
    update(L("gTtYourTurn"));
  }

  board.onclick = (e) => {
    const cell = e.target.closest(".ttt3-cell");
    if (!cell || busy || over || b[+cell.dataset.i]) return;
    b[+cell.dataset.i] = "X";
    draw();
    const w = winner(b);
    if (w) return finish(w);
    drawLegend();
    aiMove();
  };

  // پیش‌نمایشِ محو روی هاور
  board.onmouseover = (e) => {
    const cell = e.target.closest(".ttt3-cell");
    if (!cell || busy || over || b[+cell.dataset.i]) return;
    const ghost = cell.querySelector(".ttt3-ghost");
    if (ghost) ghost.className = "ttt3-ghost gx";
  };
  board.onmouseout = (e) => {
    const cell = e.target.closest(".ttt3-cell");
    if (!cell) return;
    const ghost = cell.querySelector(".ttt3-ghost");
    if (ghost) ghost.className = "ttt3-ghost";
  };

  draw();
  drawLegend();
  update(L("gTtYourTurn"));
  return () => {};
}
