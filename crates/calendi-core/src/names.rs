//! نام ماه‌ها، روزهای هفته، فصل‌ها، سال حیوانی و ابزارهای اعداد فارسی.

/// نام ماه‌های شمسی (فارسی، انگلیسی)
pub const JALALI_MONTHS_FA: [&str; 12] = [
    "فروردین",
    "اردیبهشت",
    "خرداد",
    "تیر",
    "مرداد",
    "شهریور",
    "مهر",
    "آبان",
    "آذر",
    "دی",
    "بهمن",
    "اسفند",
];
pub const JALALI_MONTHS_EN: [&str; 12] = [
    "Farvardin",
    "Ordibehesht",
    "Khordad",
    "Tir",
    "Mordad",
    "Shahrivar",
    "Mehr",
    "Aban",
    "Azar",
    "Dey",
    "Bahman",
    "Esfand",
];

/// نام ماه‌های قمری
pub const HIJRI_MONTHS_FA: [&str; 12] = [
    "محرم",
    "صفر",
    "ربیع‌الاول",
    "ربیع‌الثانی",
    "جمادی‌الاول",
    "جمادی‌الثانی",
    "رجب",
    "شعبان",
    "رمضان",
    "شوال",
    "ذی‌القعده",
    "ذی‌الحجه",
];
pub const HIJRI_MONTHS_EN: [&str; 12] = [
    "Muharram",
    "Safar",
    "Rabi al-Awwal",
    "Rabi al-Thani",
    "Jumada al-Awwal",
    "Jumada al-Thani",
    "Rajab",
    "Shaban",
    "Ramadan",
    "Shawwal",
    "Dhu al-Qadah",
    "Dhu al-Hijjah",
];

/// نام ماه‌های میلادی
pub const GREGORIAN_MONTHS_FA: [&str; 12] = [
    "ژانویه",
    "فوریه",
    "مارس",
    "آوریل",
    "مه",
    "ژوئن",
    "ژوئیه",
    "اوت",
    "سپتامبر",
    "اکتبر",
    "نوامبر",
    "دسامبر",
];
pub const GREGORIAN_MONTHS_EN: [&str; 12] = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
];

/// روزهای هفته با شنبه به‌عنوان روز اول (ایران)
pub const WEEKDAYS_FA: [&str; 7] = [
    "شنبه",
    "یکشنبه",
    "دوشنبه",
    "سه‌شنبه",
    "چهارشنبه",
    "پنجشنبه",
    "جمعه",
];
pub const WEEKDAYS_SHORT_FA: [&str; 7] = ["ش", "ی", "د", "س", "چ", "پ", "ج"];
pub const WEEKDAYS_EN: [&str; 7] = [
    "Saturday",
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
];
pub const WEEKDAYS_SHORT_EN: [&str; 7] = ["Sa", "Su", "Mo", "Tu", "We", "Th", "Fr"];

/// فصل‌ها بر پایهٔ ماه شمسی (۳ ماه اول بهار و...)
pub const SEASONS_FA: [&str; 4] = ["بهار", "تابستان", "پاییز", "زمستان"];
pub const SEASONS_EN: [&str; 4] = ["Spring", "Summer", "Autumn", "Winter"];

/// چرخهٔ ۱۲ سال حیوانی سال‌های شمسی (مبدأ: ۱۳۹۹ = سال موش)
pub const ANIMAL_YEARS_FA: [&str; 12] = [
    "موش",
    "گاو",
    "پلنگ",
    "خرگوش",
    "نهنگ",
    "مار",
    "اسب",
    "گوسفند",
    "میمون",
    "مرغ",
    "سگ",
    "خوک",
];
pub const ANIMAL_YEARS_EN: [&str; 12] = [
    "Mouse", "Ox", "Leopard", "Rabbit", "Whale", "Snake", "Horse", "Sheep", "Monkey", "Rooster",
    "Dog", "Pig",
];

/// سال حیوانی از سال شمسی (چرخهٔ ۱۲ ساله با مبدأ ۱۳۹۹ = موش)
pub fn animal_year(jy: i32) -> usize {
    (jy - 1399).rem_euclid(12) as usize
}

/// فصل از ماه شمسی (۰ تا ۱۱) → اندیس فصل
pub fn season_of_jalali_month(jm: u32) -> Option<usize> {
    if !(1..=12).contains(&jm) {
        return None;
    }
    Some(((jm - 1) / 3) as usize)
}

/// تبدیل ارقام لاتین به فارسی
pub fn to_persian_digits(s: &str) -> String {
    s.chars()
        .map(|c| match c {
            '0'..='9' => char::from_u32(0x06F0 + c as u32 - '0' as u32).unwrap_or(c),
            _ => c,
        })
        .collect()
}

/// تبدیل ارقام فارسی/عربی به لاتین
pub fn to_latin_digits(s: &str) -> String {
    s.chars()
        .map(|c| match c {
            '\u{06F0}'..='\u{06F9}' => char::from_u32('0' as u32 + c as u32 - 0x06F0).unwrap_or(c),
            '\u{0660}'..='\u{0669}' => char::from_u32('0' as u32 + c as u32 - 0x0660).unwrap_or(c),
            _ => c,
        })
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn animal_cycle() {
        assert_eq!(ANIMAL_YEARS_FA[animal_year(1399)], "موش");
        assert_eq!(ANIMAL_YEARS_FA[animal_year(1403)], "نهنگ");
        assert_eq!(ANIMAL_YEARS_FA[animal_year(1404)], "مار");
        assert_eq!(ANIMAL_YEARS_FA[animal_year(1405)], "اسب");
        assert_eq!(ANIMAL_YEARS_FA[animal_year(1398)], "خوک");
    }

    #[test]
    fn seasons() {
        assert_eq!(season_of_jalali_month(1), Some(0));
        assert_eq!(season_of_jalali_month(9), Some(2));
        assert_eq!(season_of_jalali_month(12), Some(3));
        assert_eq!(season_of_jalali_month(13), None);
    }

    #[test]
    fn digits() {
        assert_eq!(to_persian_digits("1403"), "۱۴۰۳");
        assert_eq!(to_latin_digits("۱۴۰۳"), "1403");
        assert_eq!(to_latin_digits("١٤٠٣"), "1403");
    }
}
