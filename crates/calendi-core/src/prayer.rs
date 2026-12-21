//! محاسبهٔ اوقات شرعی (اذان) بر پایهٔ نجوم موقعیت خورشید.
//!
//! معادلات استاندارد موقعیت خورشید (میانهٔ شبکانهٔ NOAA/PrayTimes) همراه با
//! «قراردادهای» زاویه‌ای رایج. زمان‌ها به ساعت محلی (اعشاری) بازگردانده می‌شوند.

/// قراردادهای محاسبهٔ اوقات شرعی
#[derive(Clone, Copy, Debug, PartialEq, serde::Serialize, serde::Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum Convention {
    /// ایران (دانشگاه تهران): فجر ۱۷.۷، مغرب ۴.۵، عشا ۱۴، نیمه‌شب جعفری
    Tehran,
    /// لیگ جهانی اسلامی: فجر ۱۸، عشا ۱۷
    Mwl,
    /// جامعهٔ اسلامی آمریکای شمالی: ۱۵ / ۱۵
    Isna,
    /// دانشگاه علوم اسلامی کراچی: ۱۸ / ۱۸، عصر حنفی
    Karachi,
    /// مرجع عمومی مصر: ۱۹.۵ / ۱۷.۵
    Egypt,
    /// ام‌القرا مکه: عشا ۹۰ دقیقه پس از مغرب
    Makkah,
}

#[derive(Clone, Copy, Debug)]
struct Angles {
    fajr: f64,
    isha: f64,
    /// درجه زیر افق برای مغرب (اگر خاص باشد)
    maghrib: Option<f64>,
    /// دقیقهٔ اضافه پس از غروب (مکه)
    isha_minutes: Option<f64>,
    /// ضریب سایهٔ عصر (۱ استاندارد، ۲ حنفی)
    asr_factor: f64,
    jafari_midnight: bool,
}

impl Convention {
    fn angles(self) -> Angles {
        match self {
            Convention::Tehran => Angles {
                fajr: 17.7,
                isha: 14.0,
                maghrib: Some(4.5),
                isha_minutes: None,
                asr_factor: 1.0,
                jafari_midnight: true,
            },
            Convention::Mwl => Angles {
                fajr: 18.0,
                isha: 17.0,
                maghrib: None,
                isha_minutes: None,
                asr_factor: 1.0,
                jafari_midnight: false,
            },
            Convention::Isna => Angles {
                fajr: 15.0,
                isha: 15.0,
                maghrib: None,
                isha_minutes: None,
                asr_factor: 1.0,
                jafari_midnight: false,
            },
            Convention::Karachi => Angles {
                fajr: 18.0,
                isha: 18.0,
                maghrib: None,
                isha_minutes: None,
                asr_factor: 2.0,
                jafari_midnight: false,
            },
            Convention::Egypt => Angles {
                fajr: 19.5,
                isha: 17.5,
                maghrib: None,
                isha_minutes: None,
                asr_factor: 1.0,
                jafari_midnight: false,
            },
            Convention::Makkah => Angles {
                fajr: 18.5,
                isha: 0.0,
                maghrib: None,
                isha_minutes: Some(90.0),
                asr_factor: 1.0,
                jafari_midnight: false,
            },
        }
    }
}

/// زمان‌های شرعی به ساعت محلی اعشاری (۰ تا ۲۴)؛ NaN یعنی «در این عرض جغرافیایی
/// آن روز محاسبه‌پذیر نیست» (شب‌های قطبی).
#[derive(Clone, Copy, Debug, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PrayerTimes {
    pub fajr: f64,
    pub sunrise: f64,
    pub dhuhr: f64,
    pub asr: f64,
    pub sunset: f64,
    pub maghrib: f64,
    pub isha: f64,
    pub midnight: f64,
}

const DEG: f64 = std::f64::consts::PI / 180.0;

fn fix_angle(a: f64) -> f64 {
    a.rem_euclid(360.0)
}

/// موقعیت خورشید: (میل، معادلهٔ زمان به ساعت)
fn sun_position(jd: f64) -> (f64, f64) {
    let d = jd - 2451545.0;
    let g = fix_angle(357.529 + 0.98560028 * d);
    let q = fix_angle(280.459 + 0.98564736 * d);
    let l = fix_angle(q + 1.915 * (g * DEG).sin() + 0.020 * (2.0 * g * DEG).sin());
    let e = 23.439 - 0.00000036 * d;
    let mut ra = (e * DEG)
        .cos()
        .mul_add((l * DEG).sin(), 0.0)
        .atan2((l * DEG).cos())
        / DEG
        / 15.0;
    ra = ra.rem_euclid(24.0);
    let mut eqt = q / 15.0 - ra;
    // نرمال‌سازی به بازهٔ (−۱۲, ۱۲]
    eqt -= 24.0 * (eqt / 24.0).round();
    let decl = (e * DEG).sin().mul_add((l * DEG).sin(), 0.0).asin() / DEG;
    (decl, eqt)
}

/// زاویهٔ ساعت برای ارتفاع مشخص (مثبت = بعد از ظهر)
fn hour_angle(altitude: f64, decl: f64, lat: f64) -> f64 {
    let cos_h = ((altitude * DEG).sin() - (decl * DEG).sin() * (lat * DEG).sin())
        / ((decl * DEG).cos() * (lat * DEG).cos());
    if !(-1.0..=1.0).contains(&cos_h) {
        return f64::NAN;
    }
    cos_h.acos() / DEG
}

/// ارتفاع خورشید در زمان عصر برای ضریب سایه
fn asr_altitude(factor: f64, decl: f64, lat: f64) -> f64 {
    let shadow = factor + ((lat - decl).abs() * DEG).tan();
    1.0_f64.atan2(shadow) / DEG
}

/// محاسبهٔ اوقات شرعی برای یک روز.
///
/// * `jdn` — عدد روز ژولینی روز مورد نظر
/// * `lat`, `lng` — عرض و طول جغرافیایی (درجه؛ شرق مثبت)
/// * `tz` — اختلاف ساعت با UTC (مثلاً ۳.۵ برای ایران)
pub fn compute(jdn: i64, lat: f64, lng: f64, tz: f64, conv: Convention) -> PrayerTimes {
    let a = conv.angles();
    // موقعیت خورشید در ظهرِ UTC همان روز
    let (decl, eqt) = sun_position(jdn as f64);

    let dhuhr = 12.0 - eqt - lng / 15.0 + tz;

    let sunrise_h = hour_angle(-0.833, decl, lat);
    let sunrise = dhuhr - sunrise_h / 15.0;
    let sunset = dhuhr + sunrise_h / 15.0;

    let fajr = dhuhr - hour_angle(-a.fajr, decl, lat) / 15.0;

    let asr_alt = asr_altitude(a.asr_factor, decl, lat);
    let asr = dhuhr + hour_angle(asr_alt, decl, lat) / 15.0;

    let maghrib = match a.maghrib {
        Some(angle) => dhuhr + hour_angle(-angle, decl, lat) / 15.0,
        None => sunset,
    };

    let isha = match a.isha_minutes {
        Some(min) => maghrib + min / 60.0,
        None => dhuhr + hour_angle(-a.isha, decl, lat) / 15.0,
    };

    // نیمه‌شب: جعفری (میانهٔ غروب تا فجرِ فردا) یا استاندارد (میانهٔ غروب تا فجر)
    let midnight = if a.jafari_midnight {
        (sunset + fajr + 24.0) / 2.0
    } else {
        (sunset + fajr) / 2.0 + 12.0
    };

    PrayerTimes {
        fajr: fajr.rem_euclid(24.0),
        sunrise: sunrise.rem_euclid(24.0),
        dhuhr: dhuhr.rem_euclid(24.0),
        asr: asr.rem_euclid(24.0),
        sunset: sunset.rem_euclid(24.0),
        maghrib: maghrib.rem_euclid(24.0),
        isha: isha.rem_euclid(24.0),
        midnight: midnight.rem_euclid(24.0),
    }
}

/// قالب‌بندی ساعت اعشاری به «HH:MM» (۲۴ ساعته)
pub fn format_time(t: f64) -> String {
    if t.is_nan() {
        return "—".into();
    }
    let total = (t * 60.0).round() as i64;
    let h = (total / 60).rem_euclid(24);
    let m = total.rem_euclid(60);
    format!("{:02}:{:02}", h, m)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::gregorian;

    /// تهران، ۲۰ مارس ۲۰۲۴ (۱ فروردین ۱۴۰۳، اعتدال بهاری):
    /// ظهر شرعی ≈ ۱۲:۱۲ (TimeAndDate: Solar noon 12:12)؛ با معادلهٔ زمان −۷.۴ دقیقه
    /// و هندسهٔ طلوع/غروب در اعتدال، مقادیر مرجع زیر به‌دست می‌آید.
    #[test]
    fn tehran_equinox_2024() {
        let jdn = gregorian::to_jdn(2024, 3, 20).unwrap();
        let t = compute(jdn, 35.6892, 51.389, 3.5, Convention::Tehran);
        assert!(
            (t.dhuhr - 12.20).abs() < 0.05,
            "ظهر {}",
            format_time(t.dhuhr)
        );
        assert!(
            (t.sunrise - 6.13).abs() < 0.1,
            "طلوع {}",
            format_time(t.sunrise)
        );
        assert!(
            (t.sunset - 18.27).abs() < 0.1,
            "غروب {}",
            format_time(t.sunset)
        );
        assert!((t.fajr - 4.73).abs() < 0.2, "فجر {}", format_time(t.fajr));
        assert!(
            (t.maghrib - 18.56).abs() < 0.15,
            "مغرب {}",
            format_time(t.maghrib)
        );
        assert!((t.asr - 15.65).abs() < 0.2, "عصر {}", format_time(t.asr));
        assert!((t.isha - 19.35).abs() < 0.2, "عشا {}", format_time(t.isha));
    }

    /// در اعتدال پاییزی هم نیمهٔ روز ≈ ۶:۰۵ (با تصحیح انکسار) است
    #[test]
    fn tehran_equinox_symmetry() {
        let jdn = gregorian::to_jdn(2025, 9, 23).unwrap();
        let t = compute(jdn, 35.6892, 51.389, 3.5, Convention::Tehran);
        let half_day = (t.sunset - t.sunrise) / 2.0;
        assert!(half_day > 6.0 && half_day < 6.15, "نیم‌روز: {half_day}");
    }

    /// صبح و عصر متقارن حول ظهر
    #[test]
    fn symmetry() {
        let jdn = gregorian::to_jdn(2024, 6, 21).unwrap();
        let t = compute(jdn, 35.6892, 51.389, 3.5, Convention::Tehran);
        assert!((t.dhuhr - (t.sunrise + t.sunset) / 2.0).abs() < 0.01);
    }

    #[test]
    fn format() {
        assert_eq!(format_time(5.1), "05:06");
        assert_eq!(format_time(13.25), "13:15");
        assert_eq!(format_time(f64::NAN), "—");
    }
}
