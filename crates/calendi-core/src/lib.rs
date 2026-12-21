//! هستهٔ تقویم «کلندی» — یک موتور محض و بدون وابستگی به زمان سیستم.
//!
//! همهٔ تبدیل‌ها بر پایهٔ «عدد روز ژولینی» (JDN) انجام می‌شوند؛ سه تقویم
//! هجری شمسی (جلالی)، میلادی و هجری قمری (جدولی) پشتیبانی می‌شوند.
//! تاریخ «امروز» را فراخواننده تعیین و تزریق می‌کند (تعیین‌پذیری تست‌ها).

pub mod api;
pub mod cities;
pub mod events;
pub mod gregorian;
pub mod hijri;
pub mod jalali;
pub mod names;
pub mod prayer;
pub mod qibla;

/// نسخهٔ هسته
pub const VERSION: &str = env!("CARGO_PKG_VERSION");

#[cfg(test)]
mod tests {
    use crate::{events, gregorian, hijri, jalali, names};

    /// امروزِ زمان توسعه: ۲۱ دسامبر ۲۰۲۶ = دوشنبه ۳۰ آذر ۱۴۰۵
    #[test]
    fn today_snapshot() {
        let jdn = gregorian::to_jdn(2026, 12, 21).unwrap();
        assert_eq!(jalali::to_jdn(1405, 9, 30), Some(jdn));
        assert_eq!(events::weekday(jdn), 2); // دوشنبه
        let h = hijri::from_jdn(jdn);
        // ۳۰ آذر ۱۴۰۵ ≈ ۱۱ رجب ۱۴۴۸ (تقویم جدولی)
        assert_eq!((h.year, h.month), (1448, 7));
        assert!(names::ANIMAL_YEARS_FA[names::animal_year(1405)] == "اسب");
    }

    /// سازگاری متقابل سه تقویم در بازهٔ ۱۳۰۰ تا ۱۵۰۰ شمسی
    #[test]
    fn cross_calendar_consistency() {
        for jy in (1300..=1500).step_by(7) {
            let start = jalali::to_jdn(jy, 1, 1).unwrap();
            let j = jalali::from_jdn(start);
            assert_eq!((j.year, j.month, j.day), (jy, 1, 1));
            // سال قمری متناظر باید در بازهٔ منطقی باشد
            // (۱۳۰۰ ش ≈ ۱۹۲۱ م ≈ ۱۳۳۹ ق و ۱۵۰۰ ش ≈ ۲۱۲۱ م ≈ ۱۵۴۵ ق)
            let h = hijri::from_jdn(start);
            assert!(h.year >= 1280 && h.year <= 1560);
        }
    }
}
