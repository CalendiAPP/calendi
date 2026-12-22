// ═══ کلندی — حکم v0.7 (کارت‌های کامل) ═══
// حکمِ ایرانیِ چهارنفره: شما + کامپیوترِ شمال (شریک) در برابر شرقی و غربی.
// کارت‌ها با متنِ کامل (آس/شاه/بی‌بی/سرباز در فارسی، A/K/Q/J در انگلیسی)،
// چیدمانِ استانداردِ نقطه‌ها برای کارت‌های عددی و تصویرِ SVG برای کارت‌های صورت‌دار.
// قواعد: ۵ کارتِ اول، انتخابِ حکم توسط حاکم، سپس تا ۱۳ کارت؛ ترفندها با
// الزامِ همان خال؛ برنده: بالاترین حکم یا بالاترین خالِ زمین. دور = ۷ ترفند.

import { renderLegend, clearBoard, delay } from "./ui.js";
import { L, D, getLang } from "../i18n.js";

const SUITS = [
  { k: "s", sym: "♠", fa: "پیک", en: "Spades", red: false },
  { k: "h", sym: "♥", fa: "دل", en: "Hearts", red: true },
  { k: "d", sym: "♦", fa: "خشت", en: "Diamonds", red: true },
  { k: "c", sym: "♣", fa: "گشنیز", en: "Clubs", red: false },
];
const RANKS = [
  { k: "A", fa: "آس", v: 14 }, { k: "K", fa: "شاه", v: 13 }, { k: "Q", fa: "بی‌بی", v: 12 },
  { k: "J", fa: "سرباز", v: 11 }, { k: "10", fa: "۱۰", v: 10 }, { k: "9", fa: "۹", v: 9 },
  { k: "8", fa: "۸", v: 8 }, { k: "7", fa: "۷", v: 7 }, { k: "6", fa: "۶", v: 6 },
  { k: "5", fa: "۵", v: 5 }, { k: "4", fa: "۴", v: 4 }, { k: "3", fa: "۳", v: 3 }, { k: "2", fa: "۲", v: 2 },
];
const RANK_V = Object.fromEntries(RANKS.map((r) => [r.k, r.v]));
const RANK_FA = Object.fromEntries(RANKS.map((r) => [r.k, r.fa]));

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
const suitName = (k) => {
  const s = suitOf(k);
  return getLang() === "fa" ? s.fa : s.en;
};

/* ─── چیدمانِ نقطه‌های کارت‌های عددی (استاندارد) ─── */

const PIPS = {
  "2":  [[50, 22], [50, 78]],
  "3":  [[50, 22], [50, 50], [50, 78]],
  "4":  [[28, 22], [72, 22], [28, 78], [72, 78]],
  "5":  [[28, 22], [72, 22], [50, 50], [28, 78], [72, 78]],
  "6":  [[28, 22], [72, 22], [28, 50], [72, 50], [28, 78], [72, 78]],
  "7":  [[28, 22], [72, 22], [50, 36], [28, 50], [72, 50], [28, 78], [72, 78]],
  "8":  [[28, 22], [72, 22], [50, 36], [28, 50], [72, 50], [50, 64], [28, 78], [72, 78]],
  "9":  [[28, 18], [72, 18], [28, 39], [72, 39], [50, 50], [28, 61], [72, 61], [28, 82], [72, 82]],
  "10": [[28, 18], [72, 18], [50, 29], [28, 39], [72, 39], [28, 61], [72, 61], [50, 71], [28, 82], [72, 82]],
};

/* ─── تصویرِ کارت‌های صورت‌دار (SVG پارامتری) ─── */

function courtSVG(rank, sym, red) {
  const robe = red ? "#b3444e" : "#37415a";
  const robeDark = red ? "#8e2f38" : "#242c41";
  const gold = "#d9a13c";
  const skin = "#efe0c8";
  const ink = "#2c2618";
  const head = `<circle cx="30" cy="30" r="11" fill="${skin}" stroke="${ink}" stroke-width="1.4"/>
    <circle cx="26.5" cy="28.5" r="1.5" fill="${ink}"/><circle cx="33.5" cy="28.5" r="1.5" fill="${ink}"/>
    <path d="M26.5 34.5q3.5 2.5 7 0" fill="none" stroke="${ink}" stroke-width="1.3" stroke-linecap="round"/>`;
  const emblem = `<text x="30" y="66" text-anchor="middle" font-size="13" fill="${red ? "#b3444e" : "#37415a"}" font-weight="700">${sym}</text>`;
  let crown = "";
  if (rank === "K") {
    crown = `<path d="M17 20l4-9 5 6 4-9 4 9 5-6 4 9z" fill="${gold}" stroke="#8a6a1f" stroke-width="1"/>
      <circle cx="17" cy="10" r="1.6" fill="${gold}" stroke="#8a6a1f" stroke-width=".7"/>
      <circle cx="30" cy="7" r="1.8" fill="${gold}" stroke="#8a6a1f" stroke-width=".7"/>
      <circle cx="43" cy="10" r="1.6" fill="${gold}" stroke="#8a6a1f" stroke-width=".7"/>
      <path d="M23 40q3 4 7 4t7-4l-2 6q-5 2-10 0z" fill="#e8e0cf" opacity=".85"/>`;
  } else if (rank === "Q") {
    crown = `<path d="M18 20q12-12 24 0l-2-10-4 5-3-7-3 7-4-5-4 5z" fill="${gold}" stroke="#8a6a1f" stroke-width="1"/>
      <circle cx="30" cy="8" r="1.8" fill="${gold}" stroke="#8a6a1f" stroke-width=".7"/>
      <path d="M19 21q11-9 22 0" fill="none" stroke="${gold}" stroke-width="2.4" stroke-linecap="round"/>`;
  } else {
    crown = `<path d="M18 20q12-8 24 0z" fill="${robe}" stroke="${ink}" stroke-width="1.2"/>
      <path d="M18 20q-6-2-8-9 7 1 9 5z" fill="${gold}" stroke="#8a6a1f" stroke-width=".8"/>
      <circle cx="30" cy="14" r="1.6" fill="${gold}" stroke="#8a6a1f" stroke-width=".7"/>`;
  }
  const body = `<path d="M17 44q13-5 26 0l5 34q-18 6-36 0z" fill="${robe}" stroke="${robeDark}" stroke-width="1.6"/>
    <path d="M28 44q2 10 4 24q2-14 4-24z" fill="${gold}" opacity=".55"/>`;
  return `<svg class="hk-court" viewBox="0 0 60 92" aria-hidden="true">${body}${crown}${head}${emblem}</svg>`;
}

/* ─── چهرهٔ کاملِ کارت ─── */

function cardHTML(card, extra = "") {
  const s = suitOf(card.s);
  const fa = getLang() === "fa";
  const label = fa ? RANK_FA[card.r] : card.r;
  let center = "";
  if (card.r === "A") {
    center = `<span class="hk-ace ${s.red ? "red" : "blk"}">${s.sym}</span>`;
  } else if (PIPS[card.r]) {
    center = `<span class="hk-pips">` + PIPS[card.r].map(([x, y]) =>
      `<i style="inset-inline-start:${x}%;top:${y}%">${s.sym}</i>`).join("") + `</span>`;
  } else {
    center = courtSVG(card.r, s.sym, s.red);
  }
  return `<div class="hk-card ${s.red ? "red" : "blk"} ${extra}" data-card="${card.id}">
    <span class="hk-corner"><b>${label}</b><i>${s.sym}</i></span>
    ${center}
    <span class="hk-corner c2"><b>${label}</b><i>${s.sym}</i></span>
  </div>`;
}

/* ─── بازی ─── */

export function startHokm({ status, board, controls, legend }) {
  let hands = [[], [], [], []];
  let trump = null;
  let hakem = 0;
  let leader = 0;
  let trick = [];      // [{p, card}]
  let tricksWon = [0, 0];  // تیم {0,2} و تیم {1,3}
  let gamesWon = [0, 0];   // دورهای برده
  let phase = "deal";  // deal | trump | play | done
  let busy = false;
  let over = false;
  let timer = null;
  let trickWinnerP = null;

  clearBoard(board);

  const teamOf = (p) => (p === 0 || p === 2 ? 0 : 1);
  const seatName = (p) => L(["gHkSeat0", "gHkSeat1", "gHkSeat2", "gHkSeat3"][p]);

  const SEAT_CLS = ["pl-red", "pl-blue", "pl-green", "pl-yellow"];
  function drawLegend() {
    renderLegend(legend, [0, 1, 2, 3].map((p) => ({
      name: seatName(p),
      cls: SEAT_CLS[p],
      me: p === 0, turn: p === leader && phase === "play" && !busy && !over,
    })));
  }

  function trumpChip() {
    if (!trump) return "";
    const s = suitOf(trump);
    return `<span class="hk-trump ${s.red ? "red" : ""}">${L("gHkTrump", { sym: s.sym, name: suitName(trump) })}</span>`;
  }

  function update(msg, opts = {}) {
    status.innerHTML = `<span class="gs-msg">${msg}</span> ${trumpChip()}
      <span class="hk-score">${L("gHkTricks", { a: D(tricksWon[0]), b: D(tricksWon[1]), c: D(gamesWon[0]), d: D(gamesWon[1]) })}</span>`;
    drawLegend();
    controls.innerHTML = "";
    if (opts.trumpChoice) {
      for (const s of SUITS) {
        const b = document.createElement("button");
        b.className = `hk-suit-btn ${s.red ? "red" : ""}`;
        b.innerHTML = `<big>${s.sym}</big>${suitName(s.k)}`;
        b.onclick = () => chooseTrump(s.k);
        controls.appendChild(b);
      }
    }
    if (opts.restart) {
      const btn = document.createElement("button");
      btn.className = "primary-btn";
      btn.textContent = L("gRestart");
      btn.onclick = () => startHokm({ status, board, controls, legend });
      controls.appendChild(btn);
    }
  }

  /* ─── رندر میز ─── */
  const sortHand = (h) => {
    const order = { s: 0, h: 1, d: 2, c: 3 };
    return [...h].sort((a, b) => order[a.s] - order[b.s] || RANK_V[b.r] - RANK_V[a.r]);
  };

  function render() {
    const backs = (p) => `<div class="hk-backs" style="--n:${Math.min(hands[p].length, 13)}">
      ${Array.from({ length: Math.min(hands[p].length, 10) }, () => "<i></i>").join("")}
      <b>${D(hands[p].length)}</b></div>`;
    const seat = (p, cls) =>
      `<div class="hk-seat ${cls} ${p === leader && phase === "play" && !busy ? "turn" : ""} ${trickWinnerP === p ? "won" : ""}">
        <span class="hk-seat-name">${seatName(p)}</span>${backs(p)}
      </div>`;
    const trickSlots = [0, 1, 2, 3].map((p) => {
      const t = trick.find((x) => x.p === p);
      return `<div class="tk-slot tk-s${p}${t ? " filled" : ""}">${t ? cardHTML(t.card, "played") : ""}</div>`;
    }).join("");

    board.className = "game-board hk-board";
    board.innerHTML = `
      <div class="hk-seats">${seat(2, "n")}${seat(1, "e")}${seat(3, "w")}</div>
      <div class="hk-table">
        <div class="hk-trick">${trickSlots}</div>
      </div>
      <div class="hk-hand">${sortHand(hands[0]).map((c) => cardHTML(c, isLegal(c) ? "" : "illegal")).join("")}</div>`;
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
    const deck = shuffle(makeDeck());
    hands = [[], [], [], []];
    for (let i = 0; i < 52; i++) hands[i % 4].push(deck[i]);
    // ۵ کارتِ اول؛ بقیه بعد از انتخابِ حکم
    hands = hands.map((h) => h.slice(0, 5));
    trick = [];
    tricksWon = [0, 0];
    trump = null;
    trickWinnerP = null;
    leader = hakem;
    phase = "trump";
    render();
    if (hakem === 0) {
      update(L("gHkYouHakem"), { trumpChoice: true });
    } else {
      update(L("gHkAiHakem", { v: seatName(hakem) }));
      timer = setTimeout(aiChooseTrump, 900);
    }
  }

  function restDeal() {
    const deck = shuffle(makeDeck().filter((c) => !hands.flat().some((h) => h.id === c.id)));
    for (let i = 0; i < deck.length; i++) hands[i % 4].push(deck[i]);
  }

  function aiChooseTrump() {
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
    update(L("gHkTrumpSet", { v: `<b>${suitOf(trump).sym} ${suitName(trump)}</b>`, w: seatName(hakem) }));
    timer = setTimeout(playNext, 1000);
  }

  function chooseTrump(s) {
    trump = s;
    restDeal();
    phase = "play";
    render();
    update(L("gHkYourTrump", { v: `<b>${suitOf(s).sym} ${suitName(s)}</b>` }));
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
      const hasTrumpOnTable = trick.some((t) => t.card.s === trump);
      if (hasTrumpOnTable) return lowest;
      const beatable = legal.filter((c) => RANK_V[c.r] > RANK_V[currentWinner().card.r]);
      return beatable.length ? beatable.sort(byV)[0] : lowest;
    }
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
      update(L("gHkTrickDone"));
      await delay(950);
      const win = currentWinner();
      tricksWon[teamOf(win.p)]++;
      trick = [];
      leader = win.p;
      trickWinnerP = win.p;
      busy = false;
      if (tricksWon[0] >= 7 || tricksWon[1] >= 7 || (tricksWon[0] + tricksWon[1] === 13 && tricksWon[0] !== tricksWon[1])) {
        const weWin = tricksWon[0] > tricksWon[1];
        gamesWon[weWin ? 0 : 1]++;
        phase = "done";
        render();
        update(weWin
          ? L("gHkRoundWin", { a: D(tricksWon[0]), b: D(tricksWon[1]) })
          : L("gHkRoundLose", { a: D(tricksWon[0]), b: D(tricksWon[1]) }));
        const next = document.createElement("button");
        next.className = "primary-btn";
        next.textContent = L("gHkNextRound");
        next.onclick = () => { hakem = weWin ? 0 : 1; trickWinnerP = null; newRound(); };
        controls.appendChild(next);
        const restart = document.createElement("button");
        restart.className = "ghost-btn";
        restart.textContent = L("gHkFresh");
        restart.onclick = () => startHokm({ status, board, controls, legend });
        controls.appendChild(restart);
        timer = setTimeout(() => { trickWinnerP = null; render(); }, 1600);
        return;
      }
      update(L("gHkTrickWin", { v: seatName(win.p) }));
      render();
      timer = setTimeout(() => { trickWinnerP = null; playNext(); }, 900);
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
      update(trick.length ? L("gHkYourTurn") : L("gHkYourLead"));
      return;
    }
    busy = true;
    render();
    update(L("gHkAiTurn", { v: seatName(p) }));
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
      update(L("gHkMustFollow", { v: suitName(lead), sym: suitOf(lead).sym }));
      setTimeout(() => el.classList.remove("shake"), 500);
      return;
    }
    playCard(0, card);
  };

  render();
  update(L("gHkDeal"));
  timer = setTimeout(() => { hakem = 0; newRound(); }, 700);
  return () => { clearTimeout(timer); };
}
