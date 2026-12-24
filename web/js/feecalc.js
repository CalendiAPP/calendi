// ═══ کلندی — محاسبهٔ کارمزد کارت به کارت و خدمات بانکی v0.7 ═══
// عینِ ماشین‌حسابِ راه‌پرداخت (way2pay.ir/banking-fee-calculator) با تعرفهٔ ۱۴۰۵:
// ۵ روش انتقال، پله‌های کارت‌به‌کارت، مقایسه، سقف‌های ۳ نوع دارنده،
// تعرفه‌های ثابت، جدولِ جست‌وجوپذیرِ ۷۶ خدمت، تغییرات ۱۴۰۴→۱۴۰۵ و منابع.
// دو‌زبانهٔ کامل (fa/en) — همهٔ اعداد با ارقامِ زبانِ جاری.

import { L, getLang, D, SEP, enDigits } from "./i18n.js";

const EN = (s) => enDigits(s);
/** v0.7.5: گروه‌بندیِ ۳رقمیِ زنده — ۱۲۳۴۵۶۷ → ۱٬۲۳۴٬۵۶۷ (ارقامِ زبانِ جاری) */
const group3 = (digits) => {
  const g = String(digits).replace(/\B(?=(\d{3})+(?!\d))/g, SEP());
  return D(g);
};
const fmt = (n) => {
  const g = Math.round(n).toLocaleString("en-US");
  return D(g.replace(/,/g, SEP()));
};
const pick = (o) => (getLang() === "fa" ? o.fa : o.en);
const S = (fa, en) => ({ fa, en });

/* ─── تعرفهٔ ۱۴۰۵ — روش‌های انتقال ─── */

const METHODS = [
  {
    k: "c2c", icon: "💳",
    name: S("کارت‌به‌کارت", "Card-to-Card"),
    sub: S("انتقال شتابی کارت‌به‌کارت یا کارت به شبا از مسیر سحاب", "Shetab card-to-card or card-to-SHEBA transfer via Sahab"),
    min: 1000, max: 15000000,
    capLabel: S("سقف روزانهٔ اعلام‌شده: ۱۵ میلیون تومان", "Stated daily cap: 15M tomans"),
    time: S("لحظه‌ای", "Instant"),
    payer: S("فرستنده", "Sender"),
    rule: S("پلهٔ اول تا یک میلیون: ۱٬۱۰۰ تومان؛ هر پلهٔ یک‌میلیونیِ مازاد: ۳۵۰ تومان", "First tier up to 1M: 1,100 tomans; each additional 1M step: 350 tomans"),
    fee(amount) {
      if (amount <= 0) return 0;
      const first = Math.min(amount, 1000000);
      const extra = Math.max(0, amount - 1000000);
      return 1100 + Math.ceil(extra / 1000000) * 350;
    },
    steps(amount) {
      const extra = Math.max(0, amount - 1000000);
      const steps = Math.ceil(extra / 1000000);
      return getLang() === "fa"
        ? (steps ? `۱٬۱۰۰ + ${D(steps)} × ۳۵۰` : "۱٬۱۰۰")
        : (steps ? `1,100 + ${steps} × 350` : "1,100");
    },
    totalMode: "debit",
  },
  {
    k: "paya", icon: "🔄",
    name: S("پایای انفرادی", "PAYA (single)"),
    sub: S("انتقال وجه بین‌بانکی پایا؛ دستور پرداخت انفرادی", "Interbank PAYA transfer; single payment order"),
    min: 1000, max: 200000000,
    capLabel: S("سقف هر تراکنش پایا: ۲۰۰ میلیون تومان", "Per-transaction PAYA cap: 200M tomans"),
    time: S("چرخه‌ای", "Batched cycles"),
    payer: S("فرستنده", "Sender"),
    rule: S("۰٫۰۱ درصدِ مبلغ؛ حداقل ۴۰۰ و حداکثر ۱۲٬۰۰۰ تومان", "0.01% of amount; min 400, max 12,000 tomans"),
    fee: (a) => Math.min(12000, Math.max(400, a * 0.0001)),
    steps: (a) => (getLang() === "fa" ? `۰٫۰۱٪ × ${fmt(a)}` : `0.01% × ${fmt(a)}`),
    totalMode: "debit",
  },
  {
    k: "satna", icon: "🏦",
    name: S("ساتنا", "SATNA"),
    sub: S("انتقال وجه بین‌بانکی ساتنا", "Interbank SATNA transfer"),
    min: 100000000, max: 200000000,
    capLabel: S("کفِ ساتنا ۱۰۰ میلیون و سقفِ هر تراکنش ۲۰۰ میلیون تومان", "SATNA floor 100M; per-transaction cap 200M tomans"),
    time: S("سریع در ساعات کاری", "Fast, during business hours"),
    payer: S("فرستنده", "Sender"),
    rule: S("۰٫۰۲ درصدِ مبلغ؛ سقف ۵۰٬۰۰۰ تومان", "0.02% of amount; cap 50,000 tomans"),
    fee: (a) => Math.min(50000, a * 0.0002),
    steps: (a) => (getLang() === "fa" ? `۰٫۰۲٪ × ${fmt(a)}` : `0.02% × ${fmt(a)}`),
    totalMode: "debit",
  },
  {
    k: "pol", icon: "⚡",
    name: S("پل", "Pol"),
    sub: S("پل؛ پرداخت لحظه‌ای با شماره شبا", "Pol; instant payment by SHEBA number"),
    min: 1000, max: 100000000,
    capLabel: S("سقف هر تراکنش در سامانهٔ پل: ۱۰۰ میلیون تومان", "Per-transaction Pol cap: 100M tomans"),
    time: S("لحظه‌ای", "Instant"),
    payer: S("فرستنده", "Sender"),
    rule: S("۰٫۰۲ درصدِ مبلغ؛ حداقل ۸۰۰ تومان", "0.02% of amount; min 800 tomans"),
    fee: (a) => Math.max(800, a * 0.0002),
    steps: (a) => (getLang() === "fa" ? `۰٫۰۲٪ × ${fmt(a)}` : `0.02% × ${fmt(a)}`),
    totalMode: "debit",
  },
  {
    k: "pos", icon: "🛒",
    name: S("خرید کارتی", "Card Purchase"),
    sub: S("خرید از کارت‌خوان فروشگاهی یا خرید آنلاین", "In-store POS or online purchase"),
    min: 1000, max: 400000000,
    capLabel: S("سقف خرید روزانه با کارت بانکی: ۴۰۰ میلیون تومان", "Daily card purchase cap: 400M tomans"),
    time: S("لحظه‌ای", "Instant"),
    payer: S("پذیرنده؛ دارندهٔ کارت صفر", "Merchant; cardholder pays zero"),
    rule: S("تا یک میلیون: ۲۰۰ تومان (از ۱ آذر ۱۴۰۵ کفِ ۲۴۰)؛ بالاتر: ۰٫۰۲ درصد؛ سقف ۱۶٬۰۰۰ تومان", "Up to 1M: 200 tomans (min 240 from 1 Azar 1405); above: 0.02%; cap 16,000 tomans"),
    fee: (a) => (a <= 1000000 ? 240 : Math.min(16000, Math.max(240, a * 0.0002))),
    steps: (a) => (a <= 1000000
      ? (getLang() === "fa" ? "کفِ ۲۴۰" : "min 240")
      : (getLang() === "fa" ? `۰٫۰۲٪ × ${fmt(a)}` : `0.02% × ${fmt(a)}`)),
    totalMode: "pos",
  },
];

/* ─── سقف‌های ۱۴۰۵ بر اساس نوع دارنده ─── */

const HOLDERS = {
  non: {
    key: "non", label: S("غیرتجاری", "Non-commercial"), sub: S("حساب عادیِ شخصیِ حقیقی", "Ordinary personal account"),
    online: 300000000, onlineLabel: S("۳۰۰ میلیون", "300M"), month: S("۱٫۵ میلیارد", "1.5B"),
    doc: 500000000, docLabel: S("۵۰۰ میلیون", "500M"),
  },
  tajari: {
    key: "tajari", label: S("تجاری", "Commercial"), sub: S("حساب تجاریِ شخص حقیقی", "Sole-trader commercial account"),
    online: 1000000000, onlineLabel: S("۱ میلیارد", "1B"), month: S("۶ میلیارد", "6B"),
    doc: 2000000000, docLabel: S("۲ میلیارد", "2B"),
  },
  hoghooghi: {
    key: "hoghooghi", label: S("حقوقی", "Legal entity"), sub: S("شرکت یا شخص حقوقی", "Company or legal entity"),
    online: 1000000000, onlineLabel: S("۱ میلیارد", "1B"), month: S("۱۰ میلیارد", "10B"),
    doc: 2000000000, docLabel: S("۲ میلیارد", "2B"),
  },
};

/* ─── تعرفه‌های ثابت پرکاربرد ─── */

const FIXED = [
  { icon: "👥", name: S("پایای گروهی", "Batch PAYA"), fee: S("۲٬۴۰۰ تومان هر فایل", "2,400 tomans per file"), extra: S("به‌اضافهٔ ۲۴۰ تومان برای هر واریز", "plus 240 tomans per deposit") },
  { icon: "💼", name: S("واریز گروهی حقوق، سود سهام، پاداش و شارژ بن‌کارت", "Batch payroll, dividends, bonuses and voucher top-up"), fee: S("۷۰۰ تومان هر فایل", "700 tomans per file"), extra: S("به‌اضافهٔ ۷۰ تومان برای هر واریز", "plus 70 tomans per deposit") },
  { icon: "🔎", name: S("استعلام شبا", "SHEBA inquiry"), fee: S("۲۰۰ تومان", "200 tomans"), extra: S("در مسیر ساتنا، پایا و پل رایگان است", "Free via SATNA, PAYA and Pol") },
  { icon: "🏧", name: S("برداشت وجه نقد خودپرداز بین‌بانکی", "Interbank ATM cash withdrawal"), fee: S("۰٫۵ درصدِ مبلغ", "0.5% of amount"), extra: S("حداقل ۳۰۰ تومان؛ خودپردازِ بانک صادرکننده رایگان است", "min 300 tomans; issuer’s own ATMs are free") },
];

/* ─── جدول ۷۶ خدمت (تعرفهٔ رسمی ۱۴۰۵) ─── */
/* [نام fa، نام en، دسته (اندیس)، وابسته به مبلغ، کارمزد fa، کارمزد en] */

const CATS = [
  S("کارت و حساب", "Cards & Accounts"),
  S("انتقال وجه", "Transfers"),
  S("پرداخت و دریافت", "Payments & Collection"),
  S("سفته و برات", "Notes & Bills"),
  S("ریال دیجیتال", "Digital Rial"),
  S("استعلام", "Inquiries"),
  S("اعتبار اسنادی", "Letters of Credit"),
  S("ضمانت‌نامه", "Bank Guarantees"),
  S("پل‌پی و برداشت مستقیم", "Pol-Pay & Direct Debit"),
  S("خودپرداز و چک", "ATM & Cheques"),
  S("خرید و پرداخت", "Purchase & Payment"),
];

const SERVICES = [
  ["صدور کارت مغناطیسی هوشمند یا اعتباری", "Issuance of a smart magnetic or credit card", 0, 0, "۱۴٬۰۰۰ تومان", "14,000 tomans"],
  ["صدور سایر کارت‌های مغناطیسی؛ نقدی، بن‌کارت، خانواده، هدیه و …", "Issuance of other magnetic cards; cash, voucher, family, gift, etc.", 0, 0, "۷٬۰۰۰ تومان", "7,000 tomans"],
  ["صدور کارت مجازی برای شخص حقیقی", "Virtual card issuance for natural persons", 0, 0, "۶٬۰۰۰ تومان", "6,000 tomans"],
  ["صدور کارت مجازی برای شخص حقوقی", "Virtual card issuance for legal entities", 0, 0, "۷٬۰۰۰ تومان", "7,000 tomans"],
  ["اعلام مانده کارت، بررسی رمز کارت بین‌بانکی و سرویس تطبیق شبکه پرداخت", "Card balance inquiry, interbank PIN check and payment-network reconciliation", 0, 0, "۲۸۰ تومان", "280 tomans"],
  ["اعلام مانده، بررسی رمز و ۱۰ گردش آخر در پایانه شعب بین‌بانکی", "Balance, PIN check and last-10 transactions at interbank branch terminals", 0, 0, "۵۲۰ تومان", "520 tomans"],
  ["پردازش اعلام مانده، ۱۰ گردش آخر و انتقال‌های درون‌بانکی یا مستمر", "Processing of balance, last-10 transactions and intra-bank or recurring transfers", 0, 0, "۷۰ تومان برای هر تراکنش", "70 tomans per transaction"],
  ["انتقال وجه شتابی کارت‌به‌کارت یا کارت به شبا از مسیر سحاب", "Shetab card-to-card or card-to-SHEBA transfer via Sahab", 1, 1, "تا ۱ میلیون: ۱٬۱۰۰ تومان؛ هر ۱ میلیون مازاد: ۳۵۰ تومان", "Up to 1M: 1,100 tomans; each extra 1M: 350 tomans"],
  ["ارسال پیامک اطلاع‌رسانی تراکنش حساب مشتری", "SMS notification of customer account transactions", 0, 0, "۵۰۰ تومان + هزینهٔ پیامک", "500 tomans + SMS cost"],
  ["انتقال وجه بین‌بانکی پایا؛ دستور پرداخت انفرادی", "Interbank PAYA transfer; single payment order", 1, 1, "۰٫۰۱٪ مبلغ؛ کف ۴۰۰ و سقف ۱۲٬۰۰۰ تومان", "0.01% of amount; min 400, max 12,000 tomans"],
  ["انتقال وجه بین‌بانکی پایا؛ دستور پرداخت گروهی", "Interbank PAYA transfer; batch payment order", 1, 0, "۲٬۴۰۰ تومان هر فایل + ۲۴۰ تومان هر واریز", "2,400 tomans per file + 240 tomans per deposit"],
  ["انتقال وجه بین‌بانکی ساتنا", "Interbank SATNA transfer", 1, 1, "۰٫۰۲٪ مبلغ؛ سقف ۵۰٬۰۰۰ تومان", "0.02% of amount; cap 50,000 tomans"],
  ["اعلام ۱۰ گردش آخر کارت بین‌بانکی", "Last-10 interbank card transactions", 0, 0, "۳۵۰ تومان", "350 tomans"],
  ["دریافت غیرحضوری قبوض آب، برق، گاز، تلفن، شهرداری و خدمات مشابه", "Remote payment of water, power, gas, phone and municipal bills", 2, 0, "۲۸۰ تومان؛ از سازمان یا شرکت ذی‌ربط", "280 tomans; charged to the issuing organization"],
  ["واریز گروهی حقوق، سود سهام، پاداش و شارژ بن‌کارت", "Batch payroll, dividends, bonuses and voucher top-up", 2, 0, "۷۰۰ تومان هر فایل + ۷۰ تومان هر واریز", "700 tomans per file + 70 tomans per deposit"],
  ["ارتباط هر حساب جدید با کارت به‌صورت غیرحضوری؛ پس از صدور کارت", "Linking any new account to a card remotely; after card issuance", 0, 0, "۲٬۵۰۰ تومان", "2,500 tomans"],
  ["تغییر حساب اصلی کارت به‌صورت غیرحضوری", "Changing a card’s primary account remotely", 0, 0, "۶٬۶۰۰ تومان", "6,600 tomans"],
  ["انسداد یا رفع انسداد همهٔ حساب‌ها به درخواست مشتری؛ غیرحضوری", "Blocking or unblocking all accounts on request; remote", 0, 0, "۶٬۶۰۰ تومان", "6,600 tomans"],
  ["ثبت دستور پرداخت مستمر غیرحضوری؛ برای هر بار تعریف", "Registering a recurring payment order remotely; per definition", 2, 0, "۴۰۰ تومان", "400 tomans"],
  ["خدمات مرتبط با صدور سفته و برات الکترونیکی در کل چرخهٔ حیات", "Services for issuing electronic promissory notes and bills across their life cycle", 3, 0, "۴۰٬۰۰۰ تومان؛ یک‌بار در کل چرخه", "40,000 tomans; once per life cycle"],
  ["فعال‌سازی همراه‌بانک و اینترنت‌بانک", "Activating mobile and internet banking", 0, 0, "۲٬۰۰۰ تومان برای هر درگاه", "2,000 tomans per channel"],
  ["انسداد یا رفع انسداد کارت به درخواست مشتری؛ غیرحضوری", "Blocking or unblocking a card on customer request; remote", 0, 0, "۶٬۶۰۰ تومان", "6,600 tomans"],
  ["صدور المثنی کارت پیش از تاریخ انقضا برای کارت‌های ردیف ۱ و ۲", "Duplicate card reissue before expiry for row 1 and 2 cards", 0, 0, "۳۰٬۰۰۰ تومان", "30,000 tomans"],
  ["احراز هویت غیرحضوری الکترونیکی", "Remote electronic identity verification", 0, 0, "۲۰٬۰۰۰ تومان + هزینهٔ استعلام‌ها", "20,000 tomans + inquiry costs"],
  ["دریافت وجه نقد از پایانهٔ شعب Pinpad به‌صورت شتابی", "Cash withdrawal at branch PINPAD terminals via Shetab", 2, 0, "۲٬۸۰۰ تومان", "2,800 tomans"],
  ["خرید کارتی", "Card purchase", 10, 1, "تا ۱ میلیون: ۲۰۰ تومان؛ از ۱ آذر کف ۲۴۰؛ بالاتر: ۰٫۰۲٪؛ سقف ۱۶٬۰۰۰ تومان", "Up to 1M: 200 tomans (min 240 from 1 Azar); above: 0.02%; cap 16,000 tomans"],
  ["برگشت وجه خرید کارتی یا Refund", "Card purchase refund", 10, 1, "تا ۱ میلیون: ۲۰۰ تومان؛ از ۱ آذر کف ۲۴۰؛ بالاتر: ۰٫۰۲٪؛ سقف ۱۶٬۰۰۰ تومان", "Up to 1M: 200 tomans (min 240 from 1 Azar); above: 0.02%; cap 16,000 tomans"],
  ["ریال دیجیتال؛ انتقال کیف‌به‌کیف عادی", "Digital rial; standard wallet-to-wallet transfer", 4, 1, "۰٫۰۱٪ مبلغ؛ کف ۳۲۰ تومان", "0.01% of amount; min 320 tomans"],
  ["ریال دیجیتال؛ خرید، انتقال به کیف تجاری یا برگشت از خرید", "Digital rial; purchase, transfer to merchant wallet or purchase refund", 4, 1, "۰٫۰۱٪ مبلغ؛ کف ۱۶۰ تومان", "0.01% of amount; min 160 tomans"],
  ["درخواست استعلام شبا", "SHEBA inquiry request", 5, 0, "۲۰۰ تومان", "200 tomans"],
  ["اعتبار اسنادی داخلی ریالی؛ دریافت شمارهٔ منحصربه‌فرد", "Domestic rial letter of credit; unique number", 6, 0, "۵۷٬۶۰۰ تومان", "57,600 tomans"],
  ["اعتبار اسنادی داخلی ریالی؛ گشایش", "Domestic rial letter of credit; issuance", 6, 0, "۵۷٬۶۰۰ تومان", "57,600 tomans"],
  ["اعتبار اسنادی داخلی ریالی؛ اصلاحیه، ویرایش، تمدید یا خاتمهٔ اعتبار", "Domestic rial LC; amendment, edit, renewal or expiry", 6, 0, "۴۸٬۰۰۰ تومان", "48,000 tomans"],
  ["اعتبار اسنادی داخلی ریالی؛ انتقال اعتبار یا تغییر ذی‌نفع", "Domestic rial LC; transfer or beneficiary change", 6, 0, "۲۴٬۰۰۰ تومان", "24,000 tomans"],
  ["اعتبار اسنادی داخلی ریالی؛ اعلام وصول دریافت پیام", "Domestic rial LC; advice of receipt of message", 6, 0, "۲۴٬۰۰۰ تومان", "24,000 tomans"],
  ["اعتبار اسنادی داخلی ریالی؛ اعلام پذیرش اسناد مغایر", "Domestic rial LC; acceptance advice of discrepant documents", 6, 0, "۲۴٬۰۰۰ تومان", "24,000 tomans"],
  ["اعتبار اسنادی داخلی ریالی؛ اعلام عدم پذیرش اسناد ارائه‌شده", "Domestic rial LC; refusal advice of presented documents", 6, 0, "۲۴٬۰۰۰ تومان", "24,000 tomans"],
  ["اعتبار اسنادی داخلی ریالی؛ اعلام مغایرت و درخواست پذیرش اسناد مغایر", "Domestic rial LC; discrepancy notice and acceptance request", 6, 0, "۲۴٬۰۰۰ تومان", "24,000 tomans"],
  ["اعتبار اسنادی داخلی ریالی؛ مجوز پذیرش پرداخت", "Domestic rial LC; payment acceptance authorization", 6, 0, "۲۴٬۰۰۰ تومان", "24,000 tomans"],
  ["اعتبار اسنادی داخلی ریالی؛ اعلام پذیرش پرداخت", "Domestic rial LC; payment acceptance advice", 6, 0, "۵۷٬۶۰۰ تومان", "57,600 tomans"],
  ["اعتبار اسنادی داخلی ریالی؛ اعلام پرداخت", "Domestic rial LC; payment advice", 6, 0, "۱۲٬۱۰۰ تومان", "12,100 tomans"],
  ["اعتبار اسنادی داخلی ریالی؛ ارسال تصویر اسناد", "Domestic rial LC; document image transmission", 6, 0, "۲۴٬۰۰۰ تومان", "24,000 tomans"],
  ["اعتبار اسنادی داخلی ریالی؛ دریافت شمارهٔ منحصربه‌فرد سند تعهد", "Domestic rial LC; unique number of commitment document", 6, 0, "۲۴٬۰۰۰ تومان", "24,000 tomans"],
  ["اعتبار اسنادی دابنی ریالی؛ صدور سند تعهد پرداخت", "Domestic rial LC; issuance of payment commitment document", 6, 0, "۵۷٬۶۰۰ تومان", "57,600 tomans"],
  ["اعتبار اسنادی داخلی ریالی؛ واگذاری یا انتقال سند تعهد پرداخت", "Domestic rial LC; transfer of payment commitment document", 6, 0, "۲۴٬۰۰۰ تومان", "24,000 tomans"],
  ["اعتبار اسنادی داخلی ریالی؛ استعلام پیام‌های صادرشدهٔ گروه صفر", "Domestic rial LC; inquiry of group-zero issued messages", 6, 0, "۱۲٬۱۰۰ تومان", "12,100 tomans"],
  ["اعتبار اسنادی داخلی ریالی؛ درخواست شمارهٔ منحصربه‌فرد تنزیل", "Domestic rial LC; unique discount number request", 6, 0, "۲۴٬۰۰۰ تومان", "24,000 tomans"],
  ["اعتبار اسنادی داخلی ریالی؛ استعلام وضعیت اعتبار پیش از تنزیل", "Domestic rial LC; pre-discount status inquiry", 6, 0, "۱۲٬۱۰۰ تومان", "12,100 tomans"],
  ["اعتبار اسنادی دابنی ریالی؛ تنزیل", "Domestic rial LC; discounting", 6, 0, "۱۲٬۱۰۰ تومان", "12,100 tomans"],
  ["اعتبار اسنادی داخلی ریالی؛ تسویه پس از تنزیل", "Domestic rial LC; settlement after discounting", 6, 0, "۱۲٬۱۰۰ تومان", "12,100 tomans"],
  ["اعتبار اسنادی داخلی ریالی؛ پیام متن آزاد", "Domestic rial LC; free-text message", 6, 0, "۱۲٬۱۰۰ تومان", "12,100 tomans"],
  ["ضمانت‌نامهٔ بانکی ریالی؛ دریافت شمارهٔ منحصربه‌فرد", "Rial bank guarantee; unique number", 7, 0, "۸٬۸۰۰ تومان", "8,800 tomans"],
  ["ضمانت‌نامهٔ بانکی ریالی؛ صدور", "Rial bank guarantee; issuance", 7, 0, "۱۰٬۸۰۰ تومان", "10,800 tomans"],
  ["ضمانت‌نامهٔ بانکی ریالی؛ ویرایش، تمدید، ابطال یا خاتمهٔ اعتبار", "Rial bank guarantee; edit, renewal, cancellation or expiry", 7, 0, "۱۰٬۸۰۰ تومان", "10,800 tomans"],
  ["استعلام ضمانت‌نامه‌های بلاتکلیف و پرداخت‌شدهٔ یک ضمانت‌خواه", "Inquiry of pending and paid guarantees of one beneficiary", 7, 0, "۸٬۸۰۰ تومان", "8,800 tomans"],
  ["ضمانت‌نامهٔ بانکی ریالی؛ استعلام وضعیت یک پیام", "Rial bank guarantee; status inquiry of one message", 7, 0, "۷٬۲۰۰ تومان", "7,200 tomans"],
  ["ضمانت‌نامهٔ بانکی ریالی؛ برگشت عملیات", "Rial bank guarantee; operation reversal", 7, 0, "۷٬۲۰۰ تومان", "7,200 tomans"],
  ["برات الکترونیکی زنجیرهٔ تأمین؛ اخذ کد سپامی", "Electronic supply-chain bill; obtaining SPAMI code", 3, 0, "۵۷٬۶۰۰ تومان", "57,600 tomans"],
  ["برات الکترونیکی زنجیرهٔ تأمین؛ ابطال کد سپامی", "Electronic supply-chain bill; SPAMI code cancellation", 3, 0, "۱۰٬۸۰۰ تومان", "10,800 tomans"],
  ["برات الکترونیکی زنجیرهٔ تأمین؛ تسویه", "Electronic supply-chain bill; settlement", 3, 0, "۱۲٬۱۰۰ تومان", "12,100 tomans"],
  ["استعلام وضعیت برات و فهرست برات‌های در انتظار صدور یا فعال", "Bill status inquiry and list of pending or active bills", 3, 0, "۱۲٬۱۰۰ تومان", "12,100 tomans"],
  ["پل‌پی؛ خرید حسابی با واریز آنی", "Pol-Pay; account purchase with instant deposit", 8, 1, "پذیرنده: ۰٫۰۲٪، کف ۶۴۰ و سقف ۶٬۴۰۰؛ بانک پذیرنده: ۰٫۰۲٪ تا ۶٬۴۰۰ تومان", "Merchant: 0.02%, min 640, max 6,400; acquirer bank: 0.02% up to 6,400 tomans"],
  ["پل‌پی؛ خرید حسابی با واریز چرخه‌ای", "Pol-Pay; account purchase with cycle deposit", 8, 1, "پذیرنده: ۰٫۰۱۵٪، کف ۳۲۰ و سقف ۳٬۷۰۰؛ بانک پذیرنده: ۰٫۰۴٪ تا ۱۰٬۰۰۰ تومان", "Merchant: 0.015%, min 320, max 3,700; acquirer bank: 0.04% up to 10,000 tomans"],
  ["پل‌پی؛ خرید حسابی با واریز روزانه", "Pol-Pay; account purchase with daily deposit", 8, 1, "پذیرنده: ۰٫۰۱٪، کف ۲۵۰ و سقف ۲٬۵۰۰؛ بانک پذیرنده: ۰٫۰۵٪ تا ۱۲٬۵۰۰ تومان", "Merchant: 0.01%, min 250, max 2,500; acquirer bank: 0.05% up to 12,500 tomans"],
  ["پل‌پی؛ برگشت از خرید یا Refund", "Pol-Pay; purchase refund", 8, 1, "۰٫۰۱٪ مبلغ؛ کف ۲۵۰ و سقف ۲٬۵۰۰ تومان", "0.01% of amount; min 250, max 2,500 tomans"],
  ["پل‌پی؛ درخواست دریافت وجه Request to Pay", "Pol-Pay; request-to-pay", 8, 1, "۱٬۸۰۰ تومان هر درخواست + نرخ خرید روزانهٔ ردیف ۶۴", "1,800 tomans per request + row-64 daily purchase rate"],
  ["پل‌پی؛ درخواست دریافت وجه مستمر Direct Debit", "Pol-Pay; recurring direct debit", 8, 1, "۳٬۲۰۰ تومان هر مجوز برداشت + نرخ خرید روزانهٔ ردیف ۶۴", "3,200 tomans per mandate + row-64 daily purchase rate"],
  ["دریافت وجه نقد خودپرداز بین‌بانکی", "Interbank ATM cash withdrawal", 9, 1, "۰٫۵٪ مبلغ؛ کف ۳۰۰ تومان", "0.5% of amount; min 300 tomans"],
  ["ثبت، انتقال یا استعلام چک در سامانهٔ صیاد؛ حضوری", "Cheque registration, transfer or inquiry in SAYAD; in person", 9, 0, "۹٬۶۰۰ تومان", "9,600 tomans"],
  ["ثبت، انتقال یا استعلام چک در سامانهٔ صیاد؛ غیرحضوری", "Cheque registration, transfer or inquiry in SAYAD; remote", 9, 0, "۱٬۹۰۰ تومان", "1,900 tomans"],
  ["پردازش درخواست صدور دسته‌چک کاغذی یا الکترونیکی", "Processing paper or electronic cheque-book issuance", 9, 1, "۲۰٪ هزینهٔ ثابت صدور دسته‌چک در جدول خدمات بانکی ریالی", "20% of the fixed cheque-book fee in the rial banking services table"],
  ["واگذاری چک دیجیتال به‌صورت غیرحضوری", "Digital cheque endorsement remotely", 9, 0, "۱٬۲۵۰ تومان", "1,250 tomans"],
  ["وکالتی‌کردن حساب مشتری به‌صورت غیرحضوری", "Granting account power-of-attorney remotely", 0, 0, "۹٬۶۰۰ تومان", "9,600 tomans"],
  ["تغییر شرایط یا اطلاعات حساب به درخواست مشتری؛ غیرحضوری", "Changing account terms or information on request; remote", 0, 0, "۱۲٬۰۰۰ تومان + هزینهٔ استعلام‌ها", "12,000 tomans + inquiry costs"],
  ["پرداخت لحظه‌ای پل", "Pol instant payment", 1, 1, "۰٫۰۲٪ مبلغ؛ کف ۸۰۰ تومان", "0.02% of amount; min 800 tomans"],
  ["ثبت و ویرایش اطلاعات پذیرندگان در شبکهٔ پرداخت", "Registering and editing merchant information in the payment network", 10, 0, "۹٬۰۰۰ تومان + هزینهٔ استعلام‌های احتمالی", "9,000 tomans + possible inquiry costs"],
];

/* ─── تغییرات ۱۴۰۴ → ۱۴۰۵ ─── */

const TARIFF_CHANGES = [
  [S("کارت‌به‌کارت تا یک میلیون", "Card-to-card up to 1M"), S("۹۰۰ تومان", "900 tomans"), S("۱٬۱۰۰ تومان", "1,100 tomans"), S("+۲۲٪", "+22%")],
  [S("پایای انفرادی", "Single PAYA"), S("۳۰۰ تا ۷٬۵۰۰ تومان", "300–7,500 tomans"), S("۴۰۰ تا ۱۲٬۰۰۰ تومان", "400–12,000 tomans"), S("سقف +۶۰٪", "cap +60%")],
  [S("سقف کارمزد ساتنا", "SATNA fee cap"), S("۳۵٬۰۰۰ تومان", "35,000 tomans"), S("۵۰٬۰۰۰ تومان", "50,000 tomans"), S("+۴۳٪", "+43%")],
  [S("کارمزد پل", "Pol fee"), S("۴۰۰ تا ۴٬۰۰۰ تومان", "400–4,000 tomans"), S("حداقل ۸۰۰ تومان", "min 800 tomans"), S("کف +۱۰۰٪", "floor +100%")],
];
const CAP_CHANGES = [
  [S("کارت‌به‌کارت روزانه", "Daily card-to-card"), S("۱۰ میلیون", "10M"), S("۱۵ میلیون", "15M"), S("+۵۰٪", "+50%")],
  [S("پل روزانه", "Daily Pol"), S("۵۰ میلیون", "50M"), S("۱۰۰ میلیون", "100M"), S("+۱۰۰٪", "+100%")],
  [S("خرید کارتی روزانه", "Daily card purchase"), S("۲۰۰ میلیون", "200M"), S("۴۰۰ میلیون", "400M"), S("+۱۰۰٪", "+100%")],
  [S("برداشت خودپرداز", "ATM withdrawal"), S("۳۰۰ هزار", "300k"), S("۵۰۰ هزار", "500k"), S("+۶۷٪", "+67%")],
  [S("پایا و ساتنا", "PAYA & SATNA"), S("۲۰۰ میلیون", "200M"), S("۲۰۰ میلیون", "200M"), S("بدون تغییر", "unchanged")],
];

/* ─── رابط ─── */

export function initFeeCalc() {
  const root = document.getElementById("tab-fee");
  if (!root) return;
  let method = METHODS[0];
  let holder = "non";
  let amount = 500000;
  let svcQuery = "";
  let svcFilter = "all";

  const el = (id) => document.getElementById(id);
  const toman = () => (getLang() === "fa" ? "تومان" : "tomans");

  function render() {
    el("feeMethods").innerHTML = METHODS.map((m) =>
      `<button class="fee-m${method.k === m.k ? " on" : ""}" data-m="${m.k}"><span class="fm-ic">${m.icon}</span><span class="fm-t"><b>${pick(m.name)}</b><i>${pick(m.sub)}</i></span></button>`).join("");
    // بازهٔ اسلایدر با روش عوض می‌شود
    const sld = el("feeSlider");
    sld.min = method.min;
    sld.max = method.max;
    sld.value = Math.min(Math.max(amount, method.min), method.max);
    el("feeAmount").value = fmt(amount);
    el("feeQuick").innerHTML = quickChips().map((v) => `<button class="fee-q" data-q="${v}">${shortToman(v)}</button>`).join("");
    renderResult();
    renderCompare();
    renderCaps();
    renderFixed();
    renderServices();
    renderChanges();
  }

  function quickChips() {
    const chips = {
      c2c: [500000, 1000000, 5000000, 15000000],
      paya: [1000000, 10000000, 50000000, 200000000],
      satna: [100000000, 125000000, 150000000, 200000000],
      pol: [1000000, 10000000, 50000000, 100000000],
      pos: [1000000, 10000000, 100000000, 400000000],
    };
    return chips[method.k];
  }
  const shortToman = (v) => {
    if (getLang() === "fa") return v >= 1000000 ? `${D(v / 1000000)} میلیون` : `${D(v / 1000)} هزار`;
    return v >= 1000000 ? `${D(v / 1000000)}M` : `${D(v / 1000)}k`;
  };

  function renderResult() {
    const box = el("feeResult");
    const fa = getLang() === "fa";
    const inRange = amount >= method.min && amount <= method.max;
    const fee = method.fee(Math.min(Math.max(amount, method.min), method.max));
    const total = method.totalMode === "pos" ? amount : amount + fee;
    const totalLabel = fa ? "جمع برداشت از حساب؛ با احتساب کارمزد" : "Total debit incl. fee";
    box.innerHTML = `
      <div class="fr-valid ${inRange ? "ok" : "bad"}">${inRange
        ? (fa ? "✓ مبلغ در محدودهٔ مجاز این روش است." : "✓ The amount is within this method’s range.")
        : (fa ? "⚠ مبلغ خارج از محدودهٔ این روش است." : "⚠ The amount is outside this method’s range.")}</div>
      <div class="fr-main">
        <div class="fr-fee"><span class="fr-lbl">${fa ? "کارمزد محاسبه‌شده" : "Calculated fee"} <i>(${fa ? "حداکثر نرخ مصوب" : "approved maximum"})</i></span><b>${fmt(fee)}</b><span class="fr-unit">${toman()}</span></div>
        <div class="fr-rule">📐 ${pick(method.rule)}</div>
        <div class="fr-steps">${fa ? "پلهٔ کارمزد این مبلغ" : "Fee step for this amount"}: <b>${method.steps(amount)}</b></div>
      </div>
      <div class="fr-grid">
        <div class="fr-cell"><span>${totalLabel}</span><b>${fmt(total)} ${toman()}</b></div>
        <div class="fr-cell"><span>${fa ? "پرداخت‌کنندهٔ کارمزد" : "Fee payer"}</span><b>${pick(method.payer)}</b></div>
        <div class="fr-cell"><span>${fa ? "زمان انتقال" : "Transfer time"}</span><b>${pick(method.time)}</b></div>
        <div class="fr-cell"><span>${fa ? "سقف" : "Cap"}</span><b>${pick(method.capLabel)}</b></div>
      </div>
      <div class="fr-note">ℹ️ ${fa
        ? `مقصد مبلغ کاملِ تراکنش را دریافت می‌کند؛ عددِ بالا ${method.totalMode === "pos" ? "فقط مبلغ خرید است و کارمزد جداگانه از پذیرنده گرفته می‌شود" : "جمعِ مبلغ تراکنش و کارمزدِ کسرشده از حسابِ فرستنده است"}.`
        : `The recipient gets the full amount; the figure above ${method.totalMode === "pos" ? "is the purchase amount only — the fee is charged to the merchant separately" : "is the transaction amount plus the fee debited from the sender"}.`}</div>`;
  }

  function renderCompare() {
    const box = el("feeCompare");
    const fa = getLang() === "fa";
    const items = METHODS.map((m) => {
      const inR = amount >= m.min && amount <= m.max;
      const fee = inR ? m.fee(amount) : null;
      const best = inR && fee !== null && fee === Math.min(...METHODS.filter((x) => amount >= x.min && amount <= x.max).map((x) => x.fee(amount)));
      return `<div class="fc-item${best ? " best" : ""}">
        <span class="fc-ic">${m.icon}</span>
        <b>${pick(m.name)}</b>
        <span class="fc-fee">${inR ? fmt(fee) + " " + toman() : (fa ? "خارج از محدوده" : "out of range")}</span>
        ${best ? `<em>${fa ? "ارزان‌ترین" : "cheapest"}</em>` : ""}
      </div>`;
    }).join("");
    box.innerHTML = `<h3>${fa ? "💡 برای همین مبلغ — هزینهٔ روش‌های انتقال کنارِ هم" : "💡 For this amount — transfer methods side by side"}</h3><div class="fc-grid">${items}</div><p class="fc-cap">${fa ? "مقایسه بر اساس مبلغ" : "Compared for"} ${fmt(amount)} ${toman()}.</p>`;
  }

  function renderCaps() {
    const h = HOLDERS[holder];
    const fa = getLang() === "fa";
    el("feeHolders").innerHTML = Object.values(HOLDERS).map((x) =>
      `<button class="fee-h${holder === x.key ? " on" : ""}" data-h="${x.key}"><b>${pick(x.label)}</b><i>${pick(x.sub)}</i></button>`).join("");
    el("feeCaps").innerHTML = `
      <div class="cap-grid">
        <div class="cap-cell big"><span>${fa ? "انتقال غیرحضوری (همراه‌بانک و اینترنت‌بانک)" : "Remote transfers (mobile & internet banking)"}</span><b>${pick(h.onlineLabel)} <i>${fa ? "تومان در روز" : "tomans / day"}</i></b><i class="cap-sub">${fa ? "سقف ماهانه" : "Monthly cap"}: ${pick(h.month)} ${toman()}</i></div>
        <div class="cap-cell"><span>${fa ? "آستانهٔ ارائهٔ سند" : "Document threshold"}</span><b>${pick(h.docLabel)} <i>${toman()}</i></b><i class="cap-sub">${fa ? "برای مبالغ بیشتر، ارائهٔ اسناد مثبته لازم است" : "Above this, supporting documents are required"}</i></div>
        <div class="cap-cell"><span>${fa ? "خرید کارتی" : "Card purchase"}</span><b>${fa ? "۴۰۰ میلیون" : "400M"} <i>${fa ? "تومان در روز" : "tomans / day"}</i></b><i class="cap-sub">${fa ? "کارت‌خوان فروشگاهی و خرید آنلاین" : "Store POS and online purchases"}</i></div>
        <div class="cap-cell"><span>${fa ? "پل با شمارهٔ شبا" : "Pol by SHEBA"}</span><b>${fa ? "۱۰۰ میلیون" : "100M"} <i>${toman()}</i></b><i class="cap-sub">${fa ? "سقف روزانهٔ انتقال لحظه‌ای؛ حضوری و غیرحضوری" : "Daily instant-transfer cap; in person or remote"}</i></div>
        <div class="cap-cell"><span>${fa ? "کارت‌به‌کارت" : "Card-to-card"}</span><b>${fa ? "۱۵ میلیون" : "15M"} <i>${fa ? "تومان در روز" : "tomans / day"}</i></b><i class="cap-sub">${fa ? "سقف اعلام‌شده برای انتقال کارتی" : "Stated cap for card transfers"}</i></div>
      </div>
      <p class="cap-note">📌 ${fa
        ? "کارمزد و سقفِ خودِ سامانه‌ها ثابت است؛ نوعِ حساب فقط سقفِ تجمیعیِ انتقالِ غیرحضوری را تغییر می‌دهد. انتقال حضوریِ شعبه (ساتنا/پایا/پل) علاوه بر نرخ همان خدمت ۴٬۰۰۰ تومان جداگانه دارد."
        : "System fees and caps are fixed; the account type only changes the aggregate remote-transfer cap. In-branch transfers (SATNA/PAYA/Pol) carry an extra 4,000 tomans on top of the service rate."}</p>`;
  }

  function renderFixed() {
    el("feeFixed").innerHTML = FIXED.map((f) =>
      `<div class="fx-item"><span class="fx-ic">${f.icon}</span><div><b>${pick(f.name)}</b><div class="fx-fee">${pick(f.fee)}</div><i>${pick(f.extra)}</i></div></div>`).join("");
  }

  function renderServices() {
    const fa = getLang() === "fa";
    const list = SERVICES
      .map((s, i) => ({ i: i + 1, name: fa ? s[0] : s[1], cat: CATS[s[2]], dep: s[3], fee: fa ? s[4] : s[5] }))
      .filter((s) => (svcFilter === "all" ? true : svcFilter === "fixed" ? !s.dep : s.dep))
      .filter((s) => {
        if (!svcQuery) return true;
        const q = svcQuery.toLowerCase();
        const src = SERVICES[s.i - 1];
        return src[0].includes(svcQuery) || src[1].toLowerCase().includes(q) || String(s.i) === EN(svcQuery).trim();
      });
    el("feeSvcCount").textContent = fa
      ? `نمایش ${D(list.length)} ردیف از ${D(SERVICES.length)} خدمت`
      : `Showing ${D(list.length)} of ${D(SERVICES.length)} services`;
    el("feeSvcBody").innerHTML = list.length
      ? list.map((s) => `<tr><td>${D(s.i)}</td><td>${s.name}</td><td><span class="sv-cat">${pick(s.cat)}</span></td><td>${s.dep ? `<span class="sv-dep">${fa ? "وابسته به مبلغ" : "amount-dependent"}</span>` : `<span class="sv-fix">${fa ? "ثابت" : "fixed"}</span>`}</td><td class="sv-fee">${s.fee}</td></tr>`).join("")
      : `<tr><td colspan="5" class="sv-empty">${fa ? "موردی یافت نشد." : "Nothing found."}</td></tr>`;
  }

  function renderChanges() {
    const fa = getLang() === "fa";
    const row = (r) => `<tr><td>${pick(r[0])}</td><td>${pick(r[1])}</td><td><b>${pick(r[2])}</b></td><td class="ch-up">${pick(r[3])}</td></tr>`;
    el("feeChanges").innerHTML = `
      <div class="ch-cols">
        <div>
          <h3>📈 ${fa ? "تغییر تعرفه" : "Tariff changes"}</h3>
          <p class="ch-sub">${fa ? "درصدِ فرمولِ پایا، ساتنا و پل ثابت مانده؛ افزایشِ اصلی در کف و سقفِ کارمزدها رخ داده است." : "The PAYA, SATNA and Pol percentages are unchanged; the main increases hit the floors and caps."}</p>
          <table class="ch-tbl"><thead><tr><th>${fa ? "خدمت" : "Service"}</th><th>۱۴۰۴</th><th>۱۴۰۵</th><th>${fa ? "تغییر" : "Change"}</th></tr></thead>
          <tbody>${TARIFF_CHANGES.map(row).join("")}</tbody></table>
        </div>
        <div>
          <h3>📊 ${fa ? "تغییر سقف" : "Cap changes"}</h3>
          <p class="ch-sub">${fa ? "مقایسهٔ مستقیمِ سقف‌های اعلام‌شده در ۱۴۰۴ با سقف‌های جاری ۱۴۰۵." : "Direct comparison of the 1404 caps with the current 1405 caps."}</p>
          <table class="ch-tbl"><thead><tr><th>${fa ? "خدمت" : "Service"}</th><th>۱۴۰۴</th><th>۱۴۰۵</th><th>${fa ? "تغییر" : "Change"}</th></tr></thead>
          <tbody>${CAP_CHANGES.map(row).join("")}</tbody></table>
        </div>
      </div>`;
  }

  /* — رویدادها — */
  root.addEventListener("click", (e) => {
    const m = e.target.closest("[data-m]");
    if (m) { method = METHODS.find((x) => x.k === m.dataset.m); render(); return; }
    const h = e.target.closest("[data-h]");
    if (h) { holder = h.dataset.h; renderCaps(); return; }
    const q = e.target.closest("[data-q]");
    if (q) { amount = +q.dataset.q; render(); return; }
    const f = e.target.closest("[data-f]");
    if (f) {
      svcFilter = f.dataset.f;
      root.querySelectorAll("[data-f]").forEach((b) => b.classList.toggle("on", b === f));
      renderServices();
    }
  });
  el("feeAmount").addEventListener("input", (e) => {
    // v0.7.5: تایپِ زنده با ارقامِ زبانِ جاری + جداکنندهٔ ۳رقمی برای خواناییِ مبلغ
    const raw = EN(e.target.value).replace(/[^\d]/g, "");
    amount = parseInt(raw || "0", 10);
    e.target.value = raw ? group3(raw) : "";
    el("feeSlider").value = Math.min(Math.max(amount, method.min), method.max);
    renderResult();
    renderCompare();
  });
  el("feeAmount").addEventListener("blur", () => { el("feeAmount").value = fmt(amount); });
  el("feeSlider").addEventListener("input", (e) => {
    amount = +e.target.value;
    el("feeAmount").value = fmt(amount);
    renderResult();
    renderCompare();
  });
  el("feeSvcSearch").addEventListener("input", (e) => { svcQuery = e.target.value.trim(); renderServices(); });

  document.addEventListener("calendi:lang", render);
  render();
}
