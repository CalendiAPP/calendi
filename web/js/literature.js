// ═══ کلندی — بخش ادبیات v0.5 ═══
// از هر پنج شاعر بزرگ یک نمونه: فردوسی (شاهنامه)، حافظ، خیام، سعدی، شهریار.
// متون اصیل از گنجور؛ نمونهٔ پیش‌فرض هر روز بر پایهٔ JDN می‌چرخد و «نمونهٔ دیگر» تصادفی می‌چرخاند.

import { LITERATURE } from "./literature-data.js";

const state = {
  lang: "fa",
  faDigits: (s) => String(s),
  t: (key) => key,
  jdn: null,
  picks: {},
};

const LS_KEY = "calendi.litPicks";

const POETS = [
  { key: "ferdowsi", fa: "فردوسی", en: "Ferdowsi", book: "شاهنامه", kind: "story", icon: "📿", seed: 3 },
  { key: "hafez", fa: "حافظ", en: "Hafez", book: "دیوانِ حافظ", kind: "ghazal", icon: "🍷", seed: 11 },
  { key: "khayyam", fa: "خیام نیشابوری", en: "Khayyam", book: "رباعیات", kind: "poem", icon: "☀️", seed: 23 },
  { key: "saadi", fa: "سعدی شیرازی", en: "Saadi", book: "غزلیات", kind: "poem", icon: "🌹", seed: 41 },
  { key: "shahriar", fa: "شهریار", en: "Shahriar", book: "گزیدهٔ غزلیات", kind: "poem", icon: "✒️", seed: 57 },
  { key: "rumi", fa: "مولوی", en: "Rumi", book: "دیوانِ شمس", kind: "poem", icon: "🕯️", seed: 67 },
  { key: "nezami", fa: "نظامی گنجوی", en: "Nezami", book: "خمسه", kind: "poem", icon: "👑", seed: 73 },
  { key: "babataher", fa: "بابا طاهر", en: "Baba Tahir", book: "دوبیتی‌ها", kind: "poem", icon: "🪶", seed: 79 },
  { key: "roodaki", fa: "رودکی سمرقندی", en: "Rudaki", book: "دیوان — پراکنده‌ها", kind: "poem", icon: "🎵", seed: 83 },
  { key: "saeb", fa: "صائب تبریزی", en: "Saib", book: "دیوان — غزل‌ها", kind: "poem", icon: "🪞", seed: 89 },
  { key: "ouhadi", fa: "اوحدی مراغه‌ای", en: "Ouhadi", book: "جامِ جم", kind: "poem", icon: "💎", seed: 97 },
];

function loadPicks() {
  try {
    const raw = JSON.parse(localStorage.getItem(LS_KEY) || "null");
    if (raw && typeof raw === "object") return raw;
  } catch {}
  return {};
}

function savePicks() {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(state.picks));
  } catch {}
}

function itemsOf(poet) {
  if (poet.kind === "story") return LITERATURE.stories;
  if (poet.kind === "ghazal") return LITERATURE.ghazals;
  return LITERATURE.poems.filter((p) => p.poet === poet.key);
}

function currentItem(poet) {
  const list = itemsOf(poet);
  if (!list.length) return null;
  const pick = state.picks[poet.key];
  if (pick && pick.jdn === state.jdn && pick.idx < list.length) {
    return { item: list[pick.idx], idx: pick.idx, byUser: true };
  }
  // چرخشِ روزانهٔ متفاوت برای هر شاعر
  const idx = (Math.abs(Number(state.jdn) || 0) + poet.seed) % list.length;
  return { item: list[idx], idx, byUser: false };
}

/* ─── ابزارها ─── */

let els = null;

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]
  );
}

function num(x) {
  return state.lang === "fa" ? state.faDigits(x) : String(x);
}

function L(key) {
  return state.t(state.lang, key);
}

function poetName(poet) {
  return state.lang === "fa" ? poet.fa : poet.en;
}

function pieceSub(poet, item) {
  if (poet.kind === "story") return `${poet.book} — ${item.era}`;
  if (poet.kind === "ghazal") return `${poet.book} — ${L("litGhazalOf").replace("{v}", num(item.n))}`;
  return `${poet.book}${item.sub ? " — " + item.sub : ""}`;
}

/* ─── رندر کارت‌ها: شعرِ کامل + تفسیر ─── */

function poemHTML(item) {
  // متنِ کاملِ شعر (هر مصراع یک خط)
  const lines = String(item.text || "").split("\n").filter(Boolean);
  if (!lines.length) return "";
  return `<div class="lit-poem" dir="rtl">${lines.map((m) => `<span>${esc(m)}</span>`).join("")}</div>`;
}

function tafsirHTML(item) {
  const t = item.tafsir || "";
  if (!t) return "";
  return `<div class="lit-tafsir">
    <span class="lit-tafsir-title">📖 ${esc(L("litTafsir"))}</span>
    <p>${esc(t)}</p>
  </div>`;
}

function cardHTML(poet) {
  const cur = currentItem(poet);
  if (!cur) return "";
  const { item, idx, byUser } = cur;
  const list = itemsOf(poet);
  const badge = `${L("litSample")} ${num(idx + 1)} ${L("litOf")} ${num(list.length)}`;
  const isStory = poet.kind === "story";
  return `
    <article class="lit-card poet-card" data-poet="${poet.key}">
      <button class="lit-open" data-open="${poet.key}" title="${esc(L("litReadAll"))}">
        <img class="lit-img" src="img/lit/${esc(item.img)}" alt="" loading="lazy" width="576" height="432" />
        <span class="lit-badge ${byUser ? "by-user" : ""}">${esc(byUser ? L("litPickedBadge") : badge)}</span>
      </button>
      <div class="lit-body">
        <header class="lit-head">
          <h3>${poet.icon} ${esc(poetName(poet))}</h3>
          <span class="lit-sub">${esc(pieceSub(poet, item))}</span>
        </header>
        ${isStory
          ? `<div class="lit-poem lit-story" dir="rtl">${String(item.text || item.m1 + "\n" + (item.m2 || "")).split("\n").map((x) => `<span>${esc(x)}</span>`).join("")}</div>`
          : poemHTML(item)}
        ${tafsirHTML(item)}
        <div class="lit-actions">
          <button class="ghost-btn lit-more" data-more="${poet.key}">${esc(L("litAnother"))}</button>
          <button class="ghost-btn lit-browse" data-browse="${poet.key}">${esc(L("litBrowse"))}</button>
        </div>
      </div>
    </article>`;
}

function renderAll() {
  for (const poet of POETS) {
    const el = document.getElementById(`litCard-${poet.key}`);
    if (el) el.innerHTML = cardHTML(poet);
  }
  if (els && els.title) {
    els.title.textContent = L("litPoetsTitle");
    els.subtitle.textContent = L("litPoetsSubtitle");
  }
}

/* ─── خوانندهٔ کامل: شعرِ کامل + تفسیر ─── */

function openReader(poetKey, idx) {
  const poet = POETS.find((p) => p.key === poetKey);
  if (!poet) return;
  const list = itemsOf(poet);
  const item = list[((idx % list.length) + list.length) % list.length];
  const dlg = els.reader;
  dlg.querySelector(".reader-sub").textContent = `${poetName(poet)} · ${pieceSub(poet, item)}`;
  dlg.querySelector(".reader-title").textContent =
    poet.kind === "story" ? item.title : poet.kind === "ghazal" ? L("litGhazalOf").replace("{v}", num(item.n)) : item.sub || poet.book;
  dlg.querySelector(".reader-img").src = `img/lit/${item.img}`;
  // متنِ کاملِ شعر/داستان با قلمِ نستعلیق
  dlg.querySelector(".reader-text").innerHTML = esc(item.text || (item.m1 + "\n" + (item.m2 || "")))
    .split("\n")
    .filter(Boolean)
    .map((m) => `<span>${m}</span>`)
    .join("");
  const beyt = dlg.querySelector(".reader-beyt");
  beyt.innerHTML = poet.kind === "story" ? `<span>${esc(item.m1)}</span><span>${esc(item.m2)}</span>` : "";
  beyt.style.display = poet.kind === "story" ? "" : "none";
  // تفسیر زیرِ همان شعر
  const tafsirBox = dlg.querySelector(".reader-tafsir");
  if (tafsirBox) {
    tafsirBox.innerHTML = item.tafsir
      ? `<span class="lit-tafsir-title">📖 ${esc(L("litTafsir"))}</span><p>${esc(item.tafsir)}</p>`
      : "";
    tafsirBox.style.display = item.tafsir ? "" : "none";
  }
  const src = dlg.querySelector(".reader-src a");
  src.href = item.src;
  src.textContent = item.src.replace("https://ganjoor.net", "ganjoor.net");
  dlg.showModal();
}

/* ─── فهرستِ شاعر ─── */

function itemHTML(idx, title, sub) {
  return `<button class="lit-item" data-idx="${idx}">
    <span class="lit-item-title">${esc(title)}</span>
    <span class="lit-item-sub">${esc(sub)}</span>
  </button>`;
}

function openList(poetKey) {
  const poet = POETS.find((p) => p.key === poetKey);
  if (!poet) return;
  const list = itemsOf(poet);
  els.list.dataset.poet = poetKey;
  els.list.querySelector("h3").textContent = `${poet.icon} ${poetName(poet)} — ${poet.book}`;
  const blocks = list.map((item, idx) => {
    const title = poet.kind === "story" ? item.title : poet.kind === "ghazal" ? L("litGhazalOf").replace("{v}", num(item.n)) : item.sub || `—`;
    return itemHTML(idx, title, item.m1);
  });
  els.listItems.innerHTML = blocks.join("");
  els.listSearch.value = "";
  els.listSearch.placeholder = L("litSearchHint");
  const cur = currentItem(poet);
  const btn = els.listItems.querySelector(`[data-idx="${cur.idx}"]`);
  if (btn) btn.classList.add("current");
  els.list.showModal();
}

function pickFromList(poetKey, idx) {
  const poet = POETS.find((p) => p.key === poetKey);
  const list = itemsOf(poet);
  const item = list[((idx % list.length) + list.length) % list.length];
  state.picks[poetKey] = { idx: list.indexOf(item), jdn: state.jdn };
  savePicks();
  els.list.close();
  renderAll();
}

/* ─── راه‌اندازی ─── */

function setLang(lang, faDigitsFn) {
  state.lang = lang;
  state.faDigits = faDigitsFn;
  renderAll();
}

export function initLiterature({ lang, faDigits, todayJdn, t }) {
  state.lang = lang;
  state.faDigits = faDigits;
  state.t = t;
  state.jdn = todayJdn;
  state.picks = loadPicks();

  els = {
    title: document.getElementById("litTitle"),
    subtitle: document.querySelector(".lit-subtitle"),
    reader: document.getElementById("litReader"),
    list: document.getElementById("litList"),
    listItems: document.getElementById("litListItems"),
    listSearch: document.getElementById("litListSearch"),
  };

  setLang(lang, faDigits);

  document.getElementById("litSection").addEventListener("click", (e) => {
    const open = e.target.closest("[data-open]");
    if (open) {
      const poet = POETS.find((p) => p.key === open.dataset.open);
      const cur = currentItem(poet);
      openReader(poet.key, cur.idx);
      return;
    }
    const more = e.target.closest("[data-more]");
    if (more) {
      const poet = POETS.find((p) => p.key === more.dataset.more);
      const list = itemsOf(poet);
      const cur = currentItem(poet);
      let next = cur.idx;
      if (list.length > 1) {
        while (next === cur.idx) next = Math.floor(Math.random() * list.length);
      }
      state.picks[poet.key] = { idx: next, jdn: state.jdn };
      savePicks();
      renderAll();
      return;
    }
    const browse = e.target.closest("[data-browse]");
    if (browse) openList(browse.dataset.browse);
  });

  els.listItems.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-idx]");
    if (btn) pickFromList(els.list.dataset.poet, Number(btn.dataset.idx));
  });

  els.listSearch.addEventListener("input", () => {
    const q = els.listSearch.value.trim();
    for (const btn of els.listItems.querySelectorAll(".lit-item")) {
      btn.hidden = !!q && !btn.textContent.includes(q);
    }
  });

  els.reader.querySelector(".reader-close").addEventListener("click", () => els.reader.close());
  els.list.querySelector(".reader-close").addEventListener("click", () => els.list.close());
}

export function updateLiteratureLang(lang, faDigits) {
  setLang(lang, faDigits);
}
