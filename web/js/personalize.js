// ═══ کلندی — شخصی‌سازی v0.7 ═══
// پنلِ کاملِ سفارشی‌سازی: زبان/ارقام، تم، رنگِ لهجه، اندازهٔ متن،
// گردیِ گوشه‌ها، پس‌زمینه، تقویمِ اصلی، تنظیمِ قمری، قراردادِ اوقات، شهر.
// همه‌چیز زنده اعمال و در localStorage ذخیره می‌شود.

import { L, getLang, setDigitsMode, D } from "./i18n.js";

const PKEY = "calendi.prefs";

const ACCENTS = [
  { k: "saffron",   fa: "زعفران و فیروزه", vars: { "--primary": "#e2b04a", "--accent": "#4fb8a8", "--primary-ink": "#241a04" } },
  { k: "turquoise", fa: "فیروزهٔ کاشی",     vars: { "--primary": "#2fb8a8", "--accent": "#e2b04a", "--primary-ink": "#04231e" } },
  { k: "rose",      fa: "گل‌بهی",           vars: { "--primary": "#e07a94", "--accent": "#7d8fd1", "--primary-ink": "#2b0a16" } },
  { k: "emerald",   fa: "زمرد",             vars: { "--primary": "#4fb87a", "--accent": "#d9a13c", "--primary-ink": "#06281a" } },
  { k: "amethyst",  fa: "بنفشِ سلطنتی",     vars: { "--primary": "#a583e0", "--accent": "#4fb8a8", "--primary-ink": "#1d0d38" } },
  { k: "brick",     fa: "آجری",             vars: { "--primary": "#cf7050", "--accent": "#5fa8a0", "--primary-ink": "#2a0d05" } },
];

const RADII = { soft: "10px", round: "18px", sharp: "4px" };
const FONT_MIN = 0.85, FONT_MAX = 1.2;

let prefs = null;
let hooks = null;   // { setLanguage, setTheme, setCal, setOffset, setConvention, setCity, refresh, cities }
let toastEl = null;

function defaults() {
  return { accent: "saffron", fontScale: 1, radius: "round", bg: "plain", digits: "auto" };
}

function load() {
  try { prefs = { ...defaults(), ...(JSON.parse(localStorage.getItem(PKEY) || "{}") || {}) }; }
  catch { prefs = defaults(); }
}
function persist() {
  try { localStorage.setItem(PKEY, JSON.stringify(prefs)); } catch {}
}

export function getPrefs() {
  return prefs || defaults();
}

/** اعمالِ ظاهری (رنگ، فونت، شعاع، پس‌زمینه) — در بوت هم صدا زده می‌شود */
export function applyVisualPrefs() {
  if (!prefs) load();
  const root = document.documentElement;
  for (const a of ACCENTS) {
    if (a.k === prefs.accent) for (const [k, v] of Object.entries(a.vars)) root.style.setProperty(k, v);
  }
  root.style.setProperty("--radius", RADII[prefs.radius] || RADII.round);
  root.style.fontSize = `${(16 * (prefs.fontScale || 1)).toFixed(2)}px`;
  root.dataset.bg = prefs.bg || "plain";
}

function toast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg; el.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => (el.hidden = true), 1800);
}

const seg = (name, options, cur) =>
  `<div class="pr-seg" data-seg="${name}" role="group" aria-label="${name}">` +
  options.map(([v, label]) =>
    `<button class="pr-seg-btn${v === cur ? " on" : ""}" data-v="${v}">${label}</button>`).join("") +
  `</div>`;

const swatch = (a, cur) => `<button class="pr-swatch${a.k === cur ? " on" : ""}" data-accent="${a.k}" title="${a.fa}">
  <span class="sw-primary" style="background:${a.vars["--primary"]}"></span>
  <span class="sw-accent" style="background:${a.vars["--accent"]}"></span>
</button>`;

function render() {
  const lang = getLang();
  const p = prefs;
  const cities = hooks.cities || [];
  document.getElementById("prTitle").textContent = L("prTitle");
  document.getElementById("prSub").textContent = L("prSub");
  document.getElementById("prPanel").innerHTML = `
    <div class="pr-card">
      <h3>🌐 ${L("prLang")}</h3>
      <div class="pr-row"><label>${L("prLangLang")}</label>
        ${seg("lang", [["fa", "فارسی"], ["en", "English"]], lang)}</div>
      <div class="pr-row"><label>${L("prDigits")}</label>
        ${seg("digits", [["auto", L("prDigitsAuto")], ["fa", L("prDigitsFa")], ["en", L("prDigitsEn")]], p.digits, null)}</div>
    </div>

    <div class="pr-card">
      <h3>🎨 ${L("prAppearance")}</h3>
      <div class="pr-row"><label>${L("prTheme")}</label>
        <div class="pr-seg" data-seg="theme">
          <button class="pr-seg-btn${hooks.getTheme() === "auto" ? " on" : ""}" data-v="auto">${L("themeAuto")}</button>
          <button class="pr-seg-btn${hooks.getTheme() === "dark" ? " on" : ""}" data-v="dark">${L("themeDark")}</button>
          <button class="pr-seg-btn${hooks.getTheme() === "light" ? " on" : ""}" data-v="light">${L("themeLight")}</button>
        </div></div>
      <div class="pr-row"><label>${L("prAccent")}</label>
        <div class="pr-swatches">${ACCENTS.map((a) => swatch(a, p.accent)).join("")}</div></div>
      <div class="pr-row"><label>${L("prFontSize")}</label>
        <div class="pr-slider">
          <input type="range" id="prFont" min="${FONT_MIN}" max="${FONT_MAX}" step="0.05" value="${p.fontScale}" />
          <b id="prFontVal">${D(Math.round(p.fontScale * 100))}٪</b>
        </div></div>
      <div class="pr-row"><label>${L("prRadius")}</label>
        ${seg("radius", [["soft", L("prRadiusSoft")], ["round", L("prRadiusRound")], ["sharp", L("prRadiusSharp")]], p.radius, null)}</div>
      <div class="pr-row"><label>${L("prBg")}</label>
        ${seg("bg", [["plain", L("prBgPlain")], ["dots", L("prBgDots")], ["stripes", L("prBgStripes")]], p.bg, null)}</div>
      <div class="pr-preview">
        <button class="primary-btn">${L("prPreviewBtn")}</button>
        <span>${L("prPreviewText")}</span>
      </div>
    </div>

    <div class="pr-card">
      <h3>🗓 ${L("prCalendar")}</h3>
      <div class="pr-row"><label>${L("prPrimaryCal")}</label>
        <div class="pr-seg" data-seg="cal">
          <button class="pr-seg-btn${hooks.getCal() === "jalali" ? " on" : ""}" data-v="jalali">${L("jalaliDate")}</button>
          <button class="pr-seg-btn${hooks.getCal() === "greg" ? " on" : ""}" data-v="greg">${L("gregDate")}</button>
          <button class="pr-seg-btn${hooks.getCal() === "hijri" ? " on" : ""}" data-v="hijri">${L("hijriDate")}</button>
        </div></div>
      <div class="pr-row"><label>${L("prHijriOffset")}</label>
        <div class="pr-seg" data-seg="offset">
          ${[-2, -1, 0, 1, 2].map((o) =>
            `<button class="pr-seg-btn${hooks.getOffset() === o ? " on" : ""}" data-v="${o}">${o === 0 ? "±۰" : (o > 0 ? "+" : "−") + D(Math.abs(o))}</button>`).join("")}
        </div></div>
      <div class="pr-row"><label>${L("prConvention")}</label>
        <select id="prConv">
          ${[["tehran", "دانشگاه تهران / University of Tehran"], ["mwl", "لیگ جهانی اسلامی / MWL"], ["isna", "ISNA"], ["karachi", "کراچی / Karachi"], ["egypt", "مصر / Egypt"], ["makkah", "ام‌القرا / Umm al-Qura"]]
            .map(([v, n]) => `<option value="${v}"${hooks.getConvention() === v ? " selected" : ""}>${n}</option>`).join("")}
        </select></div>
      <div class="pr-row"><label>${L("prCity")}</label>
        <select id="prCity">
          ${cities.map((c) => `<option value="${c.id}"${hooks.getCity() === c.id ? " selected" : ""}>${lang === "fa" ? c.fa : c.en}</option>`).join("")}
        </select></div>
    </div>

    <div class="pr-actions">
      <button id="prReset" class="ghost-btn danger">↺ ${L("prReset")}</button>
    </div>`;

  bindPanel();
}

function bindPanel() {
  const panel = document.getElementById("prPanel");

  // زبان
  panel.querySelectorAll('[data-seg="lang"] .pr-seg-btn').forEach((b) => {
    b.onclick = () => { hooks.setLanguage(b.dataset.v); render(); };
  });

  // ارقام
  panel.querySelectorAll('[data-seg="digits"] .pr-seg-btn').forEach((b) => {
    b.onclick = () => {
      prefs.digits = b.dataset.v;
      persist(); setDigitsMode(prefs.digits);
      hooks.refresh(); render();
      toast(L("prSaved"));
    };
  });

  // تم
  panel.querySelectorAll('[data-seg="theme"] .pr-seg-btn').forEach((b) => {
    b.onclick = () => { hooks.setTheme(b.dataset.v); render(); };
  });

  // لهجه
  panel.querySelectorAll(".pr-swatch").forEach((b) => {
    b.onclick = () => {
      prefs.accent = b.dataset.accent;
      persist(); applyVisualPrefs(); render();
      toast(L("prSaved"));
    };
  });

  // اندازهٔ متن
  const font = panel.querySelector("#prFont");
  if (font) {
    font.oninput = () => {
      prefs.fontScale = +font.value;
      persist(); applyVisualPrefs();
      panel.querySelector("#prFontVal").textContent = D(Math.round(prefs.fontScale * 100)) + "٪";
    };
    font.onchange = () => toast(L("prSaved"));
  }

  // شعاع و پس‌زمینه
  panel.querySelectorAll('[data-seg="radius"] .pr-seg-btn').forEach((b) => {
    b.onclick = () => { prefs.radius = b.dataset.v; persist(); applyVisualPrefs(); render(); toast(L("prSaved")); };
  });
  panel.querySelectorAll('[data-seg="bg"] .pr-seg-btn').forEach((b) => {
    b.onclick = () => { prefs.bg = b.dataset.v; persist(); applyVisualPrefs(); render(); toast(L("prSaved")); };
  });

  // تقویم
  panel.querySelectorAll('[data-seg="cal"] .pr-seg-btn').forEach((b) => {
    b.onclick = () => { hooks.setCal(b.dataset.v); render(); };
  });
  panel.querySelectorAll('[data-seg="offset"] .pr-seg-btn').forEach((b) => {
    b.onclick = () => { hooks.setOffset(+b.dataset.v); render(); };
  });
  const conv = panel.querySelector("#prConv");
  if (conv) conv.onchange = () => { hooks.setConvention(conv.value); };
  const city = panel.querySelector("#prCity");
  if (city) city.onchange = () => { hooks.setCity(city.value); };

  // بازنشانی
  const rst = panel.querySelector("#prReset");
  if (rst) rst.onclick = () => {
    prefs = defaults();
    persist(); setDigitsMode("auto"); applyVisualPrefs();
    hooks.reset();
    render();
    toast(L("prResetDone"));
  };
}

export function initPersonalize(h) {
  hooks = h;
  load();
  applyVisualPrefs();
  setDigitsMode(prefs.digits);
  document.addEventListener("calendi:lang", render);
  render();
  // اگر حالتِ ارقامِ ذخیره‌شده «خودکار» نیست، رندرِ اولیه را با آن تازه کن
  if (prefs.digits !== "auto" && typeof hooks.refresh === "function") hooks.refresh();
}

export function updatePersonalizeLang() { render(); }
