# Calendi JSON API

لایهٔ `calendi-core::api` یک API JSON مشترک ارائه می‌کند که از WASM (وب) و JNI
(اندروید) با همان شکل فراخوانی می‌شود. همهٔ کلیدهای درخواست **snake_case** هستند و
برچسب درخواست با کلید `t` مشخص می‌شود. خطاها به‌صورت `{"error": "..."}`.

## درخواست‌ها

### `month` — شبکهٔ یک ماه

```json
{ "t": "month", "cal": "jalali", "y": 1405, "m": 9, "hijri_offset": 0, "today_jdn": 2461396 }
```

`cal`: `"jalali"` | `"greg"` | `"hijri"` (مستعلاً: shamsi/miladi/qamari/solar/…).
پاسخ: نام ماه، سال حیوانی، فصل، شمار تعطیلات ماه، پرچم‌های کبیسه و آرایهٔ
`weeks` (هفته‌ها از **شنبه** شروع می‌شوند؛ هر هفته ۷ سلول؛ روزهای ماه‌های مجاور با
`other: true`).

هر سلول:

```json
{
  "jdn": 2461396,
  "jalali": { "y": 1405, "m": 9, "d": 30 },
  "greg":   { "y": 2026, "m": 12, "d": 21 },
  "hijri":  { "y": 1448, "m": 7, "d": 11 },
  "weekday": 2,
  "friday": false, "today": true, "holiday": false, "other": false,
  "occ": [ { "fa": "شب یلدا؛ شب چله", "en": "Yalda Night", "kind": "cultural", "computed": false } ],
  "titleFa": "دوشنبه ۳۰ آذر ۱۴۰۵",
  "titleEn": "Monday, 21 December 2026",
  "animalFa": "اسب", "animalEn": "Horse",
  "seasonFa": "پاییز", "seasonEn": "Autumn"
}
```

`weekday`: ۰ = شنبه … ۶ = جمعه. `kind` مناسبت: `official | religious | national |
cultural | world | memorial` (فقط `official` تعطیل رسمی است). `computed: true` یعنی
مناسبتِ قاعده‌محور (مثل جمعهٔ آخر رمضان).

### `day` — جزئیات یک روز با JDN

```json
{ "t": "day", "jdn": 2461396, "hijri_offset": 0, "today_jdn": 2461396 }
```

### `convert` — تبدیل تاریخ

```json
{ "t": "convert", "cal": "greg", "y": 2026, "m": 12, "d": 21, "hijri_offset": 0 }
```

پاسخ همان ساختار سلول روز است (شامل هر سه تقویم + `jdn`).

### `prayer` — اوقات شرعی

```json
{ "t": "prayer", "jdn": 2461396, "lat": 35.6892, "lng": 51.389, "tz": 3.5, "convention": "tehran" }
```

`convention`: `tehran` (پیش‌فرض) | `mwl` | `isna` | `karachi` | `egypt` | `makkah`.
پاسخ: ساعت اعشاری و قالب `HH:MM` برای هر وقت (`fajr`, `sunrise`, `dhuhr`, `asr`,
`sunset`, `maghrib`, `isha`, `midnight`) مثل `"fajrFmt": "04:44"`. در عرض‌های خیلی
بالا ممکن است `null` شود.

### `qibla` — قبله

```json
{ "t": "qibla", "lat": 35.6892, "lng": 51.389 }
// → { "bearing": 218.3, "distanceKm": 1943.9 }
```

### `search` — جست‌وجوی مناسبت

```json
{ "t": "search", "q": "نوروز" }
```

### `cities` — شهرهای پیش‌فرض

```json
{ "t": "cities" }
```

## یادداشت‌ها

- `hijri_offset` (−۲ تا +۲) تقویم قمری جدولی را با رؤیت هلال کشور شما هم‌راستا می‌کند.
- همهٔ توابع هسته **خالص** (pure) هستند و «امروز» را فراخواننده تزریق می‌کند؛
  به همین دلیل تست‌ها کاملاً تعیین‌پذیرند.
