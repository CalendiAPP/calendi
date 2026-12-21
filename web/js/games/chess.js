// ═══ کلندی — شطرنج (کاربر سپید vs کامپیوتر سیاه) v0.4 ═══
// قواعد بازی با chess.js (BSD-2) و هوش مصنوعی minimax با هرس آلفا-بتا.

import { renderLegend, clearBoard, delay, faNum } from "./ui.js";

const GLYPH = { p: "♟", n: "♞", b: "♝", r: "♜", q: "♛", k: "♚" };
const FILES = "abcdefgh";
const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };

function evalBoard(chess) {
  // ارزیابی مادی + جدول موقعیت ساده برای پیاده‌ها
  let score = 0;
  const board = chess.board();
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const sq = board[r][f];
      if (!sq) continue;
      let v = VAL[sq.type];
      if (sq.type === "p") v += sq.color === "w" ? 6 - r : r - 1;
      score += sq.color === "w" ? v : -v;
    }
  }
  return score; // از نگاه سپید
}

function bestMove(chess, depth) {
  const moves = chess.moves({ verbose: true });
  moves.sort((a, b) => (b.captured ? 1 : 0) - (a.captured ? 1 : 0));
  let best = null, bestScore = -Infinity;
  for (const m of moves) {
    chess.move(m);
    const score = -negamax(chess, depth - 1, -Infinity, Infinity);
    chess.undo();
    if (score > bestScore) { bestScore = score; best = m; }
  }
  return best;
}

function negamax(chess, depth, alpha, beta) {
  if (chess.game_over() || depth === 0) {
    if (chess.in_checkmate()) return chess.turn() === "w" ? -9999 : 9999;
    if (chess.in_draw() || chess.in_stalemate()) return 0;
    const e = evalBoard(chess);
    return chess.turn() === "w" ? e : -e;
  }
  let max = -Infinity;
  const moves = chess.moves({ verbose: true });
  moves.sort((a, b) => (b.captured ? 1 : 0) - (a.captured ? 1 : 0));
  for (const m of moves) {
    chess.move(m);
    const s = -negamax(chess, depth - 1, -beta, -alpha);
    chess.undo();
    max = Math.max(max, s);
    alpha = Math.max(alpha, s);
    if (alpha >= beta) break;
  }
  return max;
}

export function startChess({ status, board, controls, legend }) {
  if (!window.Chess) {
    status.textContent = "کتابخانهٔ شطرنج بارگیری نشد — اتصال را بررسی کنید.";
    return () => {};
  }
  const chess = new window.Chess();
  let sel = null;
  let busy = false;
  let over = false;
  let depth = 2;

  clearBoard(board);
  board.className = "game-board chess-board";

  function drawLegend() {
    renderLegend(legend, [
      { name: "شما (سپید ♔)", cls: "pl-white", me: true, turn: chess.turn() === "w" && !over },
      { name: "کامپیوتر (سیاه ♚)", cls: "pl-black", me: false, turn: chess.turn() === "b" && !over },
    ]);
  }

  function update(msg) {
    status.innerHTML = msg;
    controls.innerHTML = "";
    if (over) {
      const btn = document.createElement("button");
      btn.className = "primary-btn";
      btn.textContent = "بازی دوباره";
      btn.onclick = () => startChess({ status, board, controls, legend });
      controls.appendChild(btn);
    }
  }

  function squareName(r, c) {
    return FILES[c] + (8 - r);
  }

  function render() {
    const boardArr = chess.board();
    const last = chess.history({ verbose: true }).slice(-1)[0];
    let html = "";
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const sq = boardArr[r][c];
        const name = squareName(r, c);
        const dark = (r + c) % 2 === 1;
        const classes = ["ch-sq", dark ? "dk" : "lt"];
        if (last && (name === last.from || name === last.to)) classes.push("last");
        if (sel === name) classes.push("sel");
        if (chess.in_check() && sq && sq.type === "k" && sq.color === chess.turn()) classes.push("check");
        if (sel) {
          const legal = legalTargets.find((m) => m.to === name);
          if (legal) classes.push(legal.captured || legal.flags.includes("e") ? "cap-hint" : "hint");
        }
        html += `<div class="${classes.join(" ")}" data-sq="${name}">${sq ? `<span class="pc ${sq.color}">${GLYPH[sq.type]}</span>` : ""}</div>`;
      }
    }
    board.innerHTML = html;
  }

  let legalTargets = [];

  function select(name) {
    const piece = chess.get(name);
    if (piece && piece.color === "w") {
      sel = name;
      legalTargets = chess.moves({ square: name, verbose: true });
      render();
    } else if (sel) {
      const m = legalTargets.find((t) => t.to === name);
      if (m) doUserMove(m);
      else { sel = null; render(); }
    }
  }

  function gameOverCheck() {
    if (!chess.game_over()) return false;
    over = true;
    if (chess.in_checkmate()) {
      const loser = chess.turn();
      update(loser === "b" ? "🏆 مات! شما بردید." : "💔 مات شدید — کامپیوتر برد.");
    } else if (chess.in_stalemate()) update("🤝 پات — مساوی.");
    else if (chess.in_threefold_repetition()) update("🤝 تکرار سه‌باره — مساوی.");
    else if (chess.insufficient_material()) update("🤝 ماتریال ناکافی — مساوی.");
    else update("🤝 مساوی.");
    drawLegend();
    return true;
  }

  async function doUserMove(m) {
    chess.move(m);
    sel = null;
    legalTargets = [];
    render();
    drawLegend();
    if (gameOverCheck()) return;
    busy = true;
    update("کامپیوتر فکر می‌کند…");
    await delay(300);
    const ai = bestMove(chess, depth);
    if (ai) {
      chess.move(ai);
      render();
    }
    busy = false;
    drawLegend();
    if (!gameOverCheck()) update("نوبت شما — مهرهٔ سپید را بزنید");
  }

  board.onclick = (e) => {
    const sq = e.target.closest(".ch-sq");
    if (!sq || busy || over) return;
    select(sq.dataset.sq);
  };

  // سطح سختی: عمق ۲ پیش‌فرض؛ دکمهٔ «سخت‌تر» عمق ۳
  controls.innerHTML = "";
  const hard = document.createElement("button");
  hard.className = "ghost-btn";
  hard.textContent = "کامپیوتر قوی‌تر";
  hard.onclick = () => { depth = depth === 2 ? 3 : 2; hard.textContent = depth === 2 ? "کامپیوتر قوی‌تر" : "کامپیوتر عادی"; };
  controls.appendChild(hard);

  render();
  drawLegend();
  update("نوبت شما — مهرهٔ سپید را بزنید");
  return () => {};
}
