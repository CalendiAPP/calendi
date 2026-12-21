// ═══ کلندی — حکم v0.5 ═══
// حکمِ ایرانیِ چهارنفره: شما + کامپیوترِ شمال (شریک) در برابر شرقی و غربی.
// قواعد: ۵ کارتِ اول، انتخابِ حکم توسط حاکم، سپس تا ۱۳ کارت؛ ترفندها با
// الزامِ همان خال؛ برنده: بالاترین حکم یا بالاترین خالِ زمین. دور = ۷ ترفند.

import { renderLegend, clearBoard, delay, faNum } from "./ui.js";

const SUITS = [
  { k: "s", sym: "♠", fa: "پیک", red: false },
  { k: "h", sym: "♥", fa: "دل", red: true },
  { k: "d", sym: "♦", fa: "خشت", red: true },
  { k: "c", sym: "♣", fa: "گشنیز", red: false },
];
const RANKS = [
  { k: "A", fa: "آس", v: 14 }, { k: "K", fa: "شاه", v: 13 }, { k: "Q", fa: "بی‌بی", v: 12 },
  { k: "J", fa: "سرباز", v: 11 }, { k: "10", fa: "ده", v: 10 }, { k: "9", fa: "نه", v: 9 },
  { k: "8", fa: "هشت", v: 8 }, { k: "7", fa: "هفت", v: 7 }, { k: "6", fa: "شش", v: 6 },
  { k: "5", fa: "پنج", v: 5 }, { k: "4", fa: "چهار", v: 4 }, { k: "3", fa: "سه", v: 3 }, { k: "2", fa: "دو", v: 2 },
];
const SEAT_NAMES = ["شما", "کامپیوتر شرقی", "شریک شما (شمال)", "کامپیوتر غربی"];

const RANK_V = Object.fromEntries(RANKS.map((r) => [r.k, r.v]));

function makeDeck() {
  const deck = [];
  for (const s of SUITS) for (const r of RANKS) deck.push({ s: s.k, r: r.k, id: s.k + r.k });
  return deck;
}

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const suitOf = (k) => SUITS.find((s) => s.k === k);

function cardHTML(card, extra = "") {
  const s = suitOf(card.s);
  return `<div class="hk-card ${s.red ? "red" : "blk"} ${extra}" data-card="${card.id}">
    <span class="hk-corner"><b>${card.r}</b>${s.sym}</span>
    <span class="hk-suit">${s.sym}</span>
    <span class="hk-corner c2"><b>${card.r}</b>${s.sym}</span>
  </div>`;
}

export function startHokm({ status, board, controls, legend }) {
  let hands = [[], [], [], []];
  let trump = null;
  let hakem = 0;
  let leader = 0;
  let trick = [];      // [{p, card}]
  let tricksWon = [0, 0];  // تیم {0,2} و تیم {1,3}
  let gamesWon = [0, 0];   // دورهای برده
  let roundNo = 0;
  let phase = "deal";  // deal | trump | play | done
  let busy = false;
  let over = false;
  let timer = null;

  clearBoard(board);

  const teamOf = (p) => (p === 0 || p === 2 ? 0 : 1);

  const SEAT_CLS = ["pl-red", "pl-blue", "pl-green", "pl-yellow"];
  function drawLegend() {
    renderLegend(legend, SEAT_NAMES.map((n, p) => ({
      name: p === 2 ? "شریکِ شما (شمال)" : n,
      cls: SEAT_CLS[p],
      me: p === 0, turn: p === leader && phase === "play" && !busy && !over,
    })));
  }

  function trumpChip() {
    if (!trump) return "";
    const s = suitOf(trump);
    return `<span class="hk-trump ${s.red ? "red" : ""}">حکم: ${s.sym} ${s.fa}</span>`;
  }

  function update(msg, opts = {}) {
    status.innerHTML = `${msg} ${trumpChip()}
      <span class="hk-score">ترفند: <b class="t0">ما ${faNum(tricksWon[0])}</b> · <b class="t1">حریف ${faNum(tricksWon[1])}</b> · دورها: <b>${faNum(gamesWon[0])}</b>–<b>${faNum(gamesWon[1])}</b></span>`;
    drawLegend();
    controls.innerHTML = "";
    if (opts.trumpChoice) {
      for (const s of SUITS) {
        const b = document.createElement("button");
        b.className = `hk-suit-btn ${s.red ? "red" : ""}`;
        b.innerHTML = `<big>${s.sym}</big>${s.fa}`;
        b.onclick = () => chooseTrump(s.k);
        controls.appendChild(b);
      }
    }
    if (opts.restart) {
      const btn = document.createElement("button");
      btn.className = "primary-btn";
      btn.textContent = "بازی از نو";
      btn.onclick = () => startHokm({ status, board, controls, legend });
      controls.appendChild(btn);
    }
  }

  /* ─── رندر میز ─── */
  function render() {
    const backStack = (p) => `<div class="hk-backs"><i></i><i></i><i></i><i></i><i></i><b>${faNum(hands[p].length)}</b></div>`;
    const seat = (p, cls) =>
      `<div class="hk-seat ${cls} ${p === leader && phase === "play" && !busy ? "turn" : ""}">
        <span class="hk-seat-name">${SEAT_NAMES[p]}</span>${backStack(p)}
      </div>`;
    const trickSlots = [0, 1, 2, 3].map((p) => {
      const t = trick.find((x) => x.p === p);
      return `<div class="tk-slot tk-s${p}">${t ? cardHTML(t.card, "played") : ""}</div>`;
    }).join("");

    board.className = "game-board hk-board";
    board.innerHTML = `
      <div class="hk-seats">${seat(2, "n")}${seat(1, "e")}${seat(3, "w")}</div>
      <div class="hk-table">
        <div class="hk-trick">${trickSlots}</div>
      </div>
      <div class="hk-hand">${hands[0].map((c) => cardHTML(c, isLegal(c) ? "" : "illegal")).join("")}</div>`;
  }

  function isLegal(card) {
    if (busy || over || phase !== "play") return false;
    const trickLead = trick.length ? trick[0].card.s : null;
    if (!trickLead) return true;
    if (card.s === trickLead) return true;
    return !hands[0].some((c) => c.s === trickLead);
  }

  /* ─── جریان بازی ─── */
  function newRound() {
    roundNo++;
    const deck = shuffle(makeDeck());
    hands = [[], [], [], []];
    for (let i = 0; i < 52; i++) hands[i % 4].push(deck[i]);
    // ۵ کارتِ اول؛ بقیه بعد از انتخابِ حکم
    const first5 = hands.map((h) => h.slice(0, 5));
    hands = first5;
    trick = [];
    tricksWon = [0, 0];
    trump = null;
    leader = hakem;
    phase = "trump";
    render();
    if (hakem === 0) {
      update("شما حاکم هستید — خالِ حکم را انتخاب کنید (پیشنهاد: خالِ بیشترِ دستتان)", { trumpChoice: true });
    } else {
      update(`${SEAT_NAMES[hakem]} حاکم است و حکم را انتخاب می‌کند…`);
      timer = setTimeout(aiChooseTrump, 900);
    }
  }

  function restDeal() {
    const deck = shuffle(makeDeck().filter((c) => !hands.flat().some((h) => h.id === c.id)));
    for (let i = 0; i < deck.length; i++) hands[i % 4].push(deck[i]);
  }

  function aiChooseTrump() {
    // خالِ بیشترین تعداد؛ تساوی: بیشترین ارزش
    const count = {};
    for (const s of SUITS) count[s.k] = { n: 0, sum: 0 };
    for (const c of hands[hakem]) {
      count[c.s].n++;
      count[c.s].sum += RANK_V[c.r];
    }
    trump = SUITS.reduce((best, s) => {
      const a = count[s.k], b = count[best.k];
      return a.n > b.n || (a.n === b.n && a.sum > b.sum) ? s : best;
    }).k;
    restDeal();
    phase = "play";
    render();
    update(`حکم شد: <b>${suitOf(trump).sym} ${suitOf(trump).fa}</b> — ${SEAT_NAMES[hakem]} شروع می‌کند`);
    timer = setTimeout(playNext, 1000);
  }

  function chooseTrump(s) {
    trump = s;
    restDeal();
    phase = "play";
    render();
    update(`حکم شما: <b>${suitOf(s).sym} ${suitOf(s).fa}</b> — اولین ترفند با شما`);
  }

  function currentWinner() {
    const lead = trick[0].card.s;
    let best = trick[0];
    for (const t of trick.slice(1)) {
      const bt = best.card, ct = t.card;
      if (ct.s === trump && bt.s !== trump) best = t;
      else if (ct.s === bt.s && RANK_V[ct.r] > RANK_V[bt.r]) best = t;
    }
    return best;
  }

  function aiPick(p) {
    const lead = trick.length ? trick[0].card.s : null;
    const hand = hands[p];
    const legal = lead ? hand.filter((c) => c.s === lead) : [...hand];
    const pool = legal.length ? legal : [...hand];
    const byV = (a, b) => RANK_V[a.r] - RANK_V[b.r];
    const lowest = [...pool].sort(byV)[0];
    const highest = [...pool].sort((a, b) => byV(b, a))[0];

    if (!lead) {
      // شروع: بالاترین کارتِ خالِ غیر حکمِ بلندتر
      const groups = {};
      for (const c of hand) {
        if (c.s === trump) continue;
        (groups[c.s] = groups[c.s] || []).push(c);
      }
      const suits = Object.values(groups).filter((g) => g.length);
      if (suits.length) {
        suits.sort((a, b) => b.length - a.length);
        return suits[0].sort((a, b) => byV(b, a))[0];
      }
      return highest;
    }
    if (legal.length) {
      const win = currentWinner();
      const partnerWin = teamOf(win.p) === teamOf(p);
      if (partnerWin) return lowest;
      // اگر حکم روی زمین است و ما فقط خالِ زمین داریم: کمترین
      const hasTrumpOnTable = trick.some((t) => t.card.s === trump);
      if (hasTrumpOnTable) return lowest;
      const beatable = legal.filter((c) => RANK_V[c.r] > RANK_V[currentWinner().card.r]);
      return beatable.length ? beatable.sort(byV)[0] : lowest;
    }
    // خالی از خالِ زمین: اگر حریف در حال بردن است، کمترین حکمِ برنده‌کن
    const win = currentWinner();
    if (teamOf(win.p) !== teamOf(p) && hand.some((c) => c.s === trump)) {
      const trumps = hand.filter((c) => c.s === trump);
      const winners = trumps.filter((c) => {
        const bestTrump = trick.filter((t) => t.card.s === trump);
        return !bestTrump.length || RANK_V[c.r] > Math.max(...bestTrump.map((t) => RANK_V[t.card.r]));
      });
      if (winners.length) return winners.sort(byV)[0];
    }
    return lowest;
  }

  async function playCard(p, card) {
    hands[p] = hands[p].filter((c) => c.id !== card.id);
    trick.push({ p, card });
    busy = p !== 0;
    render();
    if (trick.length === 4) {
      busy = true;
      update("ترفند تمام شد…");
      await delay(950);
      const win = currentWinner();
      tricksWon[teamOf(win.p)]++;
      trick = [];
      leader = win.p;
      busy = false;
      if (tricksWon[0] >= 7 || tricksWon[1] >= 7 || (tricksWon[0] + tricksWon[1] === 13 && tricksWon[0] !== tricksWon[1])) {
        // دور تمام شد
        const weWin = tricksWon[0] > tricksWon[1];
        gamesWon[weWin ? 0 : 1]++;
        phase = "done";
        render();
        update(`${weWin ? "🏆 تیمِ شما دور را برد" : "🤖 تیمِ حریف دور را برد"} (${faNum(tricksWon[0])}–${faNum(tricksWon[1])})`, { restart: false });
        const next = document.createElement("button");
        next.className = "primary-btn";
        next.textContent = "دورِ بعدی";
        next.onclick = () => { hakem = weWin ? 0 : 1; newRound(); };
        controls.appendChild(next);
        const restart = document.createElement("button");
        restart.className = "ghost-btn";
        restart.textContent = "از نو";
        restart.onclick = () => startHokm({ status, board, controls, legend });
        controls.appendChild(restart);
        return;
      }
      update(`${SEAT_NAMES[win.p]} ترفند را گرفت — نوبتِ او`);
      render();
      timer = setTimeout(playNext, 900);
      return;
    }
    playNext();
  }

  function playNext() {
    if (over) return;
    const p = (leader + trick.length) % 4;
    if (p === 0) {
      busy = false;
      render();
      update(trick.length ? "نوبت شما — کارتِ مجاز را بزنید" : "نوبت شما — هر کارتی می‌تواند شروع کند");
      return;
    }
    busy = true;
    render();
    update(`نوبت ${SEAT_NAMES[p]}…`);
    timer = setTimeout(() => {
      const card = aiPick(p);
      playCard(p, card);
    }, 850);
  }

  board.onclick = (e) => {
    const el = e.target.closest("[data-card]");
    if (!el || busy || over || phase !== "play") return;
    const card = hands[0].find((c) => c.id === el.dataset.card);
    if (!card) return;
    if (!isLegal(card)) {
      el.classList.add("shake");
      const lead = trick[0].card.s;
      update(`❌ باید ${suitOf(lead).fa} (${suitOf(lead).sym}) بازی کنید — کارتِ دیگر از این خال ندارید؟`);
      setTimeout(() => el.classList.remove("shake"), 500);
      return;
    }
    playCard(0, card);
  };

  render();
  update("حکمِ ایرانی — با پخشِ کارت شروع می‌کنیم…");
  timer = setTimeout(() => { hakem = 0; newRound(); }, 700);
  return () => { clearTimeout(timer); };
}
