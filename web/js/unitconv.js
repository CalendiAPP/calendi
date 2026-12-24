// ═══ کلندی — تبدیل واحد v0.7.2 ═══
// مبدلِ کاملِ واحدها بر پایهٔ ساختارِ mconverter/bahesab: ۲۲ دسته،
// از طول و جرم تا دادهٔ دیجیتال و پیشوندهای SI.
// هر واحد یا «ضریب» (f) دارد نسبت به واحدِ پایهٔ دسته، یا توابعِ
// تبدیلِ خطی/معکوس (to/from) — مانند دما و مصرفِ سوخت.

import { L, getLang, D, enDigits } from "./i18n.js";

/* ─── دادهٔ دسته‌ها و واحدها ─── */

const CATS = [
  {
    k: "len", fa: "طول", en: "Length", icon: "📏",
    units: [
      { k: "m", fa: "متر", en: "Meter", f: 1 },
      { k: "km", fa: "کیلومتر", en: "Kilometer", f: 1000 },
      { k: "cm", fa: "سانتی‌متر", en: "Centimeter", f: 0.01 },
      { k: "mm", fa: "میلی‌متر", en: "Millimeter", f: 0.001 },
      { k: "um", fa: "میکرومتر", en: "Micrometer", f: 1e-6 },
      { k: "nm", fa: "نانومتر", en: "Nanometer", f: 1e-9 },
      { k: "A", fa: "آنگستروم", en: "Angstrom", f: 1e-10 },
      { k: "in", fa: "اینچ", en: "Inch", f: 0.0254 },
      { k: "ft", fa: "فوت", en: "Foot", f: 0.3048 },
      { k: "yd", fa: "یارد", en: "Yard", f: 0.9144 },
      { k: "mi", fa: "مایل", en: "Mile", f: 1609.344 },
      { k: "nmi", fa: "مایل دریایی", en: "Nautical mile", f: 1852 },
      { k: "farsakh", fa: "فرسنگ (۳ مایل)", en: "League (3 mi)", f: 4828.032 },
      { k: "ly", fa: "سال نوری", en: "Light-year", f: 9.4607304725808e15 },
      { k: "au", fa: "واحد نجومی", en: "Astronomical unit", f: 1.495978707e11 },
    ],
  },
  {
    k: "mass", fa: "جرم و وزن", en: "Mass & Weight", icon: "⚖️",
    units: [
      { k: "kg", fa: "کیلوگرم", en: "Kilogram", f: 1 },
      { k: "g", fa: "گرم", en: "Gram", f: 0.001 },
      { k: "mg", fa: "میلی‌گرم", en: "Milligram", f: 1e-6 },
      { k: "ug", fa: "میکروگرم", en: "Microgram", f: 1e-9 },
      { k: "t", fa: "تُن (متریک)", en: "Tonne (metric)", f: 1000 },
      { k: "lb", fa: "پوند", en: "Pound (lb)", f: 0.45359237 },
      { k: "oz", fa: "اونس", en: "Ounce", f: 0.028349523125 },
      { k: "ct", fa: "قیراط", en: "Carat", f: 0.0002 },
      { k: "mesghal", fa: "مثقال", en: "Mesghal", f: 0.0046083 },
      { k: "seer", fa: "سیر", en: "Seer", f: 0.075 },
      { k: "charak", fa: "چارک", en: "Charak", f: 0.75 },
      { k: "man", fa: "من", en: "Man", f: 3 },
      { k: "kharvar", fa: "خروار", en: "Kharvar", f: 300 },
      { k: "ust", fa: "سنگِ انگلیسی (stone)", en: "Stone", f: 6.35029318 },
    ],
  },
  {
    k: "temp", fa: "دما", en: "Temperature", icon: "🌡️",
    units: [
      { k: "c", fa: "سلسیوس (سانتی‌گراد)", en: "Celsius", to: (x) => x, from: (x) => x },
      { k: "f", fa: "فارنهایت", en: "Fahrenheit", to: (x) => (x - 32) * 5 / 9, from: (x) => x * 9 / 5 + 32 },
      { k: "k", fa: "کلوین", en: "Kelvin", to: (x) => x - 273.15, from: (x) => x + 273.15 },
      { k: "r", fa: "رانکین", en: "Rankine", to: (x) => (x - 491.67) * 5 / 9, from: (x) => (x + 273.15) * 9 / 5 },
      { k: "reaumur", fa: "رومر", en: "Réaumur", to: (x) => x * 1.25, from: (x) => x * 0.8 },
    ],
  },
  {
    k: "area", fa: "مساحت", en: "Area", icon: "🗺️",
    units: [
      { k: "m2", fa: "متر مربع", en: "Square meter", f: 1 },
      { k: "km2", fa: "کیلومتر مربع", en: "Square kilometer", f: 1e6 },
      { k: "cm2", fa: "سانتی‌متر مربع", en: "Square centimeter", f: 0.0001 },
      { k: "ha", fa: "هکتار", en: "Hectare", f: 10000 },
      { k: "are", fa: "آر", en: "Are", f: 100 },
      { k: "jerib", fa: "جریب", en: "Jerib", f: 1000 },
      { k: "in2", fa: "اینچ مربع", en: "Square inch", f: 0.00064516 },
      { k: "ft2", fa: "فوت مربع", en: "Square foot", f: 0.09290304 },
      { k: "yd2", fa: "یارد مربع", en: "Square yard", f: 0.83612736 },
      { k: "mi2", fa: "مایل مربع", en: "Square mile", f: 2589988.110336 },
      { k: "acre", fa: "ایکر", en: "Acre", f: 4046.8564224 },
    ],
  },
  {
    k: "vol", fa: "حجم", en: "Volume", icon: "🧴",
    units: [
      { k: "l", fa: "لیتر", en: "Liter", f: 1 },
      { k: "ml", fa: "میلی‌لیتر (سی‌سی)", en: "Milliliter (cc)", f: 0.001 },
      { k: "m3", fa: "متر مکعب", en: "Cubic meter", f: 1000 },
      { k: "cm3", fa: "سانتی‌متر مکعب", en: "Cubic centimeter", f: 0.001 },
      { k: "in3", fa: "اینچ مکعب", en: "Cubic inch", f: 0.016387064 },
      { k: "ft3", fa: "فوت مکعب", en: "Cubic foot", f: 28.316846592 },
      { k: "galus", fa: "گالن آمریکایی", en: "US gallon", f: 3.785411784 },
      { k: "galuk", fa: "گالن انگلیسی", en: "Imperial gallon", f: 4.54609 },
      { k: "qt", fa: "کوارت آمریکایی", en: "US quart", f: 0.946352946 },
      { k: "pt", fa: "پینت آمریکایی", en: "US pint", f: 0.473176473 },
      { k: "cup", fa: "فنجان (۲۴۰ میلی‌لیتر)", en: "Cup (240 ml)", f: 0.24 },
      { k: "bbl", fa: "بشکهٔ نفت", en: "Oil barrel", f: 158.987294928 },
    ],
  },
  {
    k: "speed", fa: "سرعت", en: "Speed", icon: "💨",
    units: [
      { k: "ms", fa: "متر بر ثانیه", en: "Meter per second", f: 1 },
      { k: "kmh", fa: "کیلومتر بر ساعت", en: "Kilometer per hour", f: 1 / 3.6 },
      { k: "mph", fa: "مایل بر ساعت", en: "Mile per hour", f: 0.44704 },
      { k: "kn", fa: "گره", en: "Knot", f: 0.514444444444 },
      { k: "fts", fa: "فوت بر ثانیه", en: "Foot per second", f: 0.3048 },
      { k: "mach", fa: "ماخ (در سطحِ دریا)", en: "Mach (sea level)", f: 340.29 },
    ],
  },
  {
    k: "press", fa: "فشار", en: "Pressure", icon: "🎈",
    units: [
      { k: "pa", fa: "پاسکال", en: "Pascal", f: 1 },
      { k: "kpa", fa: "کیلوپاسکال", en: "Kilopascal", f: 1000 },
      { k: "mpa", fa: "مگاپاسکال", en: "Megapascal", f: 1e6 },
      { k: "bar", fa: "بار", en: "Bar", f: 1e5 },
      { k: "mbar", fa: "میلی‌بار", en: "Millibar", f: 100 },
      { k: "atm", fa: "اتمسفر", en: "Atmosphere", f: 101325 },
      { k: "mmhg", fa: "میلی‌متر جیوه", en: "mmHg (Torr)", f: 133.322368421 },
      { k: "psi", fa: "پوند بر اینچ مربع (psi)", en: "Pound per square inch", f: 6894.757293168 },
    ],
  },
  {
    k: "force", fa: "نیرو", en: "Force", icon: "💪",
    units: [
      { k: "n", fa: "نیوتن", en: "Newton", f: 1 },
      { k: "kn", fa: "کیلونیوتن", en: "Kilonewton", f: 1000 },
      { k: "kgf", fa: "کیلوگرم‌نیرو", en: "Kilogram-force", f: 9.80665 },
      { k: "gf", fa: "گرم‌نیرو", en: "Gram-force", f: 0.00980665 },
      { k: "lbf", fa: "پوند‌نیرو", en: "Pound-force", f: 4.4482216152605 },
      { k: "dyn", fa: "دین", en: "Dyne", f: 1e-5 },
    ],
  },
  {
    k: "energy", fa: "انرژی", en: "Energy", icon: "⚡",
    units: [
      { k: "j", fa: "ژول", en: "Joule", f: 1 },
      { k: "kj", fa: "کیلوژول", en: "Kilojoule", f: 1000 },
      { k: "cal", fa: "کالری", en: "Calorie", f: 4.184 },
      { k: "kcal", fa: "کیلوکالری", en: "Kilocalorie", f: 4184 },
      { k: "wh", fa: "وات‌ساعت", en: "Watt-hour", f: 3600 },
      { k: "kwh", fa: "کیلووات‌ساعت", en: "Kilowatt-hour", f: 3.6e6 },
      { k: "ev", fa: "الکترون‌ولت", en: "Electronvolt", f: 1.602176634e-19 },
      { k: "erg", fa: "ارگ", en: "Erg", f: 1e-7 },
      { k: "btu", fa: "BTU", en: "British thermal unit", f: 1055.05585262 },
    ],
  },
  {
    k: "power", fa: "توان", en: "Power", icon: "🔌",
    units: [
      { k: "w", fa: "وات", en: "Watt", f: 1 },
      { k: "kw", fa: "کیلووات", en: "Kilowatt", f: 1000 },
      { k: "mw", fa: "مگاوات", en: "Megawatt", f: 1e6 },
      { k: "hp", fa: "اسب بخار (متریک)", en: "Horsepower (metric)", f: 735.49875 },
      { k: "hpmech", fa: "اسب بخار (مکانیکی)", en: "Horsepower (mechanical)", f: 745.699871582 },
      { k: "btuh", fa: "BTU بر ساعت", en: "BTU per hour", f: 0.29307107 },
    ],
  },
  {
    k: "torque", fa: "گشتاور", en: "Torque", icon: "🔩",
    units: [
      { k: "nm", fa: "نیوتن‌متر", en: "Newton-meter", f: 1 },
      { k: "kgfm", fa: "کیلوگرم‌نیرو-متر", en: "Kilogram-force meter", f: 9.80665 },
      { k: "lbfft", fa: "پوند‌نیرو-فوت", en: "Pound-force foot", f: 1.3558179483314 },
      { k: "dyncm", fa: "دین‌سانتی‌متر", en: "Dyne-centimeter", f: 1e-7 },
    ],
  },
  {
    k: "time", fa: "زمان", en: "Time", icon: "⏱️",
    units: [
      { k: "s", fa: "ثانیه", en: "Second", f: 1 },
      { k: "ms", fa: "میلی‌ثانیه", en: "Millisecond", f: 0.001 },
      { k: "us", fa: "میکروثانیه", en: "Microsecond", f: 1e-6 },
      { k: "min", fa: "دقیقه", en: "Minute", f: 60 },
      { k: "h", fa: "ساعت", en: "Hour", f: 3600 },
      { k: "d", fa: "روز", en: "Day", f: 86400 },
      { k: "wk", fa: "هفته", en: "Week", f: 604800 },
      { k: "mo", fa: "ماه (۳۰ روز)", en: "Month (30 d)", f: 2592000 },
      { k: "yr", fa: "سال (۳۶۵٫۲۵ روز)", en: "Year (365.25 d)", f: 31557600 },
      { k: "century", fa: "قرن", en: "Century", f: 3155760000 },
    ],
  },
  {
    k: "density", fa: "چگالی", en: "Density", icon: "🧊",
    units: [
      { k: "kgm3", fa: "کیلوگرم بر متر مکعب", en: "kg per cubic meter", f: 1 },
      { k: "gcm3", fa: "گرم بر سانتی‌متر مکعب", en: "g per cubic cm", f: 1000 },
      { k: "gl", fa: "گرم بر لیتر", en: "Gram per liter", f: 1 },
      { k: "lbft3", fa: "پوند بر فوت مکعب", en: "Pound per cubic foot", f: 16.018463374 },
    ],
  },
  {
    k: "freq", fa: "فرکانس", en: "Frequency", icon: "📡",
    units: [
      { k: "hz", fa: "هرتز", en: "Hertz", f: 1 },
      { k: "khz", fa: "کیلوهرتز", en: "Kilohertz", f: 1000 },
      { k: "mhz", fa: "مگاهرتز", en: "Megahertz", f: 1e6 },
      { k: "ghz", fa: "گیگاهرتز", en: "Gigahertz", f: 1e9 },
      { k: "rpm", fa: "دور بر دقیقه", en: "Revolution per minute", f: 1 / 60 },
      { k: "rads", fa: "رادیان بر ثانیه", en: "Radian per second", f: 1 / (2 * Math.PI) },
    ],
  },
  {
    k: "angle", fa: "زاویه", en: "Angle", icon: "📐",
    units: [
      { k: "deg", fa: "درجه", en: "Degree", f: 1 },
      { k: "rad", fa: "رادیان", en: "Radian", f: 57.29577951308232 },
      { k: "grad", fa: "گراد", en: "Gradian", f: 0.9 },
      { k: "turn", fa: "دور کامل", en: "Turn", f: 360 },
      { k: "arcmin", fa: "دقیقهٔ قوسی", en: "Arcminute", f: 1 / 60 },
      { k: "arcsec", fa: "ثانیهٔ قوسی", en: "Arcsecond", f: 1 / 3600 },
    ],
  },
  {
    k: "accel", fa: "شتاب", en: "Acceleration", icon: "🚀",
    units: [
      { k: "ms2", fa: "متر بر مجذور ثانیه", en: "Meter per second²", f: 1 },
      { k: "g", fa: "شتابِ جاذبه (g)", en: "Standard gravity", f: 9.80665 },
      { k: "fts2", fa: "فوت بر مجذور ثانیه", en: "Foot per second²", f: 0.3048 },
      { k: "gal", fa: "گال", en: "Gal", f: 0.01 },
    ],
  },
  {
    k: "mflow", fa: "شارش جرمی", en: "Mass flow", icon: "⚓",
    units: [
      { k: "kgs", fa: "کیلوگرم بر ثانیه", en: "kg per second", f: 1 },
      { k: "gs", fa: "گرم بر ثانیه", en: "Gram per second", f: 0.001 },
      { k: "th", fa: "تُن بر ساعت", en: "Tonne per hour", f: 0.277777777778 },
      { k: "lbs", fa: "پوند بر ثانیه", en: "Pound per second", f: 0.45359237 },
    ],
  },
  {
    k: "vflow", fa: "شارش حجمی", en: "Volumetric flow", icon: "🚰",
    units: [
      { k: "ls", fa: "لیتر بر ثانیه", en: "Liter per second", f: 1 },
      { k: "lm", fa: "لیتر بر دقیقه", en: "Liter per minute", f: 1 / 60 },
      { k: "m3h", fa: "متر مکعب بر ساعت", en: "Cubic meter per hour", f: 0.277777777778 },
      { k: "gpm", fa: "گالن آمریکایی بر دقیقه", en: "US gallon per minute", f: 0.0630901964 },
    ],
  },
  {
    k: "fuel", fa: "مصرف سوخت", en: "Fuel consumption", icon: "⛽",
    units: [
      { k: "kmL", fa: "کیلومتر بر لیتر", en: "Kilometer per liter", to: (x) => x, from: (x) => x },
      { k: "L100", fa: "لیتر بر ۱۰۰ کیلومتر", en: "Liters per 100 km", to: (x) => 100 / x, from: (x) => 100 / x },
      { k: "mpgus", fa: "مایل بر گالن (آمریکا)", en: "Miles per gallon (US)", to: (x) => x * 0.425143707, from: (x) => x / 0.425143707 },
      { k: "mpguk", fa: "مایل بر گالن (انگلیس)", en: "Miles per gallon (UK)", to: (x) => x * 0.354006, from: (x) => x / 0.354006 },
    ],
  },
  {
    k: "data", fa: "ذخیرهٔ داده", en: "Data storage", icon: "💾",
    units: [
      { k: "bit", fa: "بیت", en: "Bit", f: 1 },
      { k: "byte", fa: "بایت", en: "Byte", f: 8 },
      { k: "nibble", fa: "نیبل", en: "Nibble", f: 4 },
      { k: "kb", fa: "کیلوبایت (۱۰۲۴)", en: "Kilobyte (1024 B)", f: 8192 },
      { k: "mb", fa: "مگابایت", en: "Megabyte", f: 8388608 },
      { k: "gb", fa: "گیگابایت", en: "Gigabyte", f: 8589934592 },
      { k: "tb", fa: "ترابایت", en: "Terabyte", f: 8796093022208 },
      { k: "kilo", fa: "کیلوبیت (کیلوبیت‌س)", en: "Kilobit (1000 b)", f: 1000 },
      { k: "mbit", fa: "مگابیت", en: "Megabit", f: 1e6 },
      { k: "gbit", fa: "گیگابیت", en: "Gigabit", f: 1e9 },
    ],
  },
  {
    k: "brate", fa: "سرعت انتقال داده", en: "Data rate", icon: "📶",
    units: [
      { k: "bs", fa: "بیت بر ثانیه", en: "Bit per second", f: 1 },
      { k: "kbs", fa: "کیلوبیت بر ثانیه", en: "Kilobit per second", f: 1000 },
      { k: "mbs", fa: "مگابیت بر ثانیه", en: "Megabit per second", f: 1e6 },
      { k: "gbs", fa: "گیگابیت بر ثانیه", en: "Gigabit per second", f: 1e9 },
      { k: "bys", fa: "بایت بر ثانیه", en: "Byte per second", f: 8 },
      { k: "mBys", fa: "مگابایت بر ثانیه", en: "Megabyte per second", f: 8e6 },
    ],
  },
  {
    k: "prefix", fa: "پیشوندهای SI", en: "SI prefixes", icon: "🔢",
    units: [
      { k: "yotta", fa: "یوتا (۱۰²⁴)", en: "Yotta", f: 1e24 },
      { k: "zetta", fa: "زتا", en: "Zetta", f: 1e21 },
      { k: "exa", fa: "اگزا", en: "Exa", f: 1e18 },
      { k: "peta", fa: "پتا", en: "Peta", f: 1e15 },
      { k: "tera", fa: "ترا", en: "Tera", f: 1e12 },
      { k: "giga", fa: "گیگا", en: "Giga", f: 1e9 },
      { k: "mega", fa: "مگا", en: "Mega", f: 1e6 },
      { k: "kilo", fa: "کیلو", en: "Kilo", f: 1000 },
      { k: "hecto", fa: "هکتو", en: "Hecto", f: 100 },
      { k: "deca", fa: "دکا", en: "Deca", f: 10 },
      { k: "one", fa: "واحد", en: "Unit", f: 1 },
      { k: "deci", fa: "دسی", en: "Deci", f: 0.1 },
      { k: "centi", fa: "سانتی", en: "Centi", f: 0.01 },
      { k: "milli", fa: "میلی", en: "Milli", f: 0.001 },
      { k: "micro", fa: "میکرو", en: "Micro", f: 1e-6 },
      { k: "nano", fa: "نانو", en: "Nano", f: 1e-9 },
      { k: "pico", fa: "پیکو", en: "Pico", f: 1e-12 },
    ],
  },
];

/* ─── تبدیل ─── */

function toBase(unit, x) {
  if (unit.to) return unit.to(x);
  return x * unit.f;
}
function fromBase(unit, b) {
  if (unit.from) return unit.from(b);
  return b / unit.f;
}

/* ─── قالب‌بندیِ عدد ─── */

function plain(x) {
  // حداکثر ۸ رقمِ مؤثر، بدونِ صفرِ اضافی
  const fa = getLang() === "fa";
  let s = String(+x.toPrecision(8));
  const neg = s.startsWith("-");
  if (neg) s = s.slice(1);
  const [i, dec] = s.split(".");
  const grouped = i.replace(/\B(?=(\d{3})+(?!\d))/g, fa ? "٬" : ",");
  let out = grouped + (dec ? (fa ? "٫" : ".") + dec : "");
  if (fa) out = out.replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);
  return (neg ? "−" : "") + out;
}

function fmt(x) {
  if (x === null || x === undefined || !Number.isFinite(x) || (typeof x === "number" && Math.abs(x) > 1e300)) return "—";
  if (x === 0) return getLang() === "fa" ? "۰" : "0";
  const ax = Math.abs(x);
  if (ax >= 1e15 || ax < 1e-7) {
    const [m, e] = x.toExponential(3).split("e");
    return `${plain(+m)}×10<sup>${getLang() === "fa" ? D(String(parseInt(e, 10))) : parseInt(e, 10)}</sup>`;
  }
  return plain(x);
}

/* ─── وضعیت ─── */

let catKey = "len";
let fromKey = "m";
let toKey = "km";

const $ = (id) => document.getElementById(id);

function cat() { return CATS.find((c) => c.k === catKey); }
function unitOf(c, k) { return c.units.find((u) => u.k === k) || c.units[0]; }

function label(u) { return getLang() === "fa" ? u.fa : u.en; }
function catLabel(c) { return getLang() === "fa" ? c.fa : c.en; }

/* ─── رندر ─── */

function renderCats() {
  // v0.7.5: منوی کشوییِ دسته‌ها
  $("unitCatSel").innerHTML = CATS.map((c) =>
    `<option value="${c.k}"${c.k === catKey ? " selected" : ""}>${c.icon} ${catLabel(c)}</option>`).join("");
}

function fillSelects() {
  const c = cat();
  const opts = c.units.map((u) => `<option value="${u.k}">${label(u)}</option>`).join("");
  $("unitFrom").innerHTML = opts;
  $("unitTo").innerHTML = opts;
  $("unitFrom").value = fromKey;
  $("unitTo").value = toKey;
}

function amountValue() {
  const raw = enDigits($("unitAmount").value).replace(/[٫.,،]/g, ".").replace(/[^\d.]/g, "");
  const v = parseFloat(raw);
  return Number.isFinite(v) ? v : NaN;
}

function convert() {
  const c = cat();
  const uFrom = unitOf(c, $("unitFrom").value);
  const uTo = unitOf(c, $("unitTo").value);
  const v = amountValue();
  const box = $("unitResult");
  if (Number.isNaN(v)) {
    box.innerHTML = `<div class="unit-big">${L("unitEnter")}</div>`;
    $("unitAll").innerHTML = "";
    return;
  }
  const base = toBase(uFrom, v);
  const out = fromBase(uTo, base);
  const inverseBad = (c.k === "fuel" && v === 0);
  box.innerHTML = inverseBad
    ? `<div class="unit-big">${L("unitZeroFuel")}</div>`
    : `<div class="unit-big"><span class="unit-val">${fmt(v)}</span> <span>${label(uFrom)}</span> <b>=</b> <span class="unit-val out">${fmt(out)}</span> <span>${label(uTo)}</span></div>`;

  // جدولِ همهٔ تبدیل‌ها
  $("unitAll").innerHTML = c.units
    .map((u) => {
      const val = inverseBad ? NaN : fromBase(u, base);
      return `<button class="unit-trow${u.k === uTo.k ? " hl" : ""}" data-to="${u.k}">
        <span class="unit-trow-name">${label(u)}</span>
        <span class="unit-trow-val">${inverseBad ? "—" : fmt(val)}</span>
      </button>`;
    })
    .join("");
}

function renderStatics() {
  $("unitTitle").textContent = "📐 " + L("unitTitle");
  $("unitCatLbl").textContent = L("unitCatLabel");
  $("unitSub").textContent = L("unitSub");
  $("unitFromLbl").textContent = L("unitFrom");
  $("unitToLbl").textContent = L("unitTo");
  $("unitAmountLbl").textContent = L("unitAmount");
  $("unitSwap").title = L("unitSwap");
  $("unitAllTitle").textContent = L("unitAll");
  $("unitNote").textContent = L("unitNote");
  $("unitAmount").placeholder = getLang() === "fa" ? "۱" : "1";
}

function renderAll() {
  renderStatics();
  renderCats();
  fillSelects();
  convert();
}

/* ─── راه‌اندازی ─── */

/** v0.7.5: انتخابِ دسته — پیش‌فرض: اولین و دومین واحدِ هر دسته */
function setCat(k) {
  catKey = k;
  const c = cat();
  fromKey = c.units[0].k;
  toKey = (c.units[1] || c.units[0]).k;
  renderAll();
}

export function initUnitConv() {
  $("unitCatSel").addEventListener("change", (e) => {
    setCat(e.target.value);
  });
  $("unitCats").addEventListener("click", (e) => {
    const b = e.target.closest("[data-cat]");
    if (!b) return;
    setCat(b.dataset.cat);
  });

  $("unitFrom").addEventListener("change", (e) => { fromKey = e.target.value; convert(); });
  $("unitTo").addEventListener("change", (e) => { toKey = e.target.value; convert(); });

  $("unitSwap").addEventListener("click", () => {
    const f = $("unitFrom").value;
    $("unitFrom").value = $("unitTo").value;
    $("unitTo").value = f;
    fromKey = $("unitFrom").value;
    toKey = $("unitTo").value;
    convert();
  });

  $("unitAmount").addEventListener("input", (e) => {
    // ارقامِ زندهٔ زبانِ جاری + ممیزِ فارسی
    let raw = enDigits(e.target.value).replace(/[.,،]/g, ".");
    // فقط یک ممیز مجاز است
    const firstDot = raw.indexOf(".");
    if (firstDot !== -1) raw = raw.slice(0, firstDot + 1) + raw.slice(firstDot + 1).replace(/\./g, "");
    raw = raw.replace(/[^\d.]/g, "");
    const fa = getLang() === "fa";
    e.target.value = fa ? D(raw.replace(/\./g, "٫")) : raw;
    convert();
  });

  // کلیک روی ردیفِ جدول → واحدِ مقصد
  $("unitAll").addEventListener("click", (e) => {
    const r = e.target.closest("[data-to]");
    if (!r) return;
    toKey = r.dataset.to;
    $("unitTo").value = toKey;
    convert();
  });

  $("unitAmount").addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); convert(); }
  });

  document.addEventListener("calendi:lang", renderAll);
  renderAll();
}
