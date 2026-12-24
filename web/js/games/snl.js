// ═══ کلندی — مار و پله v0.7 (بازطراحی کامل) ═══
// تختهٔ تمیز: شماره‌ها در گوشهٔ خانه‌ها، مارهای SVG با بدنِ باریک‌شونده و
// سرِ کامل (چشم و زبان)، نردبان‌های چوبیِ واقعی، مهره‌های پیاده‌ای،
// پرشِ گام‌به‌گام با فشردگی، بالا رفتن از پله و سرخوردن با مار.
// کاربر (قرمز ★) vs کامپیوتر (آبی). دو‌زبانه (fa/en).

import { renderLegend, clearBoard, dieHTML, rollDie, delay } from "./ui.js";
import { L, D } from "../i18n.js";

const LADDERS = { 4: 25, 13: 46, 33: 49, 42: 63, 50: 69, 62: 81, 74: 92 };
const SNAKES = { 27: 5, 40: 3, 43: 18, 54: 31, 66: 45, 76: 58, 89: 53, 99: 41 };

// رنگِ هر مار و هر پله (برای تمایز بصری)
const SNAKE_COLORS = ["#3d8f42", "#7a5fb5", "#2f8f8a", "#b5651d", "#8f2f56", "#5b7a2f", "#476b8f", "#a8842f"];
const LADDER_TONES = ["#c98a3a", "#b3762e", "#d99a4a", "#a86a28", "#c9803a", "#b8862c", "#d09545"];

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
  board.className = "game-board snl3-board";

  const cells = {};
  for (let n = 1; n <= 100; n++) {
    const { row, col } = cellPos(n);
    const d = document.createElement("div");
    d.className = `snl3-cell ${(row + col) % 2 === 0 ? "ev" : "od"}`;
    d.style.gridRow = row;
    d.style.gridColumn = col;
    d.innerHTML = `<b>${D(n)}</b>`;
    if (LADDERS[n]) d.classList.add("lad");
    if (SNAKES[n]) d.classList.add("snk");
    if (n === 100) d.classList.add("goal");
    if (n === 1) d.classList.add("start");
    board.appendChild(d);
    cells[n] = d;
  }
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "snl3-lines");
  svg.setAttribute("viewBox", "0 0 100 100");
  svg.setAttribute("preserveAspectRatio", "none");
  board.appendChild(svg);

  // مرکز خانه‌ها بر حسب درصد (برای SVG و مهره‌ها)
  function cellCenter(n) {
    const { row, col } = cellPos(n);
    return { x: ((col - 0.5) / 10) * 100, y: ((row - 0.5) / 10) * 100 };
  }

  /* ─── نردبان چوبی ─── */
  function drawLadder(fromN, toN, tone) {
    const a = cellCenter(fromN), b = cellCenter(toN);
    const dx = b.x - a.x, dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    const px = (-dy / len) * 2.1, py = (dx / len) * 2.1; // عمود
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("class", "lad-g");
    const mk = (x1, y1, x2, y2, cls) => {
      const r = document.createElementNS("http://www.w3.org/2000/svg", "line");
      r.setAttribute("x1", x1); r.setAttribute("y1", y1);
      r.setAttribute("x2", x2); r.setAttribute("y2", y2);
      if (cls) r.setAttribute("class", cls);
      r.style.stroke = tone;
      return r;
    };
    // سایه + ریل‌ها
    g.appendChild(mk(a.x + px + 0.7, a.y + py + 0.9, b.x + px + 0.7, b.y + py + 0.9, "rail-shadow"));
    g.appendChild(mk(a.x - px + 0.7, a.y - py + 0.9, b.x - px + 0.7, b.y - py + 0.9, "rail-shadow"));
    g.appendChild(mk(a.x + px, a.y + py, b.x + px, b.y + py, "rail"));
    g.appendChild(mk(a.x - px, a.y - py, b.x - px, b.y - py, "rail"));
    const rungs = Math.max(4, Math.round(len / 9));
    for (let i = 1; i < rungs; i++) {
      const t = i / rungs;
      const rung = document.createElementNS("http://www.w3.org/2000/svg", "line");
      rung.setAttribute("x1", a.x + dx * t + px); rung.setAttribute("y1", a.y + dy * t + py);
      rung.setAttribute("x2", a.x + dx * t - px); rung.setAttribute("y2", a.y + dy * t - py);
      rung.setAttribute("class", "rung");
      rung.style.stroke = tone;
      g.appendChild(rung);
    }
    svg.appendChild(g);
  }

  /* ─── مار واقعی: بدنِ باریک‌شونده + سر + چشم + زبان ─── */
  function drawSnake(fromN, toN, color) {
    const head = cellCenter(fromN);   // سر در خانهٔ بالایی
    const tail = cellCenter(toN);
    const dx = tail.x - head.x, dy = tail.y - head.y;
    const len = Math.hypot(dx, dy) || 1;
    const px = (-dy / len) * 5, py = (dx / len) * 5;

    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("class", "snk-g");

    // مسیر S شکل از سر به دم
    const m1x = head.x + dx * 0.33, m1y = head.y + dy * 0.33;
    const m2x = head.x + dx * 0.66, m2y = head.y + dy * 0.66;
    const dBody = `M ${head.x} ${head.y} Q ${m1x + px} ${m1y + py} ${head.x + dx * 0.5} ${head.y + dy * 0.5} Q ${m2x - px} ${m2y - py} ${tail.x} ${tail.y}`;

    // بدن: دورنگ — سایهٔ پهن + بدنِ اصلی + خطِ شکم
    const mkPath = (d, w, cls) => {
      const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
      p.setAttribute("d", d);
      p.setAttribute("class", cls);
      p.setAttribute("stroke-width", w);
      if (cls === "snk-body") p.style.stroke = color;
      return p;
    };
    g.appendChild(mkPath(dBody, 5.2, "snk-shadow"));
    g.appendChild(mkPath(dBody, 3.6, "snk-body"));
    g.appendChild(mkPath(dBody, 1.1, "snk-belly"));

    // دُم
    const tailDot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    tailDot.setAttribute("cx", tail.x); tailDot.setAttribute("cy", tail.y);
    tailDot.setAttribute("r", "1.1");
    tailDot.setAttribute("class", "snk-tail");
    g.appendChild(tailDot);

    // سر: بیضی + چشم‌ها + زبانِ چنگالی
    const headG = document.createElementNS("http://www.w3.org/2000/svg", "g");
    headG.setAttribute("class", "snk-head");
    const ang = Math.atan2(dy, dx);
    const hx = head.x, hy = head.y;
    const headEl = document.createElementNS("http://www.w3.org/2000/svg", "ellipse");
    headEl.setAttribute("cx", hx); headEl.setAttribute("cy", hy);
    headEl.setAttribute("rx", "3.4"); headEl.setAttribute("ry", "2.4");
    headEl.setAttribute("transform", `rotate(${(ang * 180) / Math.PI} ${hx} ${hy})`);
    headEl.style.fill = color;
    headG.appendChild(headEl);
    for (const s of [-1, 1]) {
      const ex = hx - Math.cos(ang) * 1.2 + Math.sin(ang) * s * 1.5;
      const ey = hy - Math.sin(ang) * 1.2 - Math.cos(ang) * s * 1.5;
      const eye = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      eye.setAttribute("cx", ex); eye.setAttribute("cy", ey);
      eye.setAttribute("r", "0.75");
      eye.setAttribute("class", "snk-eye");
      headG.appendChild(eye);
    }
    const tongue = document.createElementNS("http://www.w3.org/2000/svg", "path");
    const tx = hx - Math.cos(ang) * 3.2, ty = hy - Math.sin(ang) * 3.2;
    const t2x = hx - Math.cos(ang) * 5, t2y = hy - Math.sin(ang) * 5;
    tongue.setAttribute("d", `M ${tx} ${ty} L ${t2x} ${t2y} M ${t2x} ${t2y} l ${Math.cos(ang + 0.5) * 1.2} ${Math.sin(ang + 0.5) * 1.2} M ${t2x} ${t2y} l ${Math.cos(ang - 0.5) * 1.2} ${Math.sin(ang - 0.5) * 1.2}`);
    tongue.setAttribute("class", "snk-tongue");
    headG.appendChild(tongue);
    g.appendChild(headG);

    svg.appendChild(g);
  }

  let colorIdx = 0;
  for (const [a, b] of Object.entries(LADDERS)) drawLadder(+a, +b, LADDER_TONES[colorIdx++ % LADDER_TONES.length]);
  colorIdx = 0;
  for (const [a, b] of Object.entries(SNAKES)) drawSnake(+a, +b, SNAKE_COLORS[colorIdx++ % SNAKE_COLORS.length]);

  /* ─── مهره‌های پیاده‌ای ─── */
  const tok = [];
  for (let i = 0; i < 2; i++) {
    const t = document.createElement("div");
    t.className = `snl3-token p${i}` + (i === 0 ? " me" : "");
    t.title = i === 0 ? L("gSnYourToken") : L("gSnAiToken");
    t.innerHTML = `<span class="tok-head"></span><span class="tok-body"></span>${i === 0 ? `<span class="tok-star">★</span>` : ""}`;
    board.appendChild(t);
    tok.push(t);
  }

  /* v0.7.5: مهره دقیقاً وسطِ کادر — مرکزِ خانه با جابه‌جاییِ جزئیِ افقی برای دو مهره */
  const TOK_DXY = [[-1.6, 0], [1.6, 0]];   // جداکردنِ دو مهره در یک خانه
  function setToken(i, n) {
    if (n === 0) {
      tok[i].style.left = `${(i === 0 ? 6 : 94) + TOK_DXY[i][0]}%`;
      tok[i].style.top = "88%";
      return;
    }
    const c = cellCenter(n);
    tok[i].style.left = `${c.x + TOK_DXY[i][0]}%`;
    tok[i].style.top = `${c.y + TOK_DXY[i][1]}%`;
  }
  setToken(0, 0); setToken(1, 0);

  async function hopTo(i, fromN, toN, effect) {
    // پرشِ خانه‌به‌خانه با فشردگی
    const dir = toN > fromN ? 1 : -1;
    for (let n = fromN + dir; n !== toN + dir; n += dir) {
      setToken(i, n);
      tok[i].classList.add("hop");
      await delay(115);
      tok[i].classList.remove("hop");
    }
    // پله یا مار
    if (LADDERS[toN]) {
      tok[i].classList.add(effect || "climb");
      await delay(180);
      setToken(i, LADDERS[toN]);
      await delay(650);
      tok[i].classList.remove("climb");
      return LADDERS[toN];
    }
    if (SNAKES[toN]) {
      tok[i].classList.add(effect || "slide");
      await delay(180);
      setToken(i, SNAKES[toN]);
      await delay(700);
      tok[i].classList.remove("slide");
      return SNAKES[toN];
    }
    return toN;
  }

  function drawLegend() {
    renderLegend(legend, [
      { name: L("gSnYou"), cls: "pl-red", me: true, turn: turn === 0 && !over },
      { name: L("gSnAi"), cls: "pl-blue", me: false, turn: turn === 1 && !over },
    ]);
  }

  function update(msg) {
    status.innerHTML = `<span class="gs-msg">${msg}</span>`;
    drawLegend();
    controls.innerHTML = "";
    if (over) {
      const btn = document.createElement("button");
      btn.className = "primary-btn";
      btn.textContent = L("gSnPlayAgain");
      btn.onclick = () => startSNL({ status, board, controls, legend });
      controls.appendChild(btn);
      return;
    }
    if (turn === 0 && !busy) {
      const btn = document.createElement("button");
      btn.className = "primary-btn dice-btn";
      btn.innerHTML = `<span class="dice-ico">🎲</span> ${L("gRoll")}`;
      btn.onclick = doRoll;
      controls.appendChild(btn);
    }
  }

  function eventMsg(msg) {
    status.innerHTML += `<em class="snl3-event">${msg}</em>`;
  }

  async function doRoll() {
    if (busy || over) return;
    busy = true;
    const v = rollDie();
    update(`${L("gSnRolled", { die: dieHTML(v), who: turn === 0 ? L("gSnYou") : L("gSnAi"), v: D(v) })}`);
    await delay(520);
    const mover = turn;
    let p = pos[mover];
    if (p + v <= 100) {
      const land = p + v;
      const ladderAt = LADDERS[land] !== undefined;
      const snakeAt = SNAKES[land] !== undefined;
      p = await hopTo(mover, p, land);
      if (ladderAt) eventMsg(L("gSnLadder", { v: D(p) }));
      else if (snakeAt) eventMsg(L("gSnSnake", { v: D(p) }));
      pos[mover] = p;
    }
    if (pos[mover] === 100) {
      over = true;
      update(mover === 0 ? L("gSnWin") : L("gSnLose"));
      return;
    }
    await delay(450);
    turn = 1 - turn;
    busy = false;
    update(turn === 0 ? L("gSnYourRoll") : L("gSnAiRoll"));
    if (turn === 1) timer = setTimeout(doRoll, 950);
  }

  update(L("gSnStart"));
  return () => { clearTimeout(timer); };
}
