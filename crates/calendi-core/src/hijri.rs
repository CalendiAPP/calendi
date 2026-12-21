//! تبدیل تاریخ هجری قمری (تقویم جدولی/حسابی) ↔ عدد روز ژولینی (JDN).
//!
//! تقویم «جدولی» (arithmetic/tabular) با ماه‌های متناوب ۳۰/۲۹ روزه و سال ۳۵۴
//! روزه که سال‌های کبیسه آن ۳۵۵ روزه‌اند (۱۱ کبیسه در هر ۳۰ سال). مبدأ:
//! ۱ محرم ۱ ه‍ = ۱۶ ژوئیهٔ ۶۲۲ ژولی (۱۹ ژوئیهٔ ۶۲۲ میلادی).
//!
//! ⚠️ تقویم رسمی قمری کشورها بر پایهٔ رؤیت هلال است و ممکن است با این تقویم
//! ±۱ روز (گاهی ±۲ روز) اختلاف داشته باشد. برای جبران، «تنظیم قمری»
//! (hijri offset) در لایهٔ برنامه در دسترس کاربر قرار داده شده است.

/// JDN مربوط به ۱ محرم سال ۱ هجری قمری (۱۶ ژوئیهٔ ۶۲۲ ژولی = ۱۹ ژوئیهٔ ۶۲۲ میلادی)
pub const EPOCH_JDN: i64 = 1948440;

pub const MIN_YEAR: i32 = 1;
pub const MAX_YEAR: i32 = 1600;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct HijriDate {
    pub year: i32,
    pub month: u32,
    pub day: u32,
}

/// آیا سال قمری جدولی کبیسه است؟ (ذی‌الحجه ۳۰ روزه)
pub fn is_leap_year(hy: i32) -> bool {
    ((11 * hy + 14) % 30) < 11
}

/// ceil(29.5 × m) برای ماه‌ها؛ ورودی ۰..=۱۱
fn month_start(m: i64) -> i64 {
    (59 * m + 1) / 2
}

/// تعداد روزهای ماه قمری (۰ برای ماه نامعتبر)
pub fn days_in_month(_hy: i32, hm: u32) -> u32 {
    match hm {
        1 | 3 | 5 | 7 | 9 | 11 => 30,
        2 | 4 | 6 | 8 | 10 => 29,
        12 if is_leap_year(_hy) => 30,
        12 => 29,
        _ => 0,
    }
}

/// تعداد روزهای سال قمری
pub fn days_in_year(hy: i32) -> u32 {
    if is_leap_year(hy) {
        355
    } else {
        354
    }
}

/// تاریخ قمری → JDN. `None` برای تاریخ نامعتبر.
pub fn to_jdn(y: i32, m: u32, d: u32) -> Option<i64> {
    if !(MIN_YEAR..=MAX_YEAR).contains(&y) {
        return None;
    }
    if d < 1 || d > days_in_month(y, m) {
        return None;
    }
    let y = y as i64;
    Some(d as i64 + month_start(m as i64 - 1) + (y - 1) * 354 + (3 + 11 * y) / 30 + EPOCH_JDN - 1)
}

/// JDN → تاریخ قمری جدولی.
///
/// فرمول سال (`(30x + 10646) / 10631`) برای تمام JDNهای پس از مبدأ دقیق اثبات
/// شده است؛ برای JDNهای پیش از مبدأ، نتیجه به سال ۱ محدود می‌شود.
pub fn from_jdn(jdn: i64) -> HijriDate {
    let year = ((30 * (jdn - EPOCH_JDN) + 10646) / 10631) as i32;
    let year = year.clamp(MIN_YEAR, MAX_YEAR);
    let year_start = to_jdn(year, 1, 1).unwrap_or(EPOCH_JDN);
    let d0 = (jdn - year_start).max(0); // صفر مبنا: روزِ سال
    let month = ((2 * d0) / 59 + 1).clamp(1, 12) as u32;
    let day = (d0 - month_start(month as i64 - 1) + 1) as u32;
    HijriDate { year, month, day }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::gregorian;

    #[test]
    fn epoch() {
        assert_eq!(to_jdn(1, 1, 1), Some(EPOCH_JDN));
        assert_eq!(EPOCH_JDN, gregorian::to_jdn(622, 7, 19).unwrap());
        assert_eq!(
            from_jdn(EPOCH_JDN),
            HijriDate {
                year: 1,
                month: 1,
                day: 1
            }
        );
    }

    #[test]
    fn leap_pattern() {
        // ۱۱ سال کبیسه در هر ۳۰ سال: ۲، ۵، ۷، ۱۰، ...
        let leaps: Vec<i32> = (1..=30).filter(|&y| is_leap_year(y)).collect();
        assert_eq!(leaps, vec![2, 5, 7, 10, 13, 16, 18, 21, 24, 26, 29]);
    }

    #[test]
    fn month_lengths() {
        assert_eq!(days_in_month(1445, 1), 30);
        assert_eq!(days_in_month(1445, 2), 29);
        assert_eq!(days_in_month(1444, 12), 29);
        assert_eq!(days_in_month(1445, 12), 30); // 1445 کبیسه
        assert_eq!(days_in_month(1445, 13), 0);
    }

    #[test]
    fn round_trip() {
        // تمام روزهای چند سال نمونه
        let start = to_jdn(1440, 1, 1).unwrap();
        let end = to_jdn(1450, 12, 30).unwrap_or(start + 3540);
        let mut jdn = start;
        while jdn <= end {
            let h = from_jdn(jdn);
            assert_eq!(
                to_jdn(h.year, h.month, h.day),
                Some(jdn),
                "round-trip {jdn}"
            );
            jdn += 1;
        }
    }

    #[test]
    fn known_pairs() {
        // مقادیر «تقویم جدولی» (رؤیتی ±۱ تا ۲ روز اختلاف دارد):
        // ۱ محرم ۱۴۴۶ = ۸ ژوئیهٔ ۲۰۲۴ (رؤیتی عربستان: ۷ ژوئیه، ایران: ۸ ژوئیه)
        assert_eq!(to_jdn(1446, 1, 1), gregorian::to_jdn(2024, 7, 8));
        // ۱ رمضان ۱۴۴۶ = ۱ مارس ۲۰۲۵
        assert_eq!(to_jdn(1446, 9, 1), gregorian::to_jdn(2025, 3, 1));
        // ۱ محرم ۱۴۴۷ = ۲۷ ژوئن ۲۰۲۵
        assert_eq!(to_jdn(1447, 1, 1), gregorian::to_jdn(2025, 6, 27));
    }

    #[test]
    fn invalid() {
        assert_eq!(to_jdn(1445, 0, 1), None);
        assert_eq!(to_jdn(1445, 1, 31), None);
        assert_eq!(to_jdn(1445, 2, 30), None);
    }
}
