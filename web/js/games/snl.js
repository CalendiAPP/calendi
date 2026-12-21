// ═══ کلندی — مار و پله v0.4 ═══
// کاربر (قرمز ★) vs کامپیوتر (آبی 🤖) — صفحهٔ ۱۰۰ خانه با ۷ پله و ۸ مار.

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

  const cells = {};
  for (let n = 1; n <= 100; n++) {
    const { row, col } = cellPos(n);
    const d = document.createElement("div");
    d.className = "snl-cell";
    d.style.gridRow = row;
    d.style.gridColumn = col;
    d.textContent = faNum(n);
    if (LADDERS[n]) d.classList.add("lad");
    if (SNAKES[n]) d.classList.add("snk");
    if (n === 100) d.classList.add("goal");
    board.appendChild(d);
    cells[n] = d;
  }
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "snl-lines");
  board.appendChild(svg);
  requestAnimationFrame(() => {
    for (const [a, b] of Object.entries(LADDERS)) drawLine(svg, cells[+a], cells[+b], "line-lad");
    for (const [a, b] of Object.entries(SNAKES)) drawLine(svg, cells[+a], cells[+b], "line-snk");
  });

  const tok = [];
  for (let i = 0; i < 2; i++) {
    const t = document.createElement("div");
    t.className = `snl-token p${i}` + (i === 0 ? " me" : "");
    t.title = i === 0 ? "مهرهٔ شما" : "مهرهٔ کامپیوتر";
    board.appendChild(t);
    tok.push(t);
  }
  placeTokens();

  function placeTokens() {
    for (let i = 0; i < 2; i++) {
      if (pos[i] === 0) {
        tok[i].style.left = i === 0 ? "3%" : "97%";
        tok[i].style.top = "97%";
        tok[i].style.transform = "translate(-50%,-50%)";
        continue;
      }
      const c = cells[pos[i]].getBoundingClientRect();
      const b = board.getBoundingClientRect();
      tok[i].style.left = `${c.left - b.left + c.width / 2}px`;
      tok[i].style.top = `${c.top - b.top + c.height / 2}px`;
      tok[i].style.transform = `translate(-50%,-50%) translateX(${i === 0 ? "-30%" : "30%"})`;
    }
  }

  function drawLine(svg, a, b, cls) {
    const bb = board.getBoundingClientRect();
    const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
    const l = document.createElementNS("http://www.w3.org/2000/svg", "line");
    l.setAttribute("x1", ra.left - bb.left + ra.width / 2);
    l.setAttribute("y1", ra.top - bb.top + ra.height / 2);
    l.setAttribute("x2", rb.left - bb.left + rb.width / 2);
    l.setAttribute("y2", rb.top - bb.top + rb.height / 2);
    l.setAttribute("class", cls);
    svg.appendChild(l);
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
      btn.className = "primary-btn";
      btn.textContent = "🎲 تاس بینداز";
      btn.onclick = doRoll;
      controls.appendChild(btn);
    }
  }

  function eventMsg(msg) {
    status.innerHTML += `<em class="snl-event">${msg}</em>`;
  }

  async function doRoll() {
    if (busy || over) return;
    busy = true;
    const v = rollDie();
    update(`🎲 ${dieHTML(v)} — ${turn === 0 ? "شما" : "کامپیوتر"} ${faNum(v)} آورد`);
    await delay(500);
    const mover = turn;
    let p = pos[mover];
    if (p + v <= 100) {
      p += v;
      if (LADDERS[p]) {
        p = LADDERS[p];
        await delay(380);
        eventMsg(`پله! تا ${faNum(p)} بالا آمد`);
      } else if (SNAKES[p]) {
        p = SNAKES[p];
        await delay(380);
        eventMsg(`مار! تا ${faNum(p)} پایین آمد`);
      }
      pos[mover] = p;
    }
    placeTokens();
    if (pos[mover] === 100) {
      over = true;
      update(`${mover === 0 ? "🎉 شما بردید!" : "🤖 کامپیوتر برد — دوباره تلاش کنید!"}`);
      return;
    }
    await delay(500);
    turn = 1 - turn;
    busy = false;
    update(turn === 0 ? "نوبت شما — تاس بیندازید" : "نوبت کامپیوتر…");
    if (turn === 1) timer = setTimeout(doRoll, 900);
  }

  update("نوبت شما (قرمز ★) — اول به ۱۰۰ برسید!");
  return () => { clearTimeout(timer); };
}
