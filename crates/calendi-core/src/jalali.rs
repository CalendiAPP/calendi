//! تبدیل تاریخ هجری شمسی (جلالی) ↔ عدد روز ژولینی (JDN).
//!
//! پورت وفادار الگوریتم کتابخانهٔ jalaali-js (مجوز MIT، © Behrang Norouzi Niya)
//! که بر پایهٔ چرخهٔ ۳۳ سالهٔ کاظیمیرز م. بورکوفسکی استوار است.
//! در بازهٔ ۱۱۷۸ تا ۱۶۳۳ شمسی با تقویم رسمی ایران کاملاً هم‌خوان است و تا
//! ۳۱۷۷ ش هم‌خوانی نجومی خوبی دارد.

/// بازهٔ سال‌های پذیرفته‌شده
pub const MIN_YEAR: i32 = 1;
pub const MAX_YEAR: i32 = 3177;

const BREAKS: [i32; 20] = [
    -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324,
    2394, 2456, 3178,
];

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct JalaliDate {
    pub year: i32,
    pub month: u32,
    pub day: u32,
}

#[derive(Clone, Copy, Debug)]
struct YearInfo {
    leap: i32,
    gy: i32,
    march: i32,
}

/// محاسبهٔ اطلاعات سال جلالی؛ `None` اگر سال خارج از بازه باشد.
fn year_info(jy: i32) -> Option<YearInfo> {
    if !(MIN_YEAR..=MAX_YEAR).contains(&jy) {
        return None;
    }
    let gy = jy + 621;
    let mut leap_j = -14;
    let mut jp = BREAKS[0];
    let mut jump = 0;
    for &jm in BREAKS.iter().skip(1) {
        jump = jm - jp;
        if jy < jm {
            break;
        }
        leap_j += jump / 33 * 8 + jump % 33 / 4;
        jp = jm;
    }
    let mut n = jy - jp;
    leap_j += n / 33 * 8 + (n % 33 + 3) / 4;
    if jump % 33 == 4 && jump - n == 4 {
        leap_j += 1;
    }
    let leap_g = gy / 4 - (gy / 100 + 1) * 3 / 4 - 150;
    let march = 20 + leap_j - leap_g;
    if jump - n < 6 {
        n = n - jump + (jump + 4) / 33 * 33;
    }
    let leap = {
        let l = ((n + 1) % 33 - 1) % 4;
        if l == -1 {
            4
        } else {
            l
        }
    };
    Some(YearInfo { leap, gy, march })
}

/// آیا سال شمسی کبیسه است؟ (اسفند ۳۰ روزه)
pub fn is_leap_year(jy: i32) -> bool {
    year_info(jy).map(|i| i.leap == 0).unwrap_or(false)
}

/// تعداد روزهای ماه شمسی (۰ برای ماه نامعتبر)
pub fn days_in_month(jy: i32, jm: u32) -> u32 {
    match jm {
        1..=6 => 31,
        7..=11 => 30,
        12 if is_leap_year(jy) => 30,
        12 => 29,
        _ => 0,
    }
}

/// تعداد روزهای سال شمسی
pub fn days_in_year(jy: i32) -> u32 {
    if is_leap_year(jy) {
        366
    } else {
        365
    }
}

/// تاریخ جلالی → JDN. `None` برای تاریخ نامعتبر.
pub fn to_jdn(y: i32, m: u32, d: u32) -> Option<i64> {
    let info = year_info(y)?;
    if d < 1 || d > days_in_month(y, m) {
        return None;
    }
    let base = crate::gregorian::to_jdn(info.gy, 3, info.march.clamp(1, 31) as u32)? as i64;
    let m = m as i64;
    Some(base + (m - 1) * 31 - m / 7 * (m - 7) + (d as i64) - 1)
}

/// JDN → تاریخ جلالی (خروجی برای تمام JDNهای پس از ۲۲ مارس ۶۲۲ میلادی معتبر است).
pub fn from_jdn(jdn: i64) -> JalaliDate {
    let g = crate::gregorian::from_jdn(jdn);
    let mut jy = g.year - 621;
    if !(MIN_YEAR..=MAX_YEAR).contains(&jy) {
        jy = jy.clamp(MIN_YEAR, MAX_YEAR);
    }
    let info = year_info(jy).expect("سال مهارشده همیشه معتبر است");
    let jdn1f =
        crate::gregorian::to_jdn(info.gy, 3, info.march.clamp(1, 31) as u32).unwrap_or(0) as i64;
    let mut k = jdn - jdn1f;
    if k < 0 {
        jy -= 1;
        if jy < MIN_YEAR {
            // پیش از آغاز گاه‌شماری جلالی
            return JalaliDate {
                year: MIN_YEAR,
                month: 1,
                day: 1,
            };
        }
        k += 179;
        if info.leap == 1 {
            k += 1;
        }
    } else if k <= 185 {
        // فروردین تا شهریور: ۶ ماه ۳۱ روزه
        return JalaliDate {
            year: jy,
            month: (1 + k / 31) as u32,
            day: (k % 31 + 1) as u32,
        };
    } else {
        k -= 186;
    }
    JalaliDate {
        year: jy,
        month: (7 + k / 30) as u32,
        day: (k % 30 + 1) as u32,
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::gregorian;

    /// لنگرهای تحویل سال (نوروز) شمسی ↔ میلادی
    #[test]
    fn nowruz_anchors() {
        for &(jy, gy, gm, gd) in &[
            (1370, 1991, 3, 21),
            (1375, 1996, 3, 20),
            (1399, 2020, 3, 20),
            (1400, 2021, 3, 21),
            (1403, 2024, 3, 20),
            (1404, 2025, 3, 21),
            (1405, 2026, 3, 21),
        ] {
            assert_eq!(
                to_jdn(jy, 1, 1),
                gregorian::to_jdn(gy, gm, gd),
                "تحویل سال {jy}"
            );
        }
    }

    #[test]
    fn leap_years() {
        for jy in [1370, 1375, 1379, 1383, 1387, 1391, 1395, 1399, 1403, 1408] {
            assert!(is_leap_year(jy), "{jy} باید کبیسه باشد");
        }
        for jy in [1368, 1400, 1404, 1405, 1406, 1407] {
            assert!(!is_leap_year(jy), "{jy} نباید کبیسه باشد");
        }
    }

    #[test]
    fn esfand_days() {
        assert_eq!(to_jdn(1403, 12, 30), gregorian::to_jdn(2025, 3, 20));
        assert_eq!(to_jdn(1403, 12, 31), None);
        assert_eq!(to_jdn(1404, 12, 30), None);
        assert_eq!(to_jdn(1404, 12, 29), gregorian::to_jdn(2026, 3, 20));
    }

    #[test]
    fn month_lengths() {
        assert_eq!(days_in_month(1403, 1), 31);
        assert_eq!(days_in_month(1403, 7), 30);
        assert_eq!(days_in_month(1403, 12), 30);
        assert_eq!(days_in_month(1404, 12), 29);
        assert_eq!(days_in_month(1403, 13), 0);
    }

    #[test]
    fn invalid_dates() {
        assert_eq!(to_jdn(1403, 0, 1), None);
        assert_eq!(to_jdn(1403, 1, 0), None);
        assert_eq!(to_jdn(1403, 1, 32), None);
        assert_eq!(to_jdn(4000, 1, 1), None);
    }

    #[test]
    fn round_trip() {
        for jdn in [1948440i64, 2451545, 2460390, 2460519, 2460756, 2461396] {
            let j = from_jdn(jdn);
            assert_eq!(
                to_jdn(j.year, j.month, j.day),
                Some(jdn),
                "round-trip {jdn}"
            );
        }
    }

    #[test]
    fn known_pair() {
        // ۲۷ تیر ۱۴۰۳ = ۱۷ ژوئیهٔ ۲۰۲۴ (تیر ۱ = ۲۱ ژوئن)
        assert_eq!(to_jdn(1403, 4, 27), gregorian::to_jdn(2024, 7, 17));
        // امروز در زمان توسعه: ۲۱ دسامبر ۲۰۲۶ = ۳۰ آذر ۱۴۰۵ (دوشنبه)
        let j = from_jdn(gregorian::to_jdn(2026, 12, 21).unwrap());
        assert_eq!((j.year, j.month, j.day), (1405, 9, 30));
    }
}
