// ═══ کلندی — بخش ادبیات: داستانِ روزِ شاهنامه + غزلِ روزِ حافظ ═══
// متون اصیل از گنجور (غزلیات ۱–۴۰، بخش‌های داستانی شاهنامه).
// انتخابِ روزانه بر پایهٔ روزِ سال؛ کاربر می‌تواند داستان/غزل دلخواه را برگزیند
// و انتخابش تا فردا می‌ماند.

import { LITERATURE } from "./literature-data.js";

const state = {
  lang: "fa",
  faDigits: (s) => String(s),
  t: (key) => key,
  jdn: null,
  // انتخاب‌های کاربر: { story: {id, jdn}, ghazal: {id, jdn} }
  picks: {},
};

const LS_KEY = "calendi.litPicks";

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

/** انتخاب روزانه: بر پایهٔ JDN — پایدار بین بارگذاری‌ها */
function dailyIndex(arr) {
  const jdn = Math.abs(Number(state.jdn) || 0);
  return jdn % arr.length;
}

function current(arr, kind) {
  const pick = state.picks[kind];
  // انتخاب کاربر فقط برای همان روز معتبر است؛ روز بعد به «انتخاب امروز» برمی‌گردد
  if (pick && pick.jdn === state.jdn) {
    const idx = arr.findIndex((x) => x.id === pick.id);
    if (idx >= 0) return { item: arr[idx], idx, byUser: true };
  }
  const idx = dailyIndex(arr);
  return { item: arr[idx], idx, byUser: false };
}

/* ─── رندر کارت‌ها ─── */

let els = null;

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]
  );
}

function num(x) {
  return state.lang === "fa" ? state.faDigits(x) : String(x);
}

function cardHTML(kind, item, byUser, moreLabel, badge, subLabel) {
  const verses = item.text ? item.text.split("\n").length : 0;
  return `
    <article class="lit-card" data-kind="${kind}" data-id="${esc(item.id)}">
      <button class="lit-open" data-open="${kind}" title="${esc(L("litReadAll"))}">
        <img class="lit-img" src="img/lit/${esc(item.img)}" alt="" loading="lazy" width="576" height="432" />
        <span class="lit-badge ${byUser ? "by-user" : ""}">${esc(badge)}</span>
      </button>
      <div class="lit-body">
        <header class="lit-head">
          <h3>${esc(kind === "story" ? item.title : subLabel)}</h3>
          <span class="lit-sub">${esc(kind === "story" ? item.era : "حافظ")}</span>
        </header>
        <blockquote class="lit-beyt">
          <span>${esc(item.m1)}</span>
          <span>${esc(item.m2)}</span>
        </blockquote>
        ${kind === "story" ? `<p class="lit-summary">${esc(item.summary)}</p>` : ""}
        <div class="lit-actions">
          <button class="ghost-btn lit-more" data-more="${kind}">${esc(moreLabel)}</button>
          <button class="ghost-btn lit-browse" data-browse="${kind}">${esc(L("litBrowse"))}</button>
          ${kind === "ghazal" && verses ? `<span class="lit-verses">${esc(L("litVerses").replace("{v}", num(verses)))}</span>` : ""}
        </div>
      </div>
    </article>`;
}

function render(kind) {
  const arr = kind === "story" ? LITERATURE.stories : LITERATURE.ghazals;
  const { item, idx, byUser } = current(arr, kind);
  const el = kind === "story" ? els.story : els.hafez;
  if (!el) return;
  el.innerHTML = cardHTML(
    kind, item, byUser,
    kind === "story" ? L("litAnother") : L("litAnotherGhazal"),
    byUser ? L("litPickedBadge") : L("litDailyBadge"),
    kind === "story"
      ? L("litStoryOf").replace("{v}", num(idx + 1))
      : L("litGhazalOf").replace("{v}", num(item.n))
  );
}

function renderAll() {
  if (!state.jdn) return;
  render("story");
  render("ghazal");
}

/* ─── خوانندهٔ کامل (دیالوگ) ─── */

function openReader(kind, idx) {
  const arr = kind === "story" ? LITERATURE.stories : LITERATURE.ghazals;
  const item = arr[((idx % arr.length) + arr.length) % arr.length];
  const dlg = els.reader;
  const sub =
    kind === "story"
      ? item.era + " · " + L("litStoryOf").replace("{v}", num(idx + 1))
      : "حافظ · " + L("litGhazalOf").replace("{v}", num(item.n));
  dlg.querySelector(".reader-sub").textContent = sub;
  dlg.querySelector(".reader-title").textContent =
    kind === "story" ? item.title : L("litGhazalOf").replace("{v}", num(item.n));
  dlg.querySelector(".reader-img").src = `img/lit/${item.img}`;
  const text =
    kind === "story"
      ? esc(item.summary)
      : esc(item.text)
          .split("\n")
          .map((m) => `<span>${m}</span>`)
          .join("");
  dlg.querySelector(".reader-text").innerHTML = text;
  const beyt = dlg.querySelector(".reader-beyt");
  beyt.innerHTML = kind === "story" ? `<span>${esc(item.m1)}</span><span>${esc(item.m2)}</span>` : "";
  beyt.style.display = kind === "story" ? "" : "none";
  const src = dlg.querySelector(".reader-src a");
  src.href = item.src;
  src.textContent = item.src.replace("https://ganjoor.net", "ganjoor.net");
  dlg.showModal();
}

/* ─── فهرست انتخاب ─── */

function openList(kind) {
  els.list.dataset.kind = kind;
  const items = (kind === "story" ? LITERATURE.stories : LITERATURE.ghazals).map((item, idx) => {
    const title = kind === "story" ? item.title : L("litGhazalOf").replace("{v}", num(item.n));
    const sub = kind === "story" ? item.era : item.m1;
    return `<button class="lit-item" data-idx="${idx}">
      <span class="lit-item-title">${esc(title)}</span>
      <span class="lit-item-sub">${esc(sub)}</span>
    </button>`;
  });
  els.listItems.innerHTML = items.join("");
  els.list.querySelector("h3").textContent = kind === "story" ? L("litShahnameh") : L("litHafez");
  els.listSearch.value = "";
  els.listSearch.placeholder = L("litSearchHint");
  els.list.showModal();
  // کارتِ انتخابِ فعلی برجسته شود
  const cur = current(kind === "story" ? LITERATURE.stories : LITERATURE.ghazals, kind);
  const btn = els.listItems.querySelector(`[data-idx="${cur.idx}"]`);
  if (btn) btn.classList.add("current");
}

function pickFromList(kind, idx) {
  const arr = kind === "story" ? LITERATURE.stories : LITERATURE.ghazals;
  const item = arr[((idx % arr.length) + arr.length) % arr.length];
  state.picks[kind] = { id: item.id, jdn: state.jdn };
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
    storyTitle: document.getElementById("litStoryTitle"),
    hafezTitle: document.getElementById("litHafezTitle"),
    reader: document.getElementById("litReader"),
    list: document.getElementById("litList"),
    listItems: document.getElementById("litListItems"),
    listSearch: document.getElementById("litListSearch"),
  };

  setLang(lang, faDigits);

  // رویدادها — با تفویض، چون کارت‌ها بازرندر می‌شوند
  els.section.addEventListener("click", (e) => {
    const open = e.target.closest("[data-open]");
    if (open) {
      const kind = open.dataset.open;
      const cur = current(kind === "story" ? LITERATURE.stories : LITERATURE.ghazals, kind);
      openReader(kind, cur.idx);
      return;
    }
    const more = e.target.closest("[data-more]");
    if (more) {
      const kind = more.dataset.more;
      const arr = kind === "story" ? LITERATURE.stories : LITERATURE.ghazals;
      const cur = current(arr, kind);
      const next = (cur.idx + 1) % arr.length;
      state.picks[kind] = { id: arr[next].id, jdn: state.jdn };
      savePicks();
      render(kind);
      return;
    }
    const browse = e.target.closest("[data-browse]");
    if (browse) openList(browse.dataset.browse);
  });

  els.listItems.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-idx]");
    if (btn) pickFromList(els.list.dataset.kind, Number(btn.dataset.idx));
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

/** با تغییر زبان از بیرون صدا زده می‌شود */
export function updateLiteratureLang(lang, faDigits) {
  state.lang = lang;
  state.faDigits = faDigits;
  if (els) {
    els.title.textContent = L("litSectionTitle");
    els.storyTitle.textContent = L("litShahnameh");
    els.hafezTitle.textContent = L("litHafez");
    renderAll();
  }
}

function L(key) {
  return state.t(state.lang, key);
}
