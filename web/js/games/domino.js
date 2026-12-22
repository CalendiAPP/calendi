// ═══ کلندی — دومینو v0.5 ═══
// دومینوی دو‌نفره (variantِ کشیدن): ۲۸ تایل، دستِ ۷تایی، مخزن برای وقتِ گیرِ افتادن،
// امتیاز = مجموعِ تایل‌های باقی‌ماندهٔ حریف؛ بازی تا ۵۰ امتیاز.
// شما در برابر کامپیوتر.

import { renderLegend, clearBoard, delay, faNum } from "./ui.js";

const faNum6 = (n) => String(n).replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
const TARGET = 50;

function allTiles() {
  const t = [];
  for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) t.push({ a, b, id: `${a}${b}` });
  return t;
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// الگوی خال‌ها روی شبکهٔ ۳×۳ (ایندکس‌های ۱..۹)
const PIPS = { 0: [], 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };

function halfHTML(v) {
  const cells = Array.from({ length: 9 }, (_, i) => `<i class="${PIPS[v].includes(i + 1) ? "p on" : "p"}"></i>`).join("");
  return `<span class="dm-half"><b>${cells}</b></span>`;
}

function tileHTML(t, extra = "") {
  const dbl = t.a === t.b;
  return `<div class="dm-tile ${dbl ? "dbl" : ""} ${extra}" data-tile="${t.id}">
    ${halfHTML(t.a)}<span class="dm-bar"></span>${halfHTML(t.b)}
  </div>`;
}

export function startDomino({ status, board, controls, legend }) {
  let hand = [];        // کاربر
  let aiHand = [];
  let boneyard = [];
  let chain = [];       // [{t, flipped}] — منطقی: L→R با تطبیق
  let scores = [0, 0];
  let turn = 0;         // 0 کاربر، 1 کامپیوتر
  let busy = false;
  let over = false;
  let sel = null;
  let passes = 0;
  let starter = 0;
  let timer = null;

  clearBoard(board);

  function ends() {
    if (!chain.length) return { left: null, right: null };
    const first = chain[0].t, last = chain[chain.length - 1].t;
    const l = chain[0].flipped ? first.b : first.a;
    const r = chain[chain.length - 1].flipped ? last.a : last.b;
    return { left: l, right: r };
  }

  function fits(t, e) {
    return e.left === null || t.a === e.left || t.b === e.left || t.a === e.right || t.b === e.right;
  }

  function sidesFor(t) {
    const e = ends();
    const out = [];
    if (t.a === e.left || t.b === e.left) out.push("L");
    if (t.a === e.right || t.b === e.right) out.push("R");
    return out;
  }

  function place(t, side) {
    if (side === "R") chain.push({ t, flipped: false });
    else chain.unshift({ t, flipped: false });
    reorient();
  }

  function reorient() {
    // جهت‌گذاری مجدد کل زنجیره بر اساس تایل اول
    if (!chain.length) return;
    chain[0].flipped = false;
    for (let i = 1; i < chain.length; i++) {
      const prev = chain[i - 1].t;
      const prevRight = chain[i - 1].flipped ? prev.a : prev.b;
      const cur = chain[i].t;
      chain[i].flipped = cur.a !== prevRight;
    }
  }

  function pipSum(hand) {
    return hand.reduce((s, t) => s + t.a + t.b, 0);
  }

  function drawLegend() {
    renderLegend(legend, [
      { name: "شما", cls: "pl-red", me: true, turn: turn === 0 && !over },
      { name: "کامپیوتر", cls: "pl-blue", me: false, turn: turn === 1 && !over },
    ]);
  }

  function update(msg) {
    status.innerHTML = `${msg}<span class="dm-score">امتیاز: شما <b>${faNum6(scores[0])}</b> · کامپیوتر <b>${faNum6(scores[1])}</b> <i>(تا ${faNum6(TARGET)})</i> · مخزن: ${faNum6(boneyard.length)}</span>`;
    drawLegend();
  }

  function render() {
    const e = ends();
    board.className = "game-board dm-board";
    board.innerHTML = `
      <div class="dm-chain" id="dmChain">
        ${chain.length
          ? chain.map(({ t, flipped }) => {
              const shown = flipped ? { ...t, a: t.b, b: t.a } : t;
              return `<div class="dm-tile-in">${tileHTML(shown, t.a === t.b ? "dbl" : "")}</div>`;
            }).join("")
          : `<div class="dm-empty">زنجیره خالی است — اولین تایل را بگذارید</div>`}
      </div>
      <div class="dm-ends">
        <span class="dm-end">سرِ چپ: <b>${e.left === null ? "—" : faNum6(e.left)}</b></span>
        <span class="dm-end">سرِ راست: <b>${e.right === null ? "—" : faNum6(e.right)}</b></span>
      </div>
      <div class="dm-hand" id="dmHand">
        ${hand.map((t) => {
          const ok = fits(t, e);
          return tileHTML(t, `${ok ? "ok" : "no"} ${sel && sel.id === t.id ? "sel" : ""}`);
        }).join("")}
      </div>`;
    const sc = board.querySelector("#dmChain");
    if (sc) sc.scrollLeft = sc.scrollWidth;
    controlsRender();
  }

  function controlsRender() {
    controls.innerHTML = "";
    if (over) {
      const btn = document.createElement("button");
      btn.className = "primary-btn";
      btn.textContent = "دورِ جدید";
      btn.onclick = () => { startNewHand(); };
      controls.appendChild(btn);
      return;
    }
    if (turn !== 0 || busy) return;
    const e = ends();
    const playable = hand.filter((t) => fits(t, e));
    if (sel) {
      const sides = sidesFor(sel);
      if (sides.length === 2) {
        const info = Object.assign(document.createElement("span"), { className: "game-hint", textContent: `کجا بگذارید؟` });
        controls.appendChild(info);
        for (const s of sides) {
          const b = document.createElement("button");
          b.className = "primary-btn";
          b.textContent = s === "L" ? "◀ سرِ چپ" : "سرِ راست ▶";
          b.onclick = () => { playTile(sel, s); };
          controls.appendChild(b);
        }
        return;
      }
    }
    if (!playable.length && boneyard.length) {
      const b = document.createElement("button");
      b.className = "primary-btn";
      b.textContent = "🀫 بکش از مخزن";
      b.onclick = userDraw;
      controls.appendChild(b);
    } else if (!playable.length && !boneyard.length) {
      const b = document.createElement("button");
      b.className = "primary-btn";
      b.textContent = "رد کردن نوبت";
      b.onclick = () => pass(0);
      controls.appendChild(b);
    }
  }

  /* ─── جریان ─── */
  function startNewHand() {
    const deck = shuffle(allTiles());
    hand = deck.slice(0, 7);
    aiHand = deck.slice(7, 14);
    boneyard = deck.slice(14);
    chain = [];
    sel = null;
    passes = 0;
    over = false;
    // شروع: بالاترین جفتِ تکراری
    let starterFound = false;
    for (let d = 6; d >= 0 && !starterFound; d--) {
      const u = hand.find((t) => t.a === d && t.b === d);
      const a = aiHand.find((t) => t.a === d && t.b === d);
      if (u) { placeTile(u, null, 0); starterFound = true; turn = 1; }
      else if (a) { placeTile(a, null, 1); starterFound = true; turn = 0; }
    }
    if (!starterFound) {
      // بالاترین تایلِ کل
      const all = [...hand.map((t) => ({ t, p: 0 })), ...aiHand.map((t) => ({ t, p: 1 }))]
        .sort((x, y) => (y.t.a + y.t.b) - (x.t.a + x.t.b));
      placeTile(all[0].t, null, all[0].p);
      turn = all[0].p === 0 ? 1 : 0;
    }
    render();
    update(turn === 0 ? "زنجیره شروع شد — نوبت شما" : "زنجیره شروع شد — کامپیوتر بازی می‌کند");
    if (turn === 1) timer = setTimeout(aiTurn, 1000);
    else controlsRender();
  }

  function placeTile(t, side, p) {
    if (chain.length === 0 || side === null) {
      chain.push({ t, flipped: false });
    } else {
      place(t, side);
    }
    if (p === 0) hand = hand.filter((x) => x.id !== t.id);
    else aiHand = aiHand.filter((x) => x.id !== t.id);
    passes = 0;
    sel = null;
  }

  async function playTile(t, side) {
    placeTile(t, side, 0);
    render();
    update(`تایلِ ${faNum6(t.a)}|${faNum6(t.b)} گذاشتید`);
    if (checkEnd()) return;
    turn = 1;
    render();
    timer = setTimeout(aiTurn, 900);
  }

  async function aiTurn() {
    if (over) return;
    busy = true;
    render();
    let e = ends();
    let playable = aiHand.filter((t) => fits(t, e));
    while (!playable.length && boneyard.length) {
      const t = boneyard.pop();
      aiHand.push(t);
      update(`کامپیوتر از مخزن کشید (مخزن: ${faNum6(boneyard.length)})`);
      await delay(650);
      e = ends();
      playable = aiHand.filter((t) => fits(t, e));
    }
    if (playable.length) {
      // بالاترین مجموعِ خال
      const t = playable.sort((a, b) => (b.a + b.b) - (a.a + a.b))[0];
      const sides = sidesFor(t);
      placeTile(t, sides[0] === "L" ? "L" : "R", 1);
      render();
      update(`کامپیوتر ${faNum6(t.a)}|${faNum6(t.b)} گذاشت`);
      await delay(600);
    } else {
      passes++;
      update("کامپیوتر رد کرد");
      await delay(700);
      if (passes >= 2) return endBlocked();
    }
    busy = false;
    if (checkEnd()) return;
    turn = 0;
    render();
    update("نوبت شما");
    if (!hand.some((t) => fits(t, ends())) && !boneyard.length) {
      // کاربر باید رد کند — دکمه ظاهر می‌شود
    }
  }

  async function userDraw() {
    if (busy || turn !== 0) return;
    busy = true;
    const t = boneyard.pop();
    hand.push(t);
    render();
    update(`از مخزن کشیدید (${faNum6(boneyard.length)} مانده)`);
    await delay(500);
    busy = false;
    render();
    controlsRender();
  }

  function pass(p) {
    passes++;
    if (passes >= 2) return endBlocked();
    update(p === 0 ? "نوبت شما رد شد" : "کامپیوتر رد کرد");
    turn = 1 - p;
    render();
    if (turn === 1) timer = setTimeout(aiTurn, 900);
    else {
      busy = false;
      render();
      update("نوبت شما");
      controlsRender();
    }
  }

  function checkEnd() {
    if (!hand.length) return finishRound(0);
    if (!aiHand.length) return finishRound(1);
    return false;
  }

  function endBlocked() {
    const u = pipSum(hand), a = pipSum(aiHand);
    if (u < a) return finishRound(0, true);
    if (a < u) return finishRound(1, true);
    finishRound(-1, true);
  }

  function finishRound(winner, blocked = false) {
    over = true;
    busy = false;
    if (winner === 0) {
      const pts = pipSum(aiHand);
      scores[0] += pts;
      update(`${blocked ? "بلاک شد — خالِ کمتر برد" : "🏆 دستِ شما تمام شد!"} +${faNum6(pts)} امتیاز`);
    } else if (winner === 1) {
      const pts = pipSum(hand);
      scores[1] += pts;
      update(`${blocked ? "بلاک شد — خالِ کمتر برد" : "🤖 کامپیوتر دستش را تمام کرد"} +${faNum6(pts)} امتیاز`);
    } else {
      update("🤝 مساوی — امتیازی رد و بدل نشد");
    }
    render();
    if (scores[0] >= TARGET || scores[1] >= TARGET) {
      controls.innerHTML = "";
      const btn = document.createElement("button");
      btn.className = "primary-btn";
      btn.textContent = scores[0] >= TARGET ? "🏆 بازیِ کامل را بردید — از نو!" : "🤖 کامپیوتر برد — از نو!";
      btn.onclick = () => startHokmRestart();
      controls.appendChild(btn);
    } else {
      controlsRender();
    }
    return true;
  }

  function startHokmRestart() {
    scores = [0, 0];
    startNewHand();
  }

  board.onclick = (e) => {
    if (busy || over || turn !== 0) return;
    const el = e.target.closest("[data-tile]");
    if (!el) return;
    const t = hand.find((x) => x.id === el.dataset.tile);
    if (!t) return;
    if (!fits(t, ends())) {
      el.classList.add("shake");
      setTimeout(() => el.classList.remove("shake"), 500);
      update("این تایل به هیچ سرِ زنجیره نمی‌خورد — از مخزن بکشید");
      return;
    }
    if (!chain.length) {
      playTile(t, null);
      return;
    }
    sel = t;
    render();
    const sides = sidesFor(t);
    if (sides.length === 1) {
      playTile(t, sides[0]);
    } else {
      // هر دو سر — انتخابِ سمت
      controlsRender();
    }
  };

  update("دومینو — شروعِ دستِ تازه…");
  startNewHand();
  return () => { clearTimeout(timer); };
}
