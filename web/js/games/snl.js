// ═══ کلندی — مار و پله v0.5 (بازطراحی کامل) ═══
// تختهٔ شطرنجیِ دو‌رنگ، نردبان‌های واقعی با رُنگ‌بند و مارهای موج‌دار SVG،
// پرشِ گام‌به‌گامِ مهره + سرخوردن روی مار و بالا رفتن از پله.
// کاربر (قرمز ★) vs کامپیوتر (آبی).

import { renderLegend, clearBoard, dieHTML, rollDie, delay, faNum } from "./ui.js";

const LADDERS = { 4: 25, 13: 46, 33: 49, 42: 63, 50: 69, 62: 81, 74: 92 };
const SNAKES = { 27: 5, 40: 3, 43: 18, 54: 31, 66: 45, 76: 58, 89: 53, 99: 41 };

function cellPos(n) {
  const r = Math.floor((n - 1) / 10);
  const k = (n - 1) % 10;
  const col = r % 2 === 0 ? k : 9 - k;
  return { row: 10 - r, col: col + 1 };
}

export function startSNL({ status, board, controls, legend }) {
  let pos = [0, 0];
  let turn = 0;
  let busy = false;
  let over = false;
  let timer = null;

  clearBoard(board);
  board.className = "game-board snl2-board";

  const cells = {};
  for (let n = 1; n <= 100; n++) {
    const { row, col } = cellPos(n);
    const d = document.createElement("div");
    d.className = `snl2-cell ${(row + col) % 2 === 0 ? "ev" : "od"}`;
    d.style.gridRow = row;
    d.style.gridColumn = col;
    d.innerHTML = `<b>${faNum(n)}</b>`;
    if (LADDERS[n]) d.classList.add("lad");
    if (SNAKES[n]) d.classList.add("snk");
    if (n === 100) d.classList.add("goal");
    if (n === 1) d.classList.add("start");
    board.appendChild(d);
    cells[n] = d;
  }
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "snl2-lines");
  board.appendChild(svg);

  // مرکز خانه‌ها بر حسب درصد (برای SVG و مهره‌ها)
  function cellCenter(n) {
    const { row, col } = cellPos(n);
    return { x: ((col - 0.5) / 10) * 100, y: ((row - 0.5) / 10) * 100 };
  }

  function drawLadder(fromN, toN) {
    const a = cellCenter(fromN), b = cellCenter(toN);
    const dx = b.x - a.x, dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    const px = (-dy / len) * 2.2, py = (dx / len) * 2.2; // عمود
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("class", "lad-g");
    const mk = (sx, sy, ex, ey) => {
      const r = document.createElementNS("http://www.w3.org/2000/svg", "line");
      r.setAttribute("x1", sx); r.setAttribute("y1", sy);
      r.setAttribute("x2", ex); r.setAttribute("y2", ey);
      return r;
    };
    const rail1 = mk(a.x + px, a.y + py, b.x + px, b.y + py);
    const rail2 = mk(a.x - px, a.y - py, b.x - px, b.y - py);
    g.appendChild(rail1); g.appendChild(rail2);
    const rungs = Math.max(4, Math.round(len / 9));
    for (let i = 1; i < rungs; i++) {
      const t = i / rungs;
      const rung = document.createElementNS("http://www.w3.org/2000/svg", "line");
      rung.setAttribute("x1", a.x + dx * t + px); rung.setAttribute("y1", a.y + dy * t + py);
      rung.setAttribute("x2", a.x + dx * t - px); rung.setAttribute("y2", a.y + dy * t - py);
      g.appendChild(rung);
    }
    svg.appendChild(g);
  }

  function drawSnake(fromN, toN) {
    const a = cellCenter(fromN), b = cellCenter(toN);
    const dx = b.x - a.x, dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    const px = (-dy / len) * 6.5, py = (dx / len) * 6.5;
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("class", "snk-g");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    const mx1 = a.x + dx * 0.33, my1 = a.y + dy * 0.33;
    const mx2 = a.x + dx * 0.66, my2 = a.y + dy * 0.66;
    path.setAttribute("d", `M ${a.x} ${a.y} Q ${mx1 + px} ${my1 + py} ${a.x + dx * 0.5} ${a.y + dy * 0.5} Q ${mx2 - px} ${my2 - py} ${b.x} ${b.y}`);
    g.appendChild(path);
    const head = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    head.setAttribute("cx", a.x); head.setAttribute("cy", a.y);
    head.setAttribute("r", "2.1");
    g.appendChild(head);
    const eye = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    eye.setAttribute("cx", a.x + px * 0.12); eye.setAttribute("cy", a.y + py * 0.12);
    eye.setAttribute("r", "0.55");
    eye.setAttribute("class", "snk-eye");
    g.appendChild(eye);
    svg.appendChild(g);
  }

  requestAnimationFrame(() => {
    for (const [a, b] of Object.entries(LADDERS)) drawLadder(+a, +b);
    for (const [a, b] of Object.entries(SNAKES)) drawSnake(+a, +b);
  });

  const tok = [];
  for (let i = 0; i < 2; i++) {
    const t = document.createElement("div");
    t.className = `snl2-token p${i}` + (i === 0 ? " me" : "");
    t.title = i === 0 ? "مهرهٔ شما" : "مهرهٔ کامپیوتر";
    t.innerHTML = i === 0 ? `<span class="tok-star">★</span>` : "";
    board.appendChild(t);
    tok.push(t);
  }

  function setToken(i, n, offset = 0) {
    if (n === 0) {
      tok[i].style.left = i === 0 ? "5%" : "95%";
      tok[i].style.top = "95%";
      return;
    }
    const c = cellCenter(n);
    tok[i].style.left = `${c.x + offset}%`;
    tok[i].style.top = `${c.y}%`;
  }
  setToken(0, 0); setToken(1, 0);

  async function hopTo(i, fromN, toN) {
    // پرشِ خانه‌به‌خانه
    const dir = toN > fromN ? 1 : -1;
    for (let n = fromN + dir; n !== toN + dir; n += dir) {
      setToken(i, n, i === 0 ? -2.2 : 2.2);
      await delay(120);
    }
    // پله یا مار
    if (LADDERS[toN]) {
      await delay(200);
      setToken(i, LADDERS[toN], i === 0 ? -2.2 : 2.2);
      await delay(620);
      return LADDERS[toN];
    }
    if (SNAKES[toN]) {
      await delay(200);
      setToken(i, SNAKES[toN], i === 0 ? -2.2 : 2.2);
      await delay(700);
      return SNAKES[toN];
    }
    return toN;
  }

  function drawLegend() {
    renderLegend(legend, [
      { name: "شما", cls: "pl-red", me: true, turn: turn === 0 && !over },
      { name: "کامپیوتر", cls: "pl-blue", me: false, turn: turn === 1 && !over },
    ]);
  }

  function update(msg) {
    status.innerHTML = msg;
    drawLegend();
    controls.innerHTML = "";
    if (over) {
      const btn = document.createElement("button");
      btn.className = "primary-btn";
      btn.textContent = "بازی دوباره";
      btn.onclick = () => startSNL({ status, board, controls, legend });
      controls.appendChild(btn);
      return;
    }
    if (turn === 0 && !busy) {
      const btn = document.createElement("button");
      btn.className = "primary-btn dice-btn";
      btn.innerHTML = `<span class="dice-ico">🎲</span> تاس بینداز`;
      btn.onclick = doRoll;
      controls.appendChild(btn);
    }
  }

  function eventMsg(msg) {
    status.innerHTML += `<em class="snl2-event">${msg}</em>`;
  }

  async function doRoll() {
    if (busy || over) return;
    busy = true;
    const v = rollDie();
    update(`🎲 ${dieHTML(v)} — ${turn === 0 ? "شما" : "کامپیوتر"} ${faNum(v)} آورد`);
    await delay(520);
    const mover = turn;
    let p = pos[mover];
    if (p + v <= 100) {
      const land = p + v;
      const ladderAt = LADDERS[land] !== undefined;
      const snakeAt = SNAKES[land] !== undefined;
      p = await hopTo(mover, p, land);
      if (ladderAt) eventMsg(`پله! تا ${faNum(p)} بالا آمد 🪜`);
      else if (snakeAt) eventMsg(`مار! تا ${faNum(p)} پایین آمد 🐍`);
      pos[mover] = p;
    }
    if (pos[mover] === 100) {
      over = true;
      update(`${mover === 0 ? "🎉 شما اول به ۱۰۰ رسیدید — بردید!" : "🤖 کامپیوتر رسید — دوباره تلاش کنید!"}`);
      return;
    }
    await delay(450);
    turn = 1 - turn;
    busy = false;
    update(turn === 0 ? "نوبت شما — تاس بیندازید" : "نوبت کامپیوتر…");
    if (turn === 1) timer = setTimeout(doRoll, 950);
  }

  update("نوبت شما (قرمز ★) — اول به ۱۰۰ برسید!");
  return () => { clearTimeout(timer); };
}
