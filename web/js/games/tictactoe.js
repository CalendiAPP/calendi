// ═══ کلندی — دوز (کاربر ⨯ vs کامپیوتر ⭕) v0.4 ═══
// کامپیوتر با minimax بازی می‌کند ولی گاهی (۲۵٪) اشتباه می‌کند تا بازی دوستانه بماند.

import { renderLegend, clearBoard, delay } from "./ui.js";

const WINS = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const faNum = (n) => String(n).replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);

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

  function drawLegend() {
    renderLegend(legend, [
      { name: "شما (⨯)", cls: "pl-x", me: true, turn: !over },
      { name: "کامپیوتر (⭕)", cls: "pl-o", me: false, turn: false },
    ]);
  }

  function draw() {
    board.className = "game-board ttt-board";
    board.innerHTML = b.map((v, i) =>
      `<button class="ttt-cell ${v || ""} ${over ? "" : "live"}" data-i="${i}" ${v || busy || over ? "disabled" : ""}>${v === "X" ? "✕" : v === "O" ? "◯" : ""}</button>`
    ).join("");
    const w = winner(b);
    if (w && w.line.length) {
      w.line.forEach((i) => board.children[i].classList.add("win"));
    }
  }

  function update(msg) {
    status.innerHTML = `${msg}<span class="ttt-score">برد ${faNum(score.w)} · باخت ${faNum(score.l)} · مساوی ${faNum(score.d)}</span>`;
    controls.innerHTML = "";
    const btn = document.createElement("button");
    btn.className = "ghost-btn";
    btn.textContent = "دورِ تازه";
    btn.onclick = () => { b = Array(9).fill(null); over = false; busy = false; draw(); drawLegend(); update("نوبت شما — ⨯ بگذارید"); };
    controls.appendChild(btn);
  }

  function finish(w) {
    over = true;
    draw();
    if (w.who === "X") { score.w++; update("🎉 شما بردید!"); }
    else if (w.who === "O") { score.l++; update("🤖 کامپیوتر برد — دوباره!"); }
    else { score.d++; update("🤝 مساوی شد."); }
    drawLegend();
  }

  async function aiMove() {
    busy = true;
    update("کامپیوتر فکر می‌کند…");
    await delay(420);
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
    update("نوبت شما — ⨯ بگذارید");
  }

  board.className = "game-board ttt-board";
  board.onclick = (e) => {
    const cell = e.target.closest(".ttt-cell");
    if (!cell || busy || over || b[+cell.dataset.i]) return;
    b[+cell.dataset.i] = "X";
    draw();
    const w = winner(b);
    if (w) return finish(w);
    aiMove();
  };

  draw();
  legend();
  update("نوبت شما — ⨯ بگذارید");
  return () => {};
}
