// ═══ کلندی — بخش ادبیات v0.3 ═══
// پنج منبع: داستانِ روزِ شاهنامه + غزلِ روزِ حافظ + شعرِ روز
// (به نوبت: خیام نیشابوری، سعدی شیرازی، شهریار).
// متون اصیل از گنجور؛ انتخاب روزانه بر پایهٔ JDN؛ انتخابِ کاربر تا پایان همان روز می‌ماند.

import { LITERATURE } from "./literature-data.js";

const state = {
  lang: "fa",
  faDigits: (s) => String(s),
  t: (key) => key,
  jdn: null,
  picks: {},
};

const LS_KEY = "calendi.litPicks";
const POET_ORDER = ["khayyam", "saadi", "shahriar"];
const POET_ICON = { khayyam: "☀️", saadi: "🌹", shahriar: "✒️" };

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

function dailyIndex(arr) {
  const jdn = Math.abs(Number(state.jdn) || 0);
  return jdn % arr.length;
}

function current(arr, kind) {
  const pick = state.picks[kind];
  if (pick && pick.jdn === state.jdn) {
    const idx = arr.findIndex((x) => x.id === pick.id);
    if (idx >= 0) return { item: arr[idx], idx, byUser: true };
  }
  const idx = dailyIndex(arr);
  return { item: arr[idx], idx, byUser: false };
}

/* ─── شعرِ روز: چرخش بین سه شاعر ─── */

function dailyPoet() {
  return POET_ORDER[dailyIndex(POET_ORDER)];
}

function currentPoet() {
  const pick = state.picks.poem;
  if (pick && pick.jdn === state.jdn && pick.poet) return pick.poet;
  return dailyPoet();
}

function poemsOf(poet) {
  return LITERATURE.poems.filter((p) => p.poet === poet);
}

function currentPoem() {
  const poet = currentPoet();
  const list = poemsOf(poet);
  const pick = state.picks.poem;
  if (pick && pick.jdn === state.jdn && pick.id) {
    const idx = list.findIndex((x) => x.id === pick.id);
    if (idx >= 0) return { item: list[idx], idx, byUser: true, poet };
  }
  const idx = Math.abs(Number(state.jdn) || 0) % Math.max(list.length, 1);
  return { item: list[idx], idx, byUser: false, poet };
}

/* ─── رندر ─── */

let els = null;

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]
  );
}

function num(x) {
  return state.lang === "fa" ? state.faDigits(x) : String(x);
}

function pName(poet) {
  const p = LITERATURE.poems.find((x) => x.poet === poet);
  return p ? p.poetFa : poet;
}

function cardHTML(kind, item, byUser, moreLabel, badge, subLabel, extra = "") {
  const verses = item.text ? item.text.split("\n").length : 0;
  const isStory = kind === "story";
  return `
    <article class="lit-card" data-kind="${kind}" data-id="${esc(item.id)}">
      <button class="lit-open" data-open="${kind}" title="${esc(L("litReadAll"))}">
        <img class="lit-img" src="img/lit/${esc(item.img)}" alt="" loading="lazy" width="576" height="432" />
        <span class="lit-badge ${byUser ? "by-user" : ""}">${esc(badge)}</span>
      </button>
      <div class="lit-body">
        <header class="lit-head">
          <h3>${esc(isStory ? item.title : subLabel)}</h3>
          <span class="lit-sub">${esc(isStory ? item.era : (item.poetFa || "حافظ"))}</span>
        </header>
        <blockquote class="lit-beyt">
          <span>${esc(item.m1)}</span>
          <span>${esc(item.m2)}</span>
        </blockquote>
        ${isStory ? `<p class="lit-summary">${esc(item.summary)}</p>` : ""}
        <div class="lit-actions">
          <button class="ghost-btn lit-more" data-more="${kind}">${esc(moreLabel)}</button>
          <button class="ghost-btn lit-browse" data-browse="${kind}">${esc(L("litBrowse"))}</button>
          ${kind !== "story" && verses ? `<span class="lit-verses">${esc(L("litVerses").replace("{v}", num(verses)))}</span>` : ""}
        </div>
        ${extra}
      </div>
    </article>`;
}

function render(kind) {
  const el = kind === "story" ? els.story : kind === "ghazal" ? els.hafez : els.poem;
  if (!el) return;
  if (kind === "story") {
    const { item, idx, byUser } = current(LITERATURE.stories, "story");
    el.innerHTML = cardHTML("story", item, byUser, L("litAnother"),
      byUser ? L("litPickedBadge") : L("litDailyBadge"),
      L("litStoryOf").replace("{v}", num(idx + 1)));
  } else if (kind === "ghazal") {
    const { item, byUser } = current(LITERATURE.ghazals, "ghazal");
    el.innerHTML = cardHTML("ghazal", item, byUser, L("litAnotherGhazal"),
      byUser ? L("litPickedBadge") : L("litDailyBadge"),
      L("litGhazalOf").replace("{v}", num(item.n)));
  } else {
    const { item, byUser, poet } = currentPoem();
    const extra = `<div class="lit-poets">${POET_ORDER.map((p) =>
      `<button class="lit-poet-chip ${p === poet ? "on" : ""}" data-poet="${p}">${POET_ICON[p]} ${esc(pName(p))}</button>`
    ).join("")}</div>`;
    el.innerHTML = cardHTML("poem", item, byUser,
      L("litAnotherPoem"), byUser ? L("litPickedBadge") : L("litDailyBadge"),
      item.sub || "", extra);
  }
}

function renderAll() {
  if (!state.jdn) return;
  render("story");
  render("ghazal");
  render("poem");
}

/* ─── خوانندهٔ کامل ─── */

function openReader(kind, idx, poet) {
  let item, sub, title;
  if (kind === "story") {
    const arr = LITERATURE.stories;
    item = arr[((idx % arr.length) + arr.length) % arr.length];
    sub = item.era + " · " + L("litStoryOf").replace("{v}", num(idx + 1));
    title = item.title;
  } else if (kind === "ghazal") {
    const arr = LITERATURE.ghazals;
    item = arr[((idx % arr.length) + arr.length) % arr.length];
    sub = "حافظ · " + L("litGhazalOf").replace("{v}", num(item.n));
    title = L("litGhazalOf").replace("{v}", num(item.n));
  } else {
    const list = poemsOf(poet || currentPoet());
    item = list[((idx % list.length) + list.length) % list.length];
    sub = item.poetFa + " · " + (item.sub || "");
    title = item.poetFa;
  }
  const dlg = els.reader;
  dlg.querySelector(".reader-sub").textContent = sub;
  dlg.querySelector(".reader-title").textContent = title;
  dlg.querySelector(".reader-img").src = `img/lit/${item.img}`;
  dlg.querySelector(".reader-text").innerHTML = esc(item.text)
    .split("\n")
    .map((m) => `<span>${m}</span>`)
    .join("");
  const beyt = dlg.querySelector(".reader-beyt");
  beyt.innerHTML = kind === "story" ? `<span>${esc(item.m1)}</span><span>${esc(item.m2)}</span>` : "";
  beyt.style.display = kind === "story" ? "" : "none";
  const src = dlg.querySelector(".reader-src a");
  src.href = item.src;
  src.textContent = item.src.replace("https://ganjoor.net", "ganjoor.net");
  dlg.showModal();
}

/* ─── فهرست انتخاب ─── */

function itemHTML(idx, title, sub) {
  return `<button class="lit-item" data-idx="${idx}">
    <span class="lit-item-title">${esc(title)}</span>
    <span class="lit-item-sub">${esc(sub)}</span>
  </button>`;
}

function openList(kind) {
  els.list.dataset.kind = kind;
  const blocks = [];
  if (kind === "story") {
    els.list.querySelector("h3").textContent = L("litShahnameh");
    LITERATURE.stories.forEach((item, idx) => {
      blocks.push(itemHTML(idx, item.title, item.era));
    });
  } else if (kind === "ghazal") {
    els.list.querySelector("h3").textContent = L("litHafez");
    LITERATURE.ghazals.forEach((item, idx) => {
      blocks.push(itemHTML(idx, L("litGhazalOf").replace("{v}", num(item.n)), item.m1));
    });
  } else {
    els.list.querySelector("h3").textContent = L("litPoems");
    for (const poet of POET_ORDER) {
      blocks.push(`<div class="lit-group">${POET_ICON[poet]} ${esc(pName(poet))}</div>`);
      poemsOf(poet).forEach((item, idx) => {
        blocks.push(`<button class="lit-item" data-idx="${idx}" data-poet="${poet}">
          <span class="lit-item-title">${esc(item.sub)}</span>
          <span class="lit-item-sub">${esc(item.m1)}</span>
        </button>`);
      });
    }
  }
  els.listItems.innerHTML = blocks.join("");
  els.listSearch.value = "";
  els.listSearch.placeholder = L("litSearchHint");
  els.list.showModal();
  const curIdx = kind === "story" ? current(LITERATURE.stories, "story").idx
    : kind === "ghazal" ? current(LITERATURE.ghazals, "ghazal").idx
    : currentPoem().idx;
  const curPoet = kind === "poem" ? currentPoet() : null;
  const btn = els.listItems.querySelector(
    kind === "poem" ? `[data-idx="${curIdx}"][data-poet="${curPoet}"]` : `[data-idx="${curIdx}"]`
  );
  if (btn) btn.classList.add("current");
}

function pickFromList(kind, idx, poet) {
  if (kind === "story") {
    const arr = LITERATURE.stories;
    const item = arr[((idx % arr.length) + arr.length) % arr.length];
    state.picks.story = { id: item.id, jdn: state.jdn };
  } else if (kind === "ghazal") {
    const arr = LITERATURE.ghazals;
    const item = arr[((idx % arr.length) + arr.length) % arr.length];
    state.picks.ghazal = { id: item.id, jdn: state.jdn };
  } else {
    const list = poemsOf(poet);
    const item = list[((idx % list.length) + list.length) % list.length];
    state.picks.poem = { id: item.id, poet, jdn: state.jdn };
  }
  savePicks();
  els.list.close();
  render(kind);
}

/* ─── راه‌اندازی ─── */

function setLang(lang, faDigitsFn) {
  state.lang = lang;
  state.faDigits = faDigitsFn;
  if (els) {
    els.title.textContent = L("litSectionTitle");
    els.storyTitle.textContent = L("litShahnameh");
    els.hafezTitle.textContent = L("litHafez");
    els.poemTitle.textContent = L("litPoems");
    renderAll();
  }
}

export function initLiterature({ lang, faDigits, todayJdn, t }) {
  state.lang = lang;
  state.faDigits = faDigits;
  state.t = t;
  state.jdn = todayJdn;
  state.picks = loadPicks();

  els = {
    section: document.getElementById("litSection"),
    title: document.getElementById("litTitle"),
    story: document.getElementById("litStoryCard"),
    hafez: document.getElementById("litGhazalCard"),
    poem: document.getElementById("litPoemCard"),
    storyTitle: document.getElementById("litStoryTitle"),
    hafezTitle: document.getElementById("litHafezTitle"),
    poemTitle: document.getElementById("litPoemTitle"),
    reader: document.getElementById("litReader"),
    list: document.getElementById("litList"),
    listItems: document.getElementById("litListItems"),
    listSearch: document.getElementById("litListSearch"),
  };

  setLang(lang, faDigits);

  els.section.addEventListener("click", (e) => {
    const open = e.target.closest("[data-open]");
    if (open) {
      const kind = open.dataset.open;
      const idx = kind === "story" ? current(LITERATURE.stories, "story").idx
        : kind === "ghazal" ? current(LITERATURE.ghazals, "ghazal").idx
        : currentPoem().idx;
      openReader(kind, idx, kind === "poem" ? currentPoet() : undefined);
      return;
    }
    const more = e.target.closest("[data-more]");
    if (more) {
      const kind = more.dataset.more;
      if (kind === "story") {
        const cur = current(LITERATURE.stories, "story");
        const next = (cur.idx + 1) % LITERATURE.stories.length;
        state.picks.story = { id: LITERATURE.stories[next].id, jdn: state.jdn };
        savePicks();
      } else if (kind === "ghazal") {
        const cur = current(LITERATURE.ghazals, "ghazal");
        const next = (cur.idx + 1) % LITERATURE.ghazals.length;
        state.picks.ghazal = { id: LITERATURE.ghazals[next].id, jdn: state.jdn };
        savePicks();
      } else {
        const poet = currentPoet();
        const list = poemsOf(poet);
        const cur = currentPoem();
        const next = (cur.idx + 1) % list.length;
        state.picks.poem = { id: list[next].id, poet, jdn: state.jdn };
        savePicks();
      }
      render(kind);
      return;
    }
    const browse = e.target.closest("[data-browse]");
    if (browse) openList(browse.dataset.browse);
    const chip = e.target.closest("[data-poet]");
    if (chip) {
      const poet = chip.dataset.poet;
      const list = poemsOf(poet);
      const idx = Math.abs(Number(state.jdn) || 0) % Math.max(list.length, 1);
      state.picks.poem = { id: list[idx].id, poet, jdn: state.jdn };
      savePicks();
      render("poem");
    }
  });

  els.listItems.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-idx]");
    if (btn) pickFromList(els.list.dataset.kind, Number(btn.dataset.idx), btn.dataset.poet);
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

function L(key) {
  return state.t(state.lang, key);
}
