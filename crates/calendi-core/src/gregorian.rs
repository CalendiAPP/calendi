//! تبدیل تاریخ میلادی (پرولپتیک گریگوری) ↔ عدد روز ژولینی (JDN).
//!
//! الگوریتم استاندارد Fliegel–Van Flandern به پورت jalaali-js.

/// آیا سال میلادی کبیسه است؟
pub fn is_leap_year(gy: i32) -> bool {
    (gy % 4 == 0 && gy % 100 != 0) || gy % 400 == 0
}

/// تعداد روزهای ماه میلادی (۰ برای ماه نامعتبر)
pub fn days_in_month(gy: i32, gm: u32) -> u32 {
    match gm {
        1 | 3 | 5 | 7 | 8 | 10 | 12 => 31,
        4 | 6 | 9 | 11 => 30,
        2 if is_leap_year(gy) => 29,
        2 => 28,
        _ => 0,
    }
}

/// تاریخ میلادی → JDN. `None` برای تاریخ نامعتبر.
pub fn to_jdn(y: i32, m: u32, d: u32) -> Option<i64> {
    if !(1..=12).contains(&m) || d < 1 || d > days_in_month(y, m) {
        return None;
    }
    let (yy, mm, dd) = (y as i64, m as i64, d as i64);
    let mut jdn =
        ((yy + (mm - 8) / 6 + 100100) * 1461) / 4 + (153 * ((mm + 9) % 12) + 2) / 5 + dd - 34840408;
    jdn -= ((yy + 100100 + (mm - 8) / 6) / 100 * 3) / 4;
    jdn += 752;
    Some(jdn)
}

/// JDN → تاریخ میلادی (پرولپتیک گریگوری)
pub fn from_jdn(jdn: i64) -> GregorianDate {
    let mut j = 4 * jdn + 139361631;
    j += (4 * jdn + 183187720) / 146097 * 3 / 4 * 4 - 3908;
    let i = (j % 1461) / 4 * 5 + 308;
    let day = (i % 153) / 5 + 1;
    let month = (i / 153) % 12 + 1;
    let year = j / 1461 - 100100 + (8 - month) / 6;
    GregorianDate {
        year: year as i32,
        month: month as u32,
        day: day as u32,
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct GregorianDate {
    pub year: i32,
    pub month: u32,
    pub day: u32,
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn j2000_anchor() {
        assert_eq!(to_jdn(2000, 1, 1), Some(2451545));
        assert_eq!(
            from_jdn(2451545),
            GregorianDate {
                year: 2000,
                month: 1,
                day: 1
            }
        );
        // ۱ ژانویهٔ ۲۰۲۴ (دوشنبه)
        assert_eq!(to_jdn(2024, 1, 1), Some(2460311));
        assert_eq!(
            from_jdn(2460311),
            GregorianDate {
                year: 2024,
                month: 1,
                day: 1
            }
        );
    }

    #[test]
    fn leap_and_months() {
        assert!(is_leap_year(2000));
        assert!(!is_leap_year(1900));
        assert!(is_leap_year(2024));
        assert_eq!(days_in_month(2024, 2), 29);
        assert_eq!(days_in_month(2023, 2), 28);
        assert_eq!(days_in_month(2023, 4), 30);
        assert_eq!(days_in_month(2023, 12), 31);
    }

    #[test]
    fn invalid() {
        assert_eq!(to_jdn(2023, 2, 29), None);
        assert_eq!(to_jdn(2023, 13, 1), None);
        assert_eq!(to_jdn(2023, 0, 1), None);
        assert_eq!(to_jdn(2023, 1, 0), None);
    }

    #[test]
    fn round_trip() {
        for jdn in [2451545i64, 2460311, 2460390, 1948440, 1500000, 2461396] {
            let g = from_jdn(jdn);
            assert_eq!(to_jdn(g.year, g.month, g.day), Some(jdn));
        }
    }
}
