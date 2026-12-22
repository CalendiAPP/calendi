// ═══ کلندی — یادداشت‌ها v0.8 (ویرایشگرِ حرفه‌ای) ═══
// اپِ کاملِ یادداشت‌برداری: عنوان/متن، برچسبِ رنگی، سنجاق، برچسب‌های موضوعی،
// تاریخِ شمسیِ مرتبط (با اعتبارسنجی و پیش‌نمایشِ روزِ هفته/مناسبت)،
// تاریخِ ایجاد/ویرایش، شمارشِ واژه و نویسه، جست‌وجو، خروجی/بازیابیِ JSON.
// ذخیره‌سازی: localStorage.

import { L, getLang, D, enDigits } from "./i18n.js";

const HKEY = "calendi.notesV2";
const COLORS = [
  { k: "gold", fa: "زعفرانی" },
  { k: "teal", fa: "فیروزه‌ای" },
  { k: "rose", fa: "گل‌بهی" },
  { k: "green", fa: "سبز" },
  { k: "blue", fa: "آبی" },
  { k: "gray", fa: "خاکستری" },
];

let notes = [];      // {id,title,body,color,pinned,tags,jdn,createdMs,updatedMs,createdJdn}
let editingId = null;
let query = "";
let apiFn = null;
let todayJdn = null;

function load() {
  try { notes = JSON.parse(localStorage.getItem(HKEY) || "[]"); } catch { notes = []; }
  // مهاجرت از یادداشت‌های تقویمِ قدیمی (کلیدِ calendi.notes)
  try {
    const old = JSON.parse(localStorage.getItem("calendi.notes") || "{}");
    let migrated = false;
    for (const [jdn, arr] of Object.entries(old)) {
      for (const n of arr || []) {
        notes.push({
          id: "m" + jdn + "-" + Math.random().toString(36).slice(2, 7),
          title: "", body: n.text, color: "gold", pinned: false, tags: [],
          jdn: +jdn, createdMs: Date.now(), updatedMs: Date.now(), createdJdn: +jdn,
        });
        migrated = true;
      }
    }
    if (migrated) localStorage.setItem(HKEY, JSON.stringify(notes));
  } catch {}
}

function persist() {
  try { localStorage.setItem(HKEY, JSON.stringify(notes)); } catch {}
}

/* ─── تاریخِ شمسی ─── */

const MONTHS_FA = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];
const WD_FA = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];
const WD_EN = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

function cellOfJalali(y, m, d) {
  try {
    return apiFn({ t: "convert", cal: "jalali", y, m, d });
  } catch { return null; }
}

function jdnOfMs(ms) {
  const dt = new Date(ms);
  try {
    const res = apiFn({ t: "convert", cal: "greg", y: dt.getFullYear(), m: dt.getMonth() + 1, d: dt.getDate() });
    if (res && !res.error) return { jdn: res.jdn, y: res.jalali.y, m: res.jalali.m, d: res.jalali.d };
  } catch {}
  return null;
}

function dateStr(ms) {
  const j = jdnOfMs(ms);
  if (!j) return "";
  if (getLang() === "fa") return `${D(j.d)} ${MONTHS_FA[j.m - 1]} ${D(j.y)}`;
  return `${D(j.y)}/${D(String(j.m).padStart(2, "0"))}/${D(String(j.d).padStart(2, "0"))}`;
}

function jdnStr(jdn) {
  if (!jdn) return "";
  try {
    const res = apiFn({ t: "day", jdn });
    if (res && !res.error) {
      const fa = getLang() === "fa";
      const wd = fa ? WD_FA[res.weekday] : WD_EN[res.weekday];
      const ds = fa
        ? `${D(res.jalali.d)} ${MONTHS_FA[res.jalali.m - 1]} ${D(res.jalali.y)}`
        : `${D(res.jalali.y)}/${D(String(res.jalali.m).padStart(2, "0"))}/${D(String(res.jalali.d).padStart(2, "0"))}`;
      return `${wd} · ${ds}`;
    }
  } catch {}
  return "";
}

function esc(s) {
  return String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

/* ─── راه‌اندازی ─── */

export function initNotes({ api, todayJdn: tj }) {
  apiFn = api;
  todayJdn = tj || null;
  load();

  document.getElementById("notesNew").addEventListener("click", () => openEditor(null));
  document.getElementById("notesSearch").addEventListener("input", (e) => {
    query = e.target.value.trim();
    render();
  });

  // ویرایشگر
  document.getElementById("noteCancel").addEventListener("click", () => document.getElementById("noteDlg").close());
  document.getElementById("noteSave").addEventListener("click", saveEditor);
  document.getElementById("noteBodyInput").addEventListener("input", updateCount);
  document.getElementById("noteTitleInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); document.getElementById("noteBodyInput").focus(); }
  });

  // تاریخِ مرتبط — ارقامِ زندهٔ زبانِ جاری + بازخوردِ فوری
  const dateInput = document.getElementById("noteDateInput");
  dateInput.addEventListener("input", () => {
    const raw = enDigits(dateInput.value).replace(/[^\d/]/g, "").slice(0, 10);
    dateInput.value = raw ? D(raw) : "";
    dateFeedback();
  });
  document.getElementById("noteDateToday").addEventListener("click", () => {
    const t = todayInfo();
    if (t) {
      dateInput.value = D(`${t.y}/${t.m}/${t.d}`);
      dateFeedback();
    }
  });
  document.getElementById("noteDateClear").addEventListener("click", () => {
    dateInput.value = "";
    dateFeedback();
  });

  // حذف/سنجاق/ویرایش روی گرید
  document.getElementById("notesGrid").addEventListener("click", (e) => {
    const del = e.target.closest("[data-del]");
    if (del) {
      if (confirm(L("notesDeleteConfirm"))) {
        notes = notes.filter((n) => n.id !== del.dataset.del);
        persist(); render();
        try { document.dispatchEvent(new CustomEvent("calendi:notes")); } catch {}
      }
      return;
    }
    const pin = e.target.closest("[data-pin]");
    if (pin) {
      const n = notes.find((x) => x.id === pin.dataset.pin);
      if (n) { n.pinned = !n.pinned; n.updatedMs = Date.now(); persist(); render();
        try { document.dispatchEvent(new CustomEvent("calendi:notes")); } catch {} }
      return;
    }
    const card = e.target.closest("[data-note]");
    if (card) openEditor(notes.find((n) => n.id === card.dataset.note));
  });

  // خروجی / بازیابی
  document.getElementById("notesExport").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify({ app: "calendi", version: 2, exportedAt: Date.now(), notes }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `calendi-notes-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  });
  document.getElementById("notesImportBtn").addEventListener("click", () => document.getElementById("notesImport").click());
  document.getElementById("notesImport").addEventListener("change", async (e) => {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    try {
      const obj = JSON.parse(await f.text());
      const incoming = Array.isArray(obj) ? obj : obj.notes;
      if (!Array.isArray(incoming)) throw 0;
      let added = 0;
      const ids = new Set(notes.map((n) => n.id));
      for (const n of incoming) {
        if (!n || !("body" in n)) continue;
        const id = ids.has(n.id) ? n.id + "-" + Math.random().toString(36).slice(2, 6) : (n.id || "n" + Date.now() + Math.random());
        notes.push({
          id, title: String(n.title || "").slice(0, 90), body: String(n.body || "").slice(0, 10000),
          color: COLORS.some((c) => c.k === n.color) ? n.color : "gold", pinned: !!n.pinned,
          tags: Array.isArray(n.tags) ? n.tags.map((t) => String(t).slice(0, 24)).slice(0, 8) : [],
          jdn: +n.jdn || null,
          createdMs: +n.createdMs || Date.now(), updatedMs: +n.updatedMs || Date.now(), createdJdn: +n.createdJdn || null,
        });
        ids.add(id); added++;
      }
      persist(); render();
      toast(L("notesImportDone", { v: D(added) }));
    } catch { toast(L("notesImportBad")); }
  });

  document.addEventListener("calendi:lang", render);
  render();
}

function todayInfo() {
  // تاریخِ شمسیِ امروز از هستهٔ WASM
  try {
    const now = new Date();
    const res = apiFn({ t: "convert", cal: "greg", y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() });
    if (res && !res.error) return { y: res.jalali.y, m: res.jalali.m, d: res.jalali.d };
  } catch {}
  return null;
}

function toast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg; el.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => (el.hidden = true), 2200);
}

/* ─── ویرایشگر ─── */

function parseLinkedDate() {
  const v = enDigits(document.getElementById("noteDateInput").value).trim();
  if (!v) return null;
  const parts = v.split("/").map((x) => parseInt(x, 10));
  if (parts.length !== 3 || parts.some((x) => !Number.isFinite(x))) return { bad: true };
  const res = cellOfJalali(parts[0], parts[1], parts[2]);
  if (!res || res.error) return { bad: true };
  return { jdn: res.jdn };
}

function dateFeedback() {
  const info = document.getElementById("noteDateInfo");
  const parsed = parseLinkedDate();
  if (!parsed) { info.textContent = ""; info.className = "note-date-info"; return; }
  if (parsed.bad) { info.textContent = L("notesDateBad"); info.className = "note-date-info bad"; return; }
  info.textContent = jdnStr(parsed.jdn);
  info.className = "note-date-info ok";
}

function openEditor(note) {
  editingId = note ? note.id : null;
  document.getElementById("noteDlgTitle").textContent = note ? L("notesEdit") : L("notesNew");
  document.getElementById("noteDlgDates").innerHTML = note
    ? `${L("notesCreated")} ${dateStr(note.createdMs)}${note.updatedMs !== note.createdMs ? " · " + L("notesModified2") + " " + dateStr(note.updatedMs) : ""}`
    : "";
  document.getElementById("noteTitleInput").value = note ? note.title : "";
  document.getElementById("noteBodyInput").value = note ? note.body : "";
  document.getElementById("notePinInput").checked = note ? !!note.pinned : false;
  document.getElementById("noteTagsInput").value = note && note.tags ? note.tags.join("، ") : "";
  const cur = note ? note.color : "gold";
  document.getElementById("noteColors").innerHTML = COLORS.map((c) =>
    `<button type="button" class="note-color c-${c.k}${c.k === cur ? " on" : ""}" data-c="${c.k}" title="${c.fa}"></button>`).join("");
  document.getElementById("noteColors").onclick = (e) => {
    const b = e.target.closest("[data-c]");
    if (!b) return;
    document.querySelectorAll("#noteColors .note-color").forEach((x) => x.classList.toggle("on", x === b));
  };
  // تاریخِ مرتبط
  const dateInput = document.getElementById("noteDateInput");
  if (note && note.jdn) {
    try {
      const res = apiFn({ t: "day", jdn: note.jdn });
      if (res && !res.error) dateInput.value = D(`${res.jalali.y}/${res.jalali.m}/${res.jalali.d}`);
      else dateInput.value = "";
    } catch { dateInput.value = ""; }
  } else dateInput.value = "";
  dateFeedback();
  updateCount();
  document.getElementById("noteDlg").showModal();
  setTimeout(() => document.getElementById(note ? "noteBodyInput" : "noteTitleInput").focus(), 60);
}

function editorColor() {
  const on = document.querySelector("#noteColors .note-color.on");
  return on ? on.dataset.c : "gold";
}

function parseTags() {
  const raw = document.getElementById("noteTagsInput").value;
  return raw.split(/[،,]/).map((t) => t.trim()).filter(Boolean).slice(0, 8);
}

function saveEditor() {
  const title = document.getElementById("noteTitleInput").value.trim();
  const body = document.getElementById("noteBodyInput").value.trim();
  if (!title && !body) return;
  const color = editorColor();
  const pinned = document.getElementById("notePinInput").checked;
  const tags = parseTags();
  const parsed = parseLinkedDate();
  const jdn = parsed && !parsed.bad && parsed.jdn ? parsed.jdn : null;
  const now = Date.now();
  if (editingId) {
    const n = notes.find((x) => x.id === editingId);
    if (n) { n.title = title; n.body = body; n.color = color; n.pinned = pinned; n.tags = tags; n.jdn = jdn; n.updatedMs = now; }
  } else {
    notes.unshift({
      id: "n" + now + "-" + Math.random().toString(36).slice(2, 7),
      title, body, color, pinned, tags, jdn,
      createdMs: now, updatedMs: now,
      createdJdn: jdn || (jdnOfMs(now) ? jdnOfMs(now).jdn : null),
    });
  }
  persist();
  document.getElementById("noteDlg").close();
  render();
  // تقویم را هم از نو رندر کن تا نقطه‌های روزهای دارای یادداشت به‌روز شوند
  try { document.dispatchEvent(new CustomEvent("calendi:notes")); } catch {}
}

function updateCount() {
  const body = document.getElementById("noteBodyInput").value;
  const chars = body.length;
  const words = body.trim() ? body.trim().split(/\s+/).length : 0;
  document.getElementById("noteCount").textContent = `${L("notesChars", { v: D(chars) })} · ${L("notesWords", { v: D(words) })}`;
}

/* ─── گرید ─── */

function render() {
  // متن‌های ثابت
  document.getElementById("notesTitle2").textContent = L("notesTitle");
  document.getElementById("notesNew").textContent = "＋ " + L("notesNew");
  document.getElementById("notesSearch").placeholder = L("notesSearch");
  document.getElementById("notesExport").title = L("notesExport");
  document.getElementById("notesImportBtn").title = L("notesImport");
  document.getElementById("noteDlgTitle").textContent = editingId ? L("notesEdit") : L("notesNew");
  document.getElementById("noteTitleInput").placeholder = L("notesTitleField") + "…";
  document.getElementById("noteBodyInput").placeholder = L("notesBodyField");
  document.getElementById("noteTagsInput").placeholder = L("notesTagsHint");
  document.getElementById("noteDateInput").placeholder = L("notesDatePlaceholder");
  document.getElementById("noteDateToday").textContent = L("wxToday");
  document.getElementById("noteDateToday").title = L("notesDateToday");
  document.getElementById("noteDateClear").title = L("notesDateClear");
  document.getElementById("noteCancel").textContent = L("notesCancel");
  document.getElementById("noteSave").textContent = L("notesSave");
  document.getElementById("notePinLabel").textContent = "📌 " + L("notesPin");

  const grid = document.getElementById("notesGrid");
  let list = notes;
  if (query) {
    const q = query.toLowerCase();
    list = list.filter((n) => (n.title + " " + n.body + " " + (n.tags || []).join(" ")).toLowerCase().includes(q));
  }
  list = [...list].sort((a, b) => (b.pinned - a.pinned) || (b.updatedMs - a.updatedMs));

  if (!list.length) {
    grid.innerHTML = `<div class="notes-empty">${query ? L("notesNoPins") : L("notesEmpty")}</div>`;
    return;
  }
  grid.innerHTML = list.map((n) => `
    <article class="note-card c-${n.color}${n.pinned ? " pinned" : ""}" data-note="${n.id}">
      ${n.pinned ? '<span class="note-pin-flag" data-pin="' + n.id + '" title="' + L("notesUnpin") + '">📌</span>' : ""}
      <button class="note-act pin" data-pin="${n.id}" title="${n.pinned ? L("notesUnpin") : L("notesPin")}">📌</button>
      <button class="note-act del" data-del="${n.id}" title="${L("notesDelete")}">✕</button>
      ${n.title ? `<h4>${esc(n.title)}</h4>` : ""}
      ${n.body ? `<p>${esc(n.body).replace(/\n/g, "<br>")}</p>` : ""}
      ${(n.tags && n.tags.length) ? `<div class="note-tags">${n.tags.map((t) => `<span class="note-tag">#${esc(t)}</span>`).join("")}</div>` : ""}
      ${n.jdn ? `<div class="note-jdn">🗓 ${esc(jdnStr(n.jdn))}</div>` : ""}
      <footer>
        <span class="note-date">${n.updatedMs !== n.createdMs ? L("notesModified", { v: dateStr(n.updatedMs) }) : L("notesCreated") + " · " + dateStr(n.createdMs)}</span>
        <span class="note-color-dot"></span>
      </footer>
    </article>`).join("");
}

export function updateNotesLang() { render(); }
