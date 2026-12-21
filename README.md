<div dir="rtl">

<img src=".github/assets/banner.png" alt="کلندی — تقویمِ فارسیِ دقیق" width="880"/>

# ☀️ کلندی — تقویمِ فارسیِ دقیق

[![CI](https://github.com/CalendyAPP/calendi/actions/workflows/ci.yml/badge.svg)](https://github.com/CalendyAPP/calendi/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/CalendyAPP/calendi?color=38C8B6&label=release)](https://github.com/CalendyAPP/calendi/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-D9A54F.svg)](LICENSE)
[![Live](https://img.shields.io/badge/%D9%86%D8%B3%D8%AE%D9%87%D9%94_%D8%B2%D9%86%D8%AF%D9%87-live-38C8B6?logo=githubpages)](https://calendi.ir)
[![Rust](https://img.shields.io/badge/core-Rust%20%F0%9F%A6%80-dea584?logo=rust)](crates/calendi-core)
[![Android](https://img.shields.io/badge/Android-3DDC84?logo=android&logoColor=white)](android/README.md)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-7FA8C9.svg)](CONTRIBUTING.md)

**یک هستهٔ Rust، همه‌جا یکسان: وب و اندروید — رایگان، آفلاین و متن‌باز.**

کلندی یک تقویم فارسی کامل است که موتور محاسباتی آن یک‌بار در **Rust** نوشته شده و به
**WebAssembly** (وب) و **JNI** (اندروید) کامپایل می‌شود؛ یعنی تبدیل تاریخ، مناسبت‌ها، اوقات شرعی
و قبله در موبایل و مرورگر **دقیقاً یک عدد** برمی‌گردانند — بدون سرور، بدون تبلیغ، بدون ردیابی.

| | |
| --- | --- |
| 🌐 **نسخهٔ زنده** | **[calendi.ir](https://calendi.ir)** ← (روی GitHub Pages میزبانی می‌شود) |
| 📦 **آخرین نسخه** | [Releases](https://github.com/CalendyAPP/calendi/releases/latest) — APK اندروید + سورس |
| 📖 **مستندات API** | [`docs/API.md`](docs/API.md) — API مشترک JSON |
| 🎨 **هویت برند** | [`brand/BRAND.md`](brand/BRAND.md) · نشان و پالت «شبِ اسطرلاب» |

## ✨ امکانات

| | قابلیت | جزئیات |
| --- | --- | --- |
| 📅 | **سه تقویم هم‌زمان** | هجری شمسی (جلالی)، میلادی و هجری قمری — هرکدام به‌عنوان نمای اصلی |
| 🎉 | **۹۸+ مناسبت** | تعطیلات رسمی، مناسبت‌های ملی/مذهبی/فرهنگی + قمری‌های محاسبه‌شده (قدس در جمعهٔ آخر رمضان، عاشورا، فطر، قربان، …) |
| 🕌 | **اوقات شرعی نجومی** | ۲۹ شهر ایران + مختصات دلخواه؛ ۷ قرارداد: **تهران**، MWL، ISNA، کراچی، مصر، ام‌القرا و جعفری |
| 🧲 | **قبله‌نما** | زاویه و فاصلهٔ دقیق تا کعبه (کرهٔ زمین) + قطب‌نمای زندهٔ دستگاه |
| 🔁 | **تبدیل تاریخ** | دوسویه بین هر سه تقویم + عدد روز ژولینی + ماشین‌حساب فاصلهٔ دو تاریخ |
| 🐾 | **غیره** | چرخهٔ ۱۲ سال حیوانی، فصل‌ها، سال کبیسه، سال نو قمری |
| 🌓 | **دوزبانهٔ کامل** | فارسی/انگلیسی با RTL/LTR، ارقام فارسی، تم تیره/روشن، فونت‌های شبنم/لاله‌زار/گلزار (نستعلیق ابیات) |
| 📴 | **PWA آفلاین** | نصب روی موبایل/دسکتاپ، کارکرد کامل بدون اینترنت (Service Worker) |
| 📝 | **یادداشت و اشتراک** | یادداشت شخصی روزها با تکرار سالانه + لینک اشتراک هر روز |
| 🔧 | **تنظیم قمری** | جابه‌جایی ±۲ روز برای هم‌راستایی با رؤیت هلال کشور شما |
| 📖 | **پنج منبع ادبیِ روز** | هر روز: داستانِ شاهنامه (۳۴ داستان) + غزلِ حافظ (۱–۴۰) + شعرِ خیام/سعدی/شهریار — با تصویر مینیاتوری، خوانندهٔ کامل و فهرستِ جست‌وجوپذیر |
| 🎲 | **بازی‌های محلی** | منچ چهارنفره (شما + ۳ کامپیوتر) و مار و پله (شما vs کامپیوتر) — کاملاً آفلاین |
| 🍂 | **نوار فصلی** | تصویر تزئینی هر فصل بالای تقویم، به سبک time.ir |

## 📸 نمای اپ

| تقویم ماه (تیره) | تبدیل تاریخ |
| :---: | :---: |
| <img src=".github/assets/app-calendar-fa.png" width="420" alt="تقویم ماه کلندی"/> | <img src=".github/assets/app-convert-fa.png" width="420" alt="تبدیل تاریخ"/> |
| **اوقات شرعی** | **قبله‌نما** |
| <img src=".github/assets/app-prayer-fa.png" width="420" alt="اوقات شرعی"/> | <img src=".github/assets/app-qibla-fa.png" width="420" alt="قبله‌نما"/> |

<img src=".github/assets/app-calendar-en-light.png" width="560" alt="English light theme"/>

<img src=".github/assets/app-literature-fa.png" width="560" alt="بخش ادبیات — پنج منبع"/>

<img src=".github/assets/app-games-fa.png" width="560" alt="بازی‌های کلندی — منچ و مارپله"/>

<div dir="rtl">

تم روشن + رابط انگلیسی (LTR) — همهٔ متن‌ها، ارقام و جهت‌ها با یک کلیک عوض می‌شوند.

## 🧠 معماری — یک هسته، دو رابط

```mermaid
graph LR
  subgraph frontends[" "]
    direction LR
    W["🌐 وب — PWA<br/>JS خالص (بدون فریم‌ورک)"]
    A["📱 اندروید<br/>Kotlin + Jetpack Compose"]
  end
  subgraph core[" "]
    C["🦀 calendi-core (Rust)<br/>جلالی · میلادی · قمری · مناسبت‌ها<br/>اوقات شرعی · قبله · API JSON"]
  end
  W -- "WASM — calendi-wasm" --> C
  A -- "JNI — calendi-jni" --> C
  C -.-> P["⬆️ GitHub Pages<br/>(هر push به main)"]
  C -.-> R["📦 Releases<br/>(هر تگ v*) → APK"]
  style C fill:#14202E,stroke:#38C8B6,color:#F5F2EA
  style W fill:#14202E,stroke:#7FA8C9,color:#F5F2EA
  style A fill:#14202E,stroke:#3DDC84,color:#F5F2EA
  style P fill:#14202E,stroke:#D9A54F,color:#F5F2EA
  style R fill:#14202E,stroke:#D9A54F,color:#F5F2EA
```

<div dir="rtl">

| Crate | نقش |
| --- | --- |
| [`calendi-core`](crates/calendi-core) | تمام منطق: خالص، بدون وابستگی به زمان سیستم، **۴۱ تست خودکار** |
| [`calendi-wasm`](crates/calendi-wasm) | باندینگ WebAssembly (خروجی ~۱۸۸KB) — از پیش ساخته و کامیت‌شده در `web/pkg` |
| [`calendi-jni`](crates/calendi-jni) | باندینگ JNI — کتابخانهٔ `libcalendi.so` برای اندروید |

## 📊 کلندی در یک نگاه

| معیار | مقدار |
| --- | --- |
| تست‌های خودکار هسته | **۴۱** ✅ |
| مناسبت‌های ثابت + محاسبه‌شده | ۹۸ + قمری‌های پویا |
| شهرهای آمادهٔ اوقات شرعی | ۲۹ |
| قراردادهای اوقات شرعی | ۷ |
| حجم WASM (فشرده‌نشده) | ~۱۸۸ KB |
| وابستگی‌های جاوااسکریپت وب | **صفر** (بدون فریم‌ورک) |
| تبلیغ / ردیابی / سرور | **هیچ‌کدام** |

## 🚀 شروع سریع

**کاربر عادی:** مستقیم به [calendi.ir](https://calendi.ir) بروید — یا از
[Releases](https://github.com/CalendyAPP/calendi/releases/latest) فایل `calendi-debug.apk` را
دانلود و نصب کنید (اندروید ۸+).

**توسعه‌دهنده (وب):**

```bash
git clone https://github.com/CalendyAPP/calendi.git && cd calendi
# WASM از پیش ساخته شده؛ فقط اجرا:
cd web && python3 -m http.server 8000   # → http://localhost:8000

# بازسازی هسته (پیش‌نیاز: Rust + wasm-pack):
wasm-pack build crates/calendi-wasm --target web --out-dir ../../web/pkg --release
```

**توسعه‌دهنده (اندروید):**

```bash
# پیش‌نیاز: Android SDK، JDK 17 و cargo-ndk
cargo ndk -t arm64-v8a -t armeabi-v7a -o android/app/src/main/jniLibs build --release -p calendi-jni
cd android && ./gradlew assembleDebug
```

راهنمای کامل ساخت، امضا و انتشار در کافه‌بازار: [android/README.md](android/README.md) ·
راهنمای انتشار: [docs/PUBLISH.md](docs/PUBLISH.md)

## 🔌 API مشترک JSON

یک تابع `handle()` برای همه‌چیز — از JS یا Kotlin:

```json
{ "method": "month", "cal": "jalali", "y": 1405, "m": 9 }
```

```json
{
  "title": "آذر ۱۴۰۵",
  "weekdays": [...],
  "days": [
    { "jdn": 2461367, "jalali": [1405, 9, 1], "weekday": 3,
      "occasions": [{ "name": "روز ارتش", "kind": "national" }] }
  ]
}
```

متدها: `month` · `day` · `convert` · `prayer` · `qibla` · `search` — مستند کامل:
[docs/API.md](docs/API.md)

## 🎯 دقت داده‌ها

- **هجری شمسی:** الگوریتم چرخهٔ ۳۳ ساله (پورت jalaali-js)؛ برای ۱۱۷۸ تا ۱۶۳۳ ش با تقویم رسمی
  ایران کاملاً هم‌خوان و تا ۳۱۷۷ ش هم‌خوانی نجومی.
- **هجری قمری:** تقویم جدولی (ریاضی)؛ تقویم رسمی بر پایهٔ رؤیت هلال است و ممکن است ±۱ تا ۲ روز
  اختلاف داشته باشد — با «تنظیم تقویم قمری» در تنظیمات اصلاح کنید.
- **اوقات شرعی:** معادلات استاندارد موقعیت خورشید (میل و معادلهٔ زمان) — دقت در حد ثانیه.
- **مناسبت‌ها:** گردآوری‌شده از فهرست تعطیلات رسمی و تقویم‌های معتبر ایران؛ اصلاح از طریق
  Pull Request استقبال می‌شود.

## 🗺️ نقشهٔ راه

- [ ] لحظهٔ تحویل سال (اعتدال بهاری دقیق)
- [ ] ویجت صفحهٔ اصلی اندروید
- [ ] یادآور اوقات شرعی و مناسبت‌ها (نوتیفیکیشن)
- [ ] تقویم قمری Umm al-Qura به‌عنوان گزینه
- [ ] خروجی ICS برای مناسبت‌ها
- [ ] زبان‌های بیشتر (عربی، کردی، …)

## 🤝 مشارکت

[`CONTRIBUTING.md`](CONTRIBUTING.md) را ببینید — اصلاح مناسبت‌ها در
[`crates/calendi-core/src/events.rs`](crates/calendi-core/src/events.rs) همیشه خوش‌آمد است.

## 📄 مجوز

[MIT](LICENSE) © ۲۰۲۶ Calendi Contributors — فونت [Vazirmatn](web/fonts/OFL.txt) با مجوز SIL OFL 1.1.

---
🌐 **calendi.ir** · `calendy.ir` → ریدایرکت محافظ

</div>
</div>

# Calendi — The precise Persian calendar

A complete Persian calendar platform with a **single Rust core** compiled to
**WebAssembly** (web PWA) and **JNI** (Android), so date conversion, occasions,
prayer times and Qibla return **identical results everywhere** — no server, no ads,
no tracking. Free and open source (MIT).

- Three calendars: Jalali (Persian solar), Gregorian, Hijri lunar — switchable primary view
- 98+ occasions incl. computed lunar holidays; official Iranian holidays
- Astronomical prayer times for 29 cities + any coordinates (7 conventions)
- Qibla compass with great-circle distance to the Kaaba
- Date converter + Julian Day Number + date-diff calculator
- Bilingual fa/en UI (full RTL/LTR), dark/light themes, Vazirmatn font
- Offline-installable PWA; Kotlin + Compose Android app

**Live:** https://calendi.ir · **Docs:** [`docs/API.md`](docs/API.md) ·
**Android guide:** [`android/README.md`](android/README.md)
