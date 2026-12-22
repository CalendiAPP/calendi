// ═══ کلندی — آب‌و‌هوای زندهٔ ایران v0.7 ═══
// داده‌ها از Open-Meteo (بدون کلید، رایگان): وضعیتِ کنونی + ۲۴ ساعت + ۷ روز.
// به‌روزرسانیِ خودکار هر ۱۰ دقیقه؛ حافظهٔ نهان برای حالتِ آفلاین.

import { L, getLang, D, N } from "./i18n.js";

const REFRESH_MS = 10 * 60 * 1000;
const OM = "https://api.open-meteo.com/v1/forecast";

/* ─── شرحِ کدهای WMO + آیکن‌های SVG ─── */

const WMO = {
  0:  { fa: "آفتابی",              en: "Clear sky",            ic: "sun" },
  1:  { fa: "عمدتاً آفتابی",        en: "Mainly clear",         ic: "mostsun" },
  2:  { fa: "نیمه‌ابری",            en: "Partly cloudy",        ic: "pcloud" },
  3:  { fa: "ابری",                 en: "Overcast",             ic: "cloud" },
  45: { fa: "مه",                   en: "Fog",                  ic: "fog" },
  48: { fa: "مهِ یخ‌زده",           en: "Rime fog",             ic: "fog" },
  51: { fa: "نم‌نمِ سبک",           en: "Light drizzle",        ic: "drizzle" },
  53: { fa: "نم‌نم",                en: "Drizzle",              ic: "drizzle" },
  55: { fa: "نم‌نمِ سنگین",         en: "Heavy drizzle",        ic: "drizzle" },
  56: { fa: "نم‌نمِ یخی",           en: "Freezing drizzle",     ic: "sleet" },
  57: { fa: "نم‌نمِ یخیِ سنگین",    en: "Freezing drizzle",     ic: "sleet" },
  61: { fa: "بارانِ سبک",           en: "Light rain",           ic: "rain" },
  63: { fa: "باران",                en: "Rain",                 ic: "rain" },
  65: { fa: "بارانِ سنگین",         en: "Heavy rain",           ic: "rain" },
  66: { fa: "بارانِ یخی",           en: "Freezing rain",        ic: "sleet" },
  67: { fa: "بارانِ یخیِ سنگین",    en: "Freezing rain",        ic: "sleet" },
  71: { fa: "برفِ سبک",             en: "Light snow",           ic: "snow" },
  73: { fa: "برف",                  en: "Snow",                 ic: "snow" },
  75: { fa: "برفِ سنگین",           en: "Heavy snow",           ic: "snow" },
  77: { fa: "دانه‌های برف",         en: "Snow grains",          ic: "snow" },
  80: { fa: "رگبارِ سبک",           en: "Light showers",        ic: "rain" },
  81: { fa: "رگبار",                en: "Showers",              ic: "rain" },
  82: { fa: "رگبارِ سنگین",         en: "Violent showers",      ic: "rain" },
  85: { fa: "رگبارِ برف",           en: "Snow showers",         ic: "snow" },
  86: { fa: "رگبارِ برفِ سنگین",    en: "Heavy snow showers",   ic: "snow" },
  95: { fa: "رعدوبرق",             en: "Thunderstorm",         ic: "storm" },
  96: { fa: "رعدوبرق با تگرگ",      en: "Thunderstorm, hail",   ic: "storm" },
  99: { fa: "رعدوبرق با تگرگ",      en: "Thunderstorm, hail",   ic: "storm" },
};

const wmo = (code) => WMO[code] || WMO[3];

/* آیکنِ SVG — وابسته به روز/شب */
function wxIcon(code, isDay = true) {
  const kind = wmo(code).ic;
  const S = 'class="wx-svg" viewBox="0 0 64 64" aria-hidden="true"';
  const sun = `<circle cx="32" cy="32" r="11" class="w-sun"/><g class="w-sun" stroke-width="3.4" stroke-linecap="round"><line x1="32" y1="8" x2="32" y2="14"/><line x1="32" y1="50" x2="32" y2="56"/><line x1="8" y1="32" x2="14" y2="32"/><line x1="50" y1="32" x2="56" y2="32"/><line x1="15" y1="15" x2="19.5" y2="19.5"/><line x1="44.5" y1="44.5" x2="49" y2="49"/><line x1="15" y1="49" x2="19.5" y2="44.5"/><line x1="44.5" y1="19.5" x2="49" y2="15"/></g>`;
  const moon = `<path class="w-moon" d="M39 8a24 24 0 100 48 20 20 0 010-48z" transform="scale(.92) translate(3 3)"/>`;
  const cloudBig = `<path class="w-cloud" d="M46 46H20a9 9 0 01-1.7-17.9 12.5 12.5 0 0123.8-3.2A9.5 9.5 0 0146 46z"/>`;
  const cloudSun = `<circle cx="40" cy="24" r="8.5" class="w-sun"/><g class="w-sun" stroke-width="3" stroke-linecap="round"><line x1="40" y1="6" x2="40" y2="10.5"/><line x1="58" y1="24" x2="53.5" y2="24"/><line x1="27.5" y1="11.5" x2="30.5" y2="14.5"/><line x1="52.5" y1="11.5" x2="49.5" y2="14.5"/></g><path class="w-cloud" d="M42 50H18a8 8 0 01-1.5-15.9 11 11 0 0121-2.8A8.5 8.5 0 0142 50z"/>`;
  const cloudMoon = `<path class="w-moon" d="M42 8a15 15 0 100 30 12.5 12.5 0 010-30z" transform="scale(.95) translate(3 -1)"/><path class="w-cloud" d="M42 50H18a8 8 0 01-1.5-15.9 11 11 0 0121-2.8A8.5 8.5 0 0142 50z"/>`;
  const drops = `<g class="w-rain" stroke-width="3.4" stroke-linecap="round"><line x1="24" y1="50" x2="21" y2="59"/><line x1="32" y1="50" x2="29" y2="59"/><line x1="40" y1="50" x2="37" y2="59"/></g>`;
  const flakes = `<g class="w-snow" stroke-width="2.4" stroke-linecap="round"><g transform="translate(24 54)"><line x1="-4.5" y1="0" x2="4.5" y2="0"/><line x1="-2.2" y1="-3.8" x2="2.2" y2="3.8"/><line x1="-2.2" y1="3.8" x2="2.2" y2="-3.8"/></g><g transform="translate(40 54)"><line x1="-4.5" y1="0" x2="4.5" y2="0"/><line x1="-2.2" y1="-3.8" x2="2.2" y2="3.8"/><line x1="-2.2" y1="3.8" x2="2.2" y2="-3.8"/></g></g>`;
  const bolt = `<path class="w-bolt" d="M33 44l-9 12h8l-3 10 13-15h-9l4-7z"/>`;
  const fogLines = `<g class="w-fog" stroke-width="3.6" stroke-linecap="round"><line x1="16" y1="52" x2="48" y2="52"/><line x1="20" y1="58" x2="44" y2="58"/></g>`;
  let inner = "";
  switch (kind) {
    case "sun": inner = sun; break;
    case "mostsun": inner = isDay ? cloudSun : cloudMoon; break;
    case "pcloud": inner = isDay ? cloudSun : cloudMoon; break;
    case "cloud": inner = cloudBig; break;
    case "fog": inner = cloudBig + fogLines; break;
    case "drizzle": inner = cloudBig + `<g class="w-rain" stroke-width="2.4" stroke-linecap="round"><line x1="26" y1="50" x2="24.5" y2="55"/><line x1="34" y1="50" x2="32.5" y2="55"/><line x1="42" y1="50" x2="40.5" y2="55"/></g>`; break;
    case "rain": inner = cloudBig + drops; break;
    case "sleet": inner = cloudBig + `<g class="w-rain" stroke-width="3" stroke-linecap="round"><line x1="27" y1="51" x2="25" y2="58"/></g>` + `<g class="w-snow" stroke-width="2.2" stroke-linecap="round"><g transform="translate(39 54)"><line x1="-4" y1="0" x2="4" y2="0"/><line x1="-2" y1="-3.4" x2="2" y2="3.4"/><line x1="-2" y1="3.4" x2="2" y2="-3.4"/></g></g>`; break;
    case "snow": inner = cloudBig + flakes; break;
    case "storm": inner = cloudBig + bolt; break;
  }
  return `<svg ${S}>${inner}</svg>`;
}

/* ─── جهت باد ─── */
function dirName(deg) {
  const faDirs = ["ش", "ش‌خ", "خ", "ج‌خ", "ج", "ج‌غ", "غ", "ش‌غ"];
  const enDirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const keys = ["wxDirN", "wxDirNE", "wxDirE", "wxDirSE", "wxDirS", "wxDirSW", "wxDirW", "wxDirNW"];
  const i = Math.round((deg % 360) / 45) % 8;
  return { arrow: getLang() === "fa" ? faDirs[i] : enDirs[i], name: L(keys[i]) };
}

const pad2 = (x) => String(x).padStart(2, "0");
const hhmm = (iso) => {
  const m = /T(\d{2}):(\d{2})/.exec(iso || "");
  return m ? `${m[1]}:${m[2]}` : "—";
};

/* ═══════════ ماژول ═══════════ */

let CITIES = [];
let apiFn = null;
let cityId = null;
let gps = null;           // {lat,lng,name}
let data = null;          // پاسخِ خام
let fetchedAt = null;
let offline = false;
let timer = null;
let expanded = false;

function store(key, fallback) {
  try { const v = localStorage.getItem(`calendi.${key}`); return v === null ? fallback : JSON.parse(v); } catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(`calendi.${key}`, JSON.stringify(value)); } catch {}
}

export function initWeather({ cities, api }) {
  CITIES = cities;
  apiFn = api;
  cityId = store("wxCity", (cities[0] && cities[0].id) || "tehran");
  if (!cities.some((c) => c.id === cityId)) cityId = cities[0] && cities[0].id;
  expanded = store("wxExpanded", false);

  bindEvents();
  document.addEventListener("calendi:lang", updateWeatherLang);
  renderChrome();
  load();
  timer = setInterval(load, REFRESH_MS);
  return () => clearInterval(timer);
}

function currentLoc() {
  if (gps) return gps;
  const c = CITIES.find((x) => x.id === cityId) || CITIES[0];
  return { lat: c.lat, lng: c.lng, id: c.id, fa: c.fa, en: c.en };
}

async function load() {
  const loc = currentLoc();
  renderStatus();
  const params = new URLSearchParams({
    latitude: loc.lat, longitude: loc.lng, timezone: "auto", forecast_days: "7",
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m",
    hourly: "temperature_2m,weather_code,precipitation_probability,visibility",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_sum,wind_speed_10m_max,uv_index_max",
  });
  try {
    const res = await fetch(`${OM}?${params}`, { signal: AbortSignal.timeout ? AbortSignal.timeout(15000) : undefined });
    if (!res.ok) throw new Error("http " + res.status);
    data = await res.json();
    offline = false;
    fetchedAt = new Date();
    save(`wx.${loc.id}`, { ts: Date.now(), data });
  } catch {
    // آفلاین: آخرین دادهٔ ذخیره‌شده
    const cached = store(`wx.${loc.id}`, null);
    if (cached && cached.data) { data = cached.data; offline = true; }
    else data = null;
  }
  renderStatus();
  render();
}

function bindEvents() {
  const cities = document.getElementById("wxCities");
  cities.addEventListener("click", (e) => {
    const chip = e.target.closest("[data-wxc]");
    if (!chip || chip.classList.contains("on")) return;
    cityId = chip.dataset.wxc;
    gps = null;
    save("wxCity", cityId);
    data = null;
    renderChrome();
    load();
  });
  document.getElementById("wxRefresh").addEventListener("click", load);
  document.getElementById("wxGps").addEventListener("click", () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        gps = { lat: pos.coords.latitude, lng: pos.coords.longitude, fa: L("myLocation"), en: L("myLocation") };
        data = null;
        renderChrome();
        load();
      },
      () => { gps = null; renderChrome(); },
      { timeout: 10000 }
    );
  });
  const cur = document.getElementById("wxCurrent");
  cur.addEventListener("click", (e) => {
    if (!e.target.closest(".wx-more-btn")) return;
    expanded = !expanded;
    save("wxExpanded", expanded);
    render();
  });
}

/* سرصفحه‌ها/چیپ‌ها/دکمه‌ها — با زبانِ جاری */
function renderChrome() {
  document.getElementById("wxTitle").textContent = L("wxTitle");
  document.getElementById("wxGps").title = L("myLocation");
  document.getElementById("wxGpsLabel").textContent = L("myLocation");
  document.getElementById("wxRefresh").title = L("wxRefresh");
  const loc = currentLoc();
  const chips = CITIES.map((c) =>
    `<button class="wx-chip${!gps && c.id === cityId ? " on" : ""}" data-wxc="${c.id}">${getLang() === "fa" ? c.fa : c.en}</button>`
  ).join("");
  document.getElementById("wxCities").innerHTML =
    (gps ? `<button class="wx-chip gps on">📍 ${L("myLocation")}</button>` : "") + chips;
}

function renderStatus() {
  const el = document.getElementById("wxStatus");
  if (offline && data) {
    el.hidden = false;
    el.textContent = L("wxOffline");
  } else if (!data) {
    el.hidden = false;
    el.textContent = L("wxLoading");
  } else el.hidden = true;
}

function hourIndex() {
  // نزدیک‌ترین ساعتِ کنونی در آرایهٔ hourly
  if (!data || !data.hourly) return -1;
  const now = Date.now() + (data.utc_offset_seconds || 0) * 1000;
  const iso = new Date(now).toISOString().slice(0, 13);
  const i = data.hourly.time.findIndex((t) => t.slice(0, 13) === iso);
  return i >= 0 ? i : 0;
}

function cell(label, value, unit = "") {
  return `<div class="wx-cell"><span class="wx-cl">${label}</span><b class="wx-cv">${value}<i>${unit}</i></b></div>`;
}

function render() {
  const box = document.getElementById("wxCurrent");
  const loc = currentLoc();
  if (!data || !data.current) {
    box.innerHTML = `<div class="wx-empty">${offline ? L("wxNoData") : L("wxLoading")}</div>`;
    document.getElementById("wxHourly").innerHTML = "";
    document.getElementById("wxDaily").innerHTML = "";
    return;
  }
  const c = data.current;
  const lang = getLang();
  const cityName = loc.fa && loc.en ? (lang === "fa" ? loc.fa : loc.en) : (loc.name || L("myLocation"));
  const w = wmo(c.weather_code);
  const isDay = c.is_day !== 0;
  const dir = dirName(c.wind_direction_10m || 0);
  const updated = new Date().toLocaleTimeString(lang === "fa" ? "fa-IR" : "en-GB", { hour: "2-digit", minute: "2-digit" });

  // دیدِ افقی از ساعتِ کنونی
  const hi = hourIndex();
  const vis = hi >= 0 && data.hourly.visibility ? data.hourly.visibility[hi] : null;
  const uv = data.daily && data.daily.uv_index_max ? data.daily.uv_index_max[0] : null;

  let detail = "";
  const uvStr = uv !== null && uv !== undefined ? D(Math.round(uv * 10) / 10) : "—";
  detail = [
    cell(L("wxFeels"), D(Math.round(c.apparent_temperature)), "°"),
    cell(L("wxHumidity"), D(c.relative_humidity_2m), "%"),
    cell(L("wxWind"), `${D(Math.round(c.wind_speed_10m))} ${L("wxKmh")}`, ""),
    cell(L("wxWind") + " — " + L("wxWindFrom", { v: dir.name }), `${dir.arrow} ${D(Math.round(c.wind_direction_10m || 0))}°`),
  ].join("");
  const more = [
    cell(L("wxGust"), D(Math.round(c.wind_gusts_10m || 0)), L("wxKmh")),
    cell(L("wxPressure"), D(Math.round(c.pressure_msl || 0)), "hPa"),
    cell(L("wxCloud"), D(c.cloud_cover ?? 0), "%"),
    cell(L("wxPrecip"), D((c.precipitation ?? 0)), L("wxMm")),
    cell(L("wxVisibility"), vis !== null && vis !== undefined ? D(Math.round(vis / 1000)) : "—", "km"),
    cell(L("wxUv"), uvStr),
    cell(L("wxSunrise"), D(hhmm(data.daily && data.daily.sunrise && data.daily.sunrise[0]))),
    cell(L("wxSunset"), D(hhmm(data.daily && data.daily.sunset && data.daily.sunset[0]))),
  ].join("");

  box.innerHTML = `
    <div class="wx-hero">
      <div class="wx-hero-ic">${wxIcon(c.weather_code, isDay)}</div>
      <div class="wx-hero-main">
        <div class="wx-hero-city">${cityName} · ${isDay ? L("wxIsDay") : L("wxNight")}</div>
        <div class="wx-hero-temp">${D(Math.round(c.temperature_2m))}<i>°C</i></div>
        <div class="wx-hero-desc">${lang === "fa" ? w.fa : w.en}</div>
      </div>
      <div class="wx-hero-side">
        <div class="wx-upd">${L("wxUpdated", { v: updated })}</div>
        <div class="wx-upd-sub">${L("wxAutoRefresh")}</div>
        <button class="wx-more-btn ghost-btn">${expanded ? L("wxLess") : L("wxMore")}</button>
      </div>
    </div>
    <div class="wx-cells">${detail}</div>
    ${expanded ? `<div class="wx-cells more">${more}</div>` : ""}`;

  renderHourly(hi);
  renderDaily();
}

function renderHourly(hi) {
  const sec = document.getElementById("wxHourly");
  if (!data.hourly || hi < 0) { sec.innerHTML = ""; return; }
  const items = [];
  for (let k = 1; k <= 24 && hi + k < data.hourly.time.length; k++) {
    const i = hi + k;
    const t = data.hourly.time[i];
    const code = data.hourly.weather_code[i];
    const temp = data.hourly.temperature_2m[i];
    const pp = data.hourly.precipitation_probability ? (data.hourly.precipitation_probability[i] ?? 0) : 0;
    const hour = t.slice(11, 16);
    const isNight = +t.slice(11, 13) < 7 || +t.slice(11, 13) >= 19;
    items.push(`<div class="wx-h" title="${L("wxPrecip")}: ${D(pp)}%">
      <span class="wx-h-t">${D(hour)}</span>
      ${wxIcon(code, !isNight)}
      <b class="wx-h-temp">${D(Math.round(temp))}°</b>
      <span class="wx-h-pp">${pp >= 10 ? D(pp) + "%" : ""}</span>
    </div>`);
  }
  sec.innerHTML = `<h3 class="wx-sec-title">${L("wxHourly")}</h3><div class="wx-strip">${items.join("")}</div>`;
}

function renderDaily() {
  const sec = document.getElementById("wxDaily");
  const d = data.daily;
  if (!d) { sec.innerHTML = ""; return; }
  const lang = getLang();
  const wdFa = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];
  const wdEn = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

  const allMin = Math.min(...d.temperature_2m_min);
  const allMax = Math.max(...d.temperature_2m_max);
  const rows = [];
  for (let i = 0; i < d.time.length; i++) {
    const [Y, M, DD] = d.time[i].split("-").map(Number);
    let name = d.time[i];
    let weekday = null;
    try {
      const res = apiFn({ t: "convert", cal: "greg", y: Y, m: M, d: DD });
      if (res && !res.error) weekday = res.weekday;
    } catch {}
    if (i === 0) name = L("wxToday");
    else if (weekday !== null) name = lang === "fa" ? wdFa[weekday] : wdEn[weekday];
    const code = d.weather_code[i];
    const w = wmo(code);
    const min = d.temperature_2m_min[i], max = d.temperature_2m_max[i];
    const left = ((min - allMin) / (allMax - allMin || 1)) * 100;
    const width = ((max - min) / (allMax - allMin || 1)) * 100;
    const rain = d.precipitation_sum ? d.precipitation_sum[i] : 0;
    rows.push(`<div class="wx-d">
      <span class="wx-d-name">${name}</span>
      <span class="wx-d-ic" title="${lang === "fa" ? w.fa : w.en}">${wxIcon(code, true)}</span>
      <span class="wx-d-rain">${rain >= 0.1 ? `💧 ${D(Math.round(rain * 10) / 10)}` : ""}</span>
      <span class="wx-d-bar"><i style="inset-inline-start:${left}%;width:${Math.max(width, 7)}%"></i></span>
      <span class="wx-d-min">${D(Math.round(min))}°</span>
      <b class="wx-d-max">${D(Math.round(max))}°</b>
    </div>`);
  }
  sec.innerHTML = `<h3 class="wx-sec-title">${L("wxDaily")}</h3><div class="wx-daily">${rows.join("")}</div>`;
}

/** فراخوانی از بیرون وقتی زبان عوض می‌شود */
export function updateWeatherLang() {
  renderChrome();
  render();
}
