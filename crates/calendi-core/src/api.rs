//! لایهٔ API مشترک کلندی: یک درخواست JSON → یک پاسخ JSON.
//!
//! همین لایه از سوی WASM (وب) و JNI (اندروید) فراخوانی می‌شود تا رفتار هر دو
//! پلتفرم همیشه یکسان باشد. کلیدهای درخواست snake_case هستند؛ برچسب درخواست
//! با کلید `"t"` مشخص می‌شود.

use serde::Deserialize;
use serde_json::{json, Value};

use crate::events::{self, CalKind, OccasionKind};
use crate::names::*;
use crate::{cities, gregorian, hijri, jalali, prayer, qibla};

/// بیشینهٔ نتیجهٔ جست‌وجو
const SEARCH_LIMIT: usize = 40;

#[derive(Deserialize, Debug)]
#[serde(tag = "t", rename_all = "camelCase")]
enum Request {
    /// شبکهٔ یک ماه: هفته‌ها از شنبه شروع می‌شوند
    Month {
        cal: String,
        y: i32,
        m: i32,
        #[serde(default)]
        hijri_offset: i32,
        #[serde(default)]
        today_jdn: Option<i64>,
    },
    /// جزئیات یک روز مشخص با JDN
    Day {
        jdn: i64,
        #[serde(default)]
        hijri_offset: i32,
        #[serde(default)]
        today_jdn: Option<i64>,
    },
    /// تبدیل تاریخ هر تقویم به هر سه تقویم
    Convert {
        cal: String,
        y: i32,
        m: i32,
        d: i32,
        #[serde(default)]
        hijri_offset: i32,
        #[serde(default)]
        today_jdn: Option<i64>,
    },
    /// اوقات شرعی
    Prayer {
        jdn: i64,
        lat: f64,
        lng: f64,
        #[serde(default)]
        tz: f64,
        #[serde(default)]
        convention: String,
    },
    /// قبله
    Qibla { lat: f64, lng: f64 },
    /// جست‌وجوی مناسبت
    Search { q: String },
    /// شهرها
    Cities,
}

#[derive(Clone, Copy, PartialEq)]
enum Cal {
    Jalali,
    Greg,
    Hijri,
}

fn parse_cal(s: &str) -> Option<Cal> {
    match s.to_lowercase().as_str() {
        "jalali" | "j" | "shamsi" | "solar" | "persian" => Some(Cal::Jalali),
        "greg" | "gregorian" | "miladi" | "g" => Some(Cal::Greg),
        "hijri" | "lunar" | "qamari" | "h" => Some(Cal::Hijri),
        _ => None,
    }
}

impl Cal {
    fn name(self) -> &'static str {
        match self {
            Cal::Jalali => "jalali",
            Cal::Greg => "greg",
            Cal::Hijri => "hijri",
        }
    }
}

fn err(msg: &str) -> Value {
    json!({ "error": msg })
}

fn occasion_value(o: &events::DayOccasion) -> Value {
    json!({ "fa": o.fa, "en": o.en, "kind": kind_str(o.kind), "computed": o.computed })
}

fn kind_str(k: OccasionKind) -> &'static str {
    match k {
        OccasionKind::Official => "official",
        OccasionKind::Religious => "religious",
        OccasionKind::National => "national",
        OccasionKind::Cultural => "cultural",
        OccasionKind::World => "world",
        OccasionKind::Memorial => "memorial",
    }
}

/// اطلاعات کامل یک روز (هر سه تقویم + مناسبت‌ها)
fn day_value(jdn: i64, hijri_offset: i32, today_jdn: Option<i64>, other: bool) -> Value {
    let j = jalali::from_jdn(jdn);
    let g = gregorian::from_jdn(jdn);
    let h = hijri::from_jdn(jdn + hijri_offset as i64);
    let wd = events::weekday(jdn);
    let occ = events::occasions_for_jdn(jdn, hijri_offset);
    let holiday = occ.iter().any(|o| o.kind.is_holiday());

    let title_fa = format!(
        "{} {} {} {}",
        WEEKDAYS_FA[wd],
        to_persian_digits(&j.day.to_string()),
        JALALI_MONTHS_FA[(j.month - 1) as usize],
        to_persian_digits(&j.year.to_string()),
    );
    let title_en = format!(
        "{}, {} {} {}",
        WEEKDAYS_EN[wd],
        g.day,
        GREGORIAN_MONTHS_EN[(g.month - 1) as usize],
        g.year
    );
    // ترتیبِ درستِ تاریخِ هجری در فارسی: «۱۳ رجب ۱۴۴۸» (روز، ماه، سال)
    let hijri_fa = format!(
        "{} {} {}",
        to_persian_digits(&h.day.to_string()),
        HIJRI_MONTHS_FA[(h.month - 1) as usize],
        to_persian_digits(&h.year.to_string())
    );

    let animal = animal_year(j.year);
    json!({
        "jdn": jdn,
        "jalali": { "y": j.year, "m": j.month, "d": j.day },
        "greg": { "y": g.year, "m": g.month, "d": g.day },
        "hijri": { "y": h.year, "m": h.month, "d": h.day },
        "weekday": wd,
        "friday": wd == 6,
        "today": today_jdn == Some(jdn),
        "holiday": holiday,
        "other": other,
        "occ": occ.iter().map(occasion_value).collect::<Vec<_>>(),
        "titleFa": title_fa,
        "titleEn": title_en,
        "hijriFa": hijri_fa,
        "animalFa": ANIMAL_YEARS_FA[animal],
        "animalEn": ANIMAL_YEARS_EN[animal],
        "seasonFa": SEASONS_FA[season_of_jalali_month(j.month).unwrap_or(0)],
        "seasonEn": SEASONS_EN[season_of_jalali_month(j.month).unwrap_or(0)],
    })
}

fn month_value(cal: Cal, y: i32, m: i32, hijri_offset: i32, today_jdn: Option<i64>) -> Value {
    if !(1..=12).contains(&m) {
        return err("month must be 1..=12");
    }
    let m = m as u32;

    let (first, len, year_label) = match cal {
        Cal::Jalali => match (jalali::to_jdn(y, m, 1), jalali::days_in_month(y, m)) {
            (Some(f), l) if l > 0 => (f, l as i64, to_persian_digits(&y.to_string())),
            _ => return err("invalid Jalali year"),
        },
        Cal::Greg => match (gregorian::to_jdn(y, m, 1), gregorian::days_in_month(y, m)) {
            (Some(f), l) if l > 0 => (f, l as i64, y.to_string()),
            _ => return err("invalid Gregorian date"),
        },
        Cal::Hijri => match (hijri::to_jdn(y, m, 1), hijri::days_in_month(y, m)) {
            (Some(f), l) if l > 0 => (f, l as i64, to_persian_digits(&y.to_string())),
            _ => return err("invalid Hijri year"),
        },
    };

    // هفته‌ها از شنبه (اندیس ۰) آغاز می‌شوند؛ روزهای ماه‌های مجاور هم نمایش داده
    // می‌شوند تا شبکه کامل بماند.
    let grid_start = first - events::weekday(first) as i64;
    let need = events::weekday(first) as i64 + len;
    let weeks_count = (need + 6) / 7;

    let mut weeks: Vec<Vec<Value>> = Vec::new();
    let mut holidays_count = 0u32;
    for w in 0..weeks_count {
        let mut row = Vec::with_capacity(7);
        for i in 0..7 {
            let jdn = grid_start + w * 7 + i;
            let other = jdn < first || jdn >= first + len;
            let v = day_value(jdn, hijri_offset, today_jdn, other);
            if !other && v["holiday"].as_bool().unwrap_or(false) {
                holidays_count += 1;
            }
            row.push(v);
        }
        weeks.push(row);
    }

    let j = jalali::from_jdn(first);
    let g = gregorian::from_jdn(first);
    let h = hijri::from_jdn(first + hijri_offset as i64);

    let (month_fa, month_en) = match cal {
        Cal::Jalali => (
            JALALI_MONTHS_FA[(m - 1) as usize],
            JALALI_MONTHS_EN[(m - 1) as usize],
        ),
        Cal::Greg => (
            GREGORIAN_MONTHS_FA[(m - 1) as usize],
            GREGORIAN_MONTHS_EN[(m - 1) as usize],
        ),
        Cal::Hijri => (
            HIJRI_MONTHS_FA[(m - 1) as usize],
            HIJRI_MONTHS_EN[(m - 1) as usize],
        ),
    };

    let animal = animal_year(j.year);
    json!({
        "cal": cal.name(),
        "y": y,
        "m": m,
        "firstJdn": first,
        "monthNameFa": month_fa,
        "monthNameEn": month_en,
        "yearLabel": year_label,
        "weeks": weeks,
        "holidaysCount": holidays_count,
        "animalFa": ANIMAL_YEARS_FA[animal],
        "animalEn": ANIMAL_YEARS_EN[animal],
        "seasonFa": SEASONS_FA[season_of_jalali_month(j.month).unwrap_or(0)],
        "seasonEn": SEASONS_EN[season_of_jalali_month(j.month).unwrap_or(0)],
        "leap": {
            "jalali": jalali::is_leap_year(j.year),
            "greg": gregorian::is_leap_year(g.year),
            "hijri": hijri::is_leap_year(h.year),
        },
        "gregRange": { "y": g.year, "m": g.month, "d": g.day },
        "hijriYear": h.year,
    })
}

fn prayer_value(jdn: i64, lat: f64, lng: f64, tz: f64, convention: &str) -> Value {
    let conv = match convention.to_lowercase().as_str() {
        "mwl" => prayer::Convention::Mwl,
        "isna" => prayer::Convention::Isna,
        "karachi" => prayer::Convention::Karachi,
        "egypt" => prayer::Convention::Egypt,
        "makkah" | "mecca" => prayer::Convention::Makkah,
        _ => prayer::Convention::Tehran,
    };
    let t = prayer::compute(jdn, lat, lng, tz, conv);
    json!({
        "convention": convention,
        "fajr": t.fajr, "fajrFmt": prayer::format_time(t.fajr),
        "sunrise": t.sunrise, "sunriseFmt": prayer::format_time(t.sunrise),
        "dhuhr": t.dhuhr, "dhuhrFmt": prayer::format_time(t.dhuhr),
        "asr": t.asr, "asrFmt": prayer::format_time(t.asr),
        "sunset": t.sunset, "sunsetFmt": prayer::format_time(t.sunset),
        "maghrib": t.maghrib, "maghribFmt": prayer::format_time(t.maghrib),
        "isha": t.isha, "ishaFmt": prayer::format_time(t.isha),
        "midnight": t.midnight, "midnightFmt": prayer::format_time(t.midnight),
    })
}

fn search_value(q: &str) -> Value {
    let results: Vec<Value> = events::search(q, SEARCH_LIMIT)
        .iter()
        .map(|e| {
            json!({
                "cal": match e.cal {
                    CalKind::Solar => "solar",
                    CalKind::Lunar => "lunar",
                    CalKind::Greg => "greg",
                },
                "month": e.month,
                "day": e.day,
                "fa": e.fa,
                "en": e.en,
                "kind": kind_str(e.kind),
                "holiday": e.kind.is_holiday(),
            })
        })
        .collect();
    json!({ "results": results })
}

/// پردازش یک درخواست JSON و بازگرداندن پاسخ JSON (به‌صورت رشته).
/// خطاها داخل خود پاسخ با کلید `error` بازگردانده می‌شوند.
pub fn handle(request: &str) -> Result<String, String> {
    let req: Request = serde_json::from_str(request).map_err(|e| format!("bad request: {e}"))?;
    let resp = match req {
        Request::Month {
            cal,
            y,
            m,
            hijri_offset,
            today_jdn,
        } => match parse_cal(&cal) {
            Some(c) => month_value(c, y, m, hijri_offset, today_jdn),
            None => err("unknown calendar"),
        },
        Request::Day {
            jdn,
            hijri_offset,
            today_jdn,
        } => day_value(jdn, hijri_offset, today_jdn, false),
        Request::Convert {
            cal,
            y,
            m,
            d,
            hijri_offset,
            today_jdn,
        } => {
            if !(1..=12).contains(&m) || d < 1 {
                return Ok(err("invalid month/day").to_string());
            }
            let jdn = match parse_cal(&cal) {
                Some(Cal::Jalali) => jalali::to_jdn(y, m as u32, d as u32),
                Some(Cal::Greg) => gregorian::to_jdn(y, m as u32, d as u32),
                Some(Cal::Hijri) => hijri::to_jdn(y, m as u32, d as u32),
                None => return Ok(err("unknown calendar").to_string()),
            };
            match jdn {
                Some(jdn) => day_value(jdn, hijri_offset, today_jdn, false),
                None => err("invalid date"),
            }
        }
        Request::Prayer {
            jdn,
            lat,
            lng,
            tz,
            convention,
        } => prayer_value(jdn, lat, lng, tz, &convention),
        Request::Qibla { lat, lng } => json!({
            "bearing": qibla::qibla_bearing(lat, lng),
            "distanceKm": qibla::kaaba_distance(lat, lng),
        }),
        Request::Search { q } => search_value(&q),
        Request::Cities => json!({ "cities": cities::CITIES }),
    };
    serde_json::to_string(&resp).map_err(|e| e.to_string())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn month_roundtrip() {
        let out =
            handle(r#"{"t":"month","cal":"jalali","y":1405,"m":9,"today_jdn":2461396}"#).unwrap();
        let v: Value = serde_json::from_str(&out).unwrap();
        assert_eq!(v["monthNameFa"], "آذر");
        assert_eq!(v["cal"], "jalali");
        let weeks: Vec<&Vec<Value>> = v["weeks"]
            .as_array()
            .unwrap()
            .iter()
            .filter_map(|w| w.as_array())
            .collect();
        assert!(
            weeks.len() == 5 || weeks.len() == 6,
            "weeks: {}",
            weeks.len()
        );
        assert!(weeks.iter().all(|w| w.len() == 7));
        // امروز (۲۱ دسامبر ۲۰۲۶) = ۳۰ آذر داخل همین ماه
        let found_today = weeks
            .iter()
            .flat_map(|r| r.iter())
            .any(|c| c["today"].as_bool().unwrap_or(false));
        assert!(found_today);
        // اولین سلولِ ماه باید ۱ آذر باشد
        let first_cell = weeks[0]
            .iter()
            .find(|c| !c["other"].as_bool().unwrap())
            .unwrap();
        assert_eq!(first_cell["jalali"]["d"], 1);
    }

    #[test]
    fn convert_today() {
        let out = handle(r#"{"t":"convert","cal":"greg","y":2026,"m":12,"d":21}"#).unwrap();
        let v: Value = serde_json::from_str(&out).unwrap();
        assert_eq!(v["jalali"]["y"], 1405);
        assert_eq!(v["jalali"]["m"], 9);
        assert_eq!(v["jalali"]["d"], 30);
        assert_eq!(v["weekday"], 2);
        // شب یلدا نباید باشد (۳۰ آذر است؛ ولی خودش مناسبت دارد؟ ۳۰ آذر = شب یلدا ✓)
        assert!(v["titleFa"].as_str().unwrap().contains("دوشنبه"));
    }

    #[test]
    fn invalid_returns_error() {
        let out = handle(r#"{"t":"convert","cal":"jalali","y":1404,"m":12,"d":30}"#).unwrap();
        let v: Value = serde_json::from_str(&out).unwrap();
        assert!(v["error"].is_string());
    }

    #[test]
    fn prayer_and_qibla() {
        let out = handle(
            r#"{"t":"prayer","jdn":2460390,"lat":35.6892,"lng":51.389,"tz":3.5,"convention":"tehran"}"#,
        )
        .unwrap();
        let v: Value = serde_json::from_str(&out).unwrap();
        assert!(v["dhuhrFmt"].as_str().unwrap().starts_with("12:"));
        let out = handle(r#"{"t":"qibla","lat":35.6892,"lng":51.389}"#).unwrap();
        let v: Value = serde_json::from_str(&out).unwrap();
        assert!((v["bearing"].as_f64().unwrap() - 218.3).abs() < 3.0);
    }

    #[test]
    fn search_api() {
        let out = handle(r#"{"t":"search","q":"نوروز"}"#).unwrap();
        let v: Value = serde_json::from_str(&out).unwrap();
        assert!(!v["results"].as_array().unwrap().is_empty());
    }

    #[test]
    fn cities_api() {
        let out = handle(r#"{"t":"cities"}"#).unwrap();
        let v: Value = serde_json::from_str(&out).unwrap();
        assert!(v["cities"].as_array().unwrap().len() >= 28);
    }

    #[test]
    fn hijri_offset_shifts() {
        let base: Value =
            serde_json::from_str(&handle(r#"{"t":"day","jdn":2461396}"#).unwrap()).unwrap();
        let shifted: Value =
            serde_json::from_str(&handle(r#"{"t":"day","jdn":2461396,"hijri_offset":1}"#).unwrap())
                .unwrap();
        assert_ne!(base["hijri"]["d"], shifted["hijri"]["d"]);
    }
}
