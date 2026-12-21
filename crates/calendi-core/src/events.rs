//! بانک مناسبت‌های کلندی: مناسبت‌های شمسی، قمری و میلادی + مناسبت‌های محاسبه‌ای.
//!
//! منابع: فهرست تعطیلات رسمی (Wikipedia: Public holidays in Iran)، صفحهٔ
//! «مناسبت‌های تقویم در ایران» ویکی‌پدیای فارسی و تقویم‌های رسمی ۱۴۰۴/۱۴۰۵.
//! اصلاح داده‌ها از طریق PR همیشه مورد استقبال است.

use crate::{gregorian, hijri, jalali};

/// تقویمی که مناسبت به آن وابسته است
#[derive(Clone, Copy, Debug, PartialEq, Eq, serde::Serialize, serde::Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum CalKind {
    Solar,
    Lunar,
    Greg,
}

/// دستهٔ مناسبت
#[derive(Clone, Copy, Debug, PartialEq, Eq, serde::Serialize, serde::Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum OccasionKind {
    /// تعطیل رسمی
    Official,
    /// مذهبی
    Religious,
    /// ملی
    National,
    /// فرهنگی / جشن‌های ایرانی
    Cultural,
    /// روز جهانی
    World,
    /// سالروز تاریخی
    Memorial,
}

impl OccasionKind {
    pub fn is_holiday(self) -> bool {
        matches!(self, OccasionKind::Official)
    }
}

#[derive(Clone, Copy, Debug)]
pub struct Occasion {
    pub cal: CalKind,
    pub month: u32,
    pub day: u32,
    pub kind: OccasionKind,
    pub fa: &'static str,
    pub en: &'static str,
}

/// همهٔ مناسبت‌های ثابت (شمسی، قمری، میلادی)
pub static EVENTS: &[Occasion] = &[
    // ─── فروردین ───────────────────────────────────────────────
    Occasion {
        cal: CalKind::Solar,
        month: 1,
        day: 1,
        kind: OccasionKind::Official,
        fa: "نوروز؛ جشن آغاز سال نو",
        en: "Nowruz, Persian New Year",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 1,
        day: 2,
        kind: OccasionKind::Official,
        fa: "عید نوروز",
        en: "Nowruz holiday",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 1,
        day: 3,
        kind: OccasionKind::Official,
        fa: "عید نوروز",
        en: "Nowruz holiday",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 1,
        day: 4,
        kind: OccasionKind::Official,
        fa: "عید نوروز",
        en: "Nowruz holiday",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 1,
        day: 12,
        kind: OccasionKind::Official,
        fa: "روز جمهوری اسلامی ایران",
        en: "Islamic Republic Day",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 1,
        day: 13,
        kind: OccasionKind::Official,
        fa: "سیزده‌به‌در؛ روز طبیعت",
        en: "Sizdah Bedar, Nature Day",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 1,
        day: 20,
        kind: OccasionKind::National,
        fa: "روز ملی فناوری هسته‌ای",
        en: "National Nuclear Technology Day",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 1,
        day: 25,
        kind: OccasionKind::Cultural,
        fa: "روز بزرگداشت عطار نیشابوری",
        en: "Commemoration of Attar of Nishapur",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 1,
        day: 29,
        kind: OccasionKind::National,
        fa: "روز ارتش جمهوری اسلامی ایران",
        en: "Iranian Army Day",
    },
    // ─── اردیبهشت ──────────────────────────────────────────────
    Occasion {
        cal: CalKind::Solar,
        month: 2,
        day: 1,
        kind: OccasionKind::Cultural,
        fa: "روز بزرگداشت سعدی",
        en: "Saadi Day",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 2,
        day: 2,
        kind: OccasionKind::Cultural,
        fa: "جشن گیاه‌آوری",
        en: "Greenery Festival",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 2,
        day: 3,
        kind: OccasionKind::Cultural,
        fa: "روز بزرگداشت شیخ بهایی و روز ملی کارآفرینی",
        en: "Sheikh Baha'i Day, Entrepreneurship Day",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 2,
        day: 10,
        kind: OccasionKind::National,
        fa: "روز ملی خلیج فارس",
        en: "National Persian Gulf Day",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 2,
        day: 12,
        kind: OccasionKind::National,
        fa: "روز معلم (شهادت استاد مطهری)",
        en: "Teacher's Day",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 2,
        day: 25,
        kind: OccasionKind::Cultural,
        fa: "روز پاسداشت زبان فارسی و بزرگداشت فردوسی",
        en: "Persian Language Day, Ferdowsi Day",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 2,
        day: 28,
        kind: OccasionKind::Cultural,
        fa: "روز بزرگداشت حکیم عمر خیام",
        en: "Omar Khayyam Day",
    },
    // ─── خرداد ─────────────────────────────────────────────────
    Occasion {
        cal: CalKind::Solar,
        month: 3,
        day: 3,
        kind: OccasionKind::National,
        fa: "فتح خرمشهر؛ روز مقاومت، ایثار و پیروزی",
        en: "Liberation of Khorramshahr",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 3,
        day: 14,
        kind: OccasionKind::Official,
        fa: "رحلت امام خمینی",
        en: "Demise of Imam Khomeini",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 3,
        day: 15,
        kind: OccasionKind::Official,
        fa: "قیام خونین ۱۵ خرداد",
        en: "Khordad 15 Uprising",
    },
    // ─── تیر ───────────────────────────────────────────────────
    Occasion {
        cal: CalKind::Solar,
        month: 4,
        day: 1,
        kind: OccasionKind::Cultural,
        fa: "جشن آغاز تابستان",
        en: "Summer Solstice Festival",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 4,
        day: 7,
        kind: OccasionKind::National,
        fa: "روز قوه قضاییه",
        en: "Judiciary Day",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 4,
        day: 10,
        kind: OccasionKind::National,
        fa: "روز صنعت و معدن",
        en: "Industry and Mine Day",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 4,
        day: 13,
        kind: OccasionKind::Cultural,
        fa: "جشن تیرگان",
        en: "Tirgan Festival",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 4,
        day: 22,
        kind: OccasionKind::Cultural,
        fa: "روز بزرگداشت خوارزمی؛ روز فناوری اطلاعات",
        en: "Khwarizmi Day, ICT Day",
    },
    // ─── مرداد ─────────────────────────────────────────────────
    Occasion {
        cal: CalKind::Solar,
        month: 5,
        day: 10,
        kind: OccasionKind::Cultural,
        fa: "جشن چلهٔ تابستان",
        en: "Mid-Summer Festival",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 5,
        day: 14,
        kind: OccasionKind::Memorial,
        fa: "صدور فرمان مشروطیت",
        en: "Constitutional Revolution Edict",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 5,
        day: 17,
        kind: OccasionKind::National,
        fa: "روز خبرنگار",
        en: "Journalist Day",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 5,
        day: 28,
        kind: OccasionKind::Memorial,
        fa: "سالروز کودتای ۲۸ مرداد ۱۳۳۲",
        en: "1953 Coup Anniversary",
    },
    // ─── شهریور ────────────────────────────────────────────────
    Occasion {
        cal: CalKind::Solar,
        month: 6,
        day: 1,
        kind: OccasionKind::Cultural,
        fa: "روز بزرگداشت ابوعلی سینا؛ روز پزشک",
        en: "Avicenna Day, Doctor's Day",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 6,
        day: 5,
        kind: OccasionKind::Cultural,
        fa: "روز بزرگداشت رازی؛ روز داروساز",
        en: "Rhazes Day, Pharmacist Day",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 6,
        day: 13,
        kind: OccasionKind::Cultural,
        fa: "روز بزرگداشت ابوریحان بیرونی",
        en: "Biruni Day",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 6,
        day: 21,
        kind: OccasionKind::National,
        fa: "روز سینما",
        en: "Cinema Day",
    },
    // ─── مهر ───────────────────────────────────────────────────
    Occasion {
        cal: CalKind::Solar,
        month: 7,
        day: 1,
        kind: OccasionKind::National,
        fa: "آغاز هفتهٔ دفاع مقدس",
        en: "Sacred Defense Week",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 7,
        day: 8,
        kind: OccasionKind::Cultural,
        fa: "روز بزرگداشت مولوی",
        en: "Rumi Day",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 7,
        day: 16,
        kind: OccasionKind::Cultural,
        fa: "جشن مهرگان؛ روز ملی کودک",
        en: "Mehregan Festival, Children's Day",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 7,
        day: 20,
        kind: OccasionKind::Cultural,
        fa: "روز بزرگداشت حافظ",
        en: "Hafez Day",
    },
    // ─── آبان ──────────────────────────────────────────────────
    Occasion {
        cal: CalKind::Solar,
        month: 8,
        day: 10,
        kind: OccasionKind::Cultural,
        fa: "جشن آبانگان",
        en: "Abanagan Festival",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 8,
        day: 13,
        kind: OccasionKind::National,
        fa: "روز دانش‌آموز",
        en: "Student Day",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 8,
        day: 24,
        kind: OccasionKind::Cultural,
        fa: "روز کتاب، کتابخوانی و کتابدار",
        en: "Book Day",
    },
    // ─── آذر ───────────────────────────────────────────────────
    Occasion {
        cal: CalKind::Solar,
        month: 9,
        day: 9,
        kind: OccasionKind::Cultural,
        fa: "جشن آذرگان",
        en: "Adorgan Festival",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 9,
        day: 16,
        kind: OccasionKind::National,
        fa: "روز دانشجو",
        en: "University Student Day",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 9,
        day: 30,
        kind: OccasionKind::Cultural,
        fa: "شب یلدا؛ شب چله",
        en: "Yalda Night",
    },
    // ─── دی ────────────────────────────────────────────────────
    Occasion {
        cal: CalKind::Solar,
        month: 10,
        day: 1,
        kind: OccasionKind::Cultural,
        fa: "جشن خرم‌روز؛ روز میلاد خورشید",
        en: "Khorm Rooz Festival, Birth of the Sun",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 10,
        day: 5,
        kind: OccasionKind::Memorial,
        fa: "سالروز زلزلهٔ بم",
        en: "Bam Earthquake Anniversary",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 10,
        day: 9,
        kind: OccasionKind::National,
        fa: "روز بصیرت و میثاق امت با ولایت",
        en: "Dey 9 Anniversary",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 10,
        day: 14,
        kind: OccasionKind::Cultural,
        fa: "روز مادر و روز زن",
        en: "Mother's Day",
    },
    // ─── بهمن ──────────────────────────────────────────────────
    Occasion {
        cal: CalKind::Solar,
        month: 11,
        day: 1,
        kind: OccasionKind::Cultural,
        fa: "زادروز فردوسی؛ روز بزرگداشت خاقانی شروانی",
        en: "Ferdowsi's Birthday, Khaghani Day",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 11,
        day: 2,
        kind: OccasionKind::Cultural,
        fa: "جشن بهمنگان",
        en: "Bahmangan Festival",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 11,
        day: 10,
        kind: OccasionKind::Cultural,
        fa: "جشن سده",
        en: "Sadeh Festival",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 11,
        day: 12,
        kind: OccasionKind::Memorial,
        fa: "بازگشت امام خمینی به ایران",
        en: "Khomeini's Return to Iran",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 11,
        day: 22,
        kind: OccasionKind::Official,
        fa: "پیروزی انقلاب اسلامی",
        en: "Islamic Revolution Victory Day",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 11,
        day: 29,
        kind: OccasionKind::Cultural,
        fa: "جشن سپندارمذگان؛ روز عشق",
        en: "Sepandarmazdgan, Day of Love",
    },
    // ─── اسفند ─────────────────────────────────────────────────
    Occasion {
        cal: CalKind::Solar,
        month: 12,
        day: 5,
        kind: OccasionKind::Cultural,
        fa: "روز بزرگداشت خواجه نصیرالدین طوسی؛ روز مهندس",
        en: "Nasir al-Din Tusi Day, Engineer Day",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 12,
        day: 15,
        kind: OccasionKind::National,
        fa: "روز درختکاری",
        en: "Arbor Day",
    },
    Occasion {
        cal: CalKind::Solar,
        month: 12,
        day: 29,
        kind: OccasionKind::Official,
        fa: "روز ملی شدن صنعت نفت ایران",
        en: "Oil Nationalization Day",
    },
    // ─── قمری: محرم ────────────────────────────────────────────
    Occasion {
        cal: CalKind::Lunar,
        month: 1,
        day: 1,
        kind: OccasionKind::Religious,
        fa: "آغاز سال نو هجری قمری",
        en: "Islamic New Year",
    },
    Occasion {
        cal: CalKind::Lunar,
        month: 1,
        day: 9,
        kind: OccasionKind::Official,
        fa: "تاسوعای حسینی",
        en: "Tasua",
    },
    Occasion {
        cal: CalKind::Lunar,
        month: 1,
        day: 10,
        kind: OccasionKind::Official,
        fa: "عاشورای حسینی",
        en: "Ashura",
    },
    Occasion {
        cal: CalKind::Lunar,
        month: 1,
        day: 25,
        kind: OccasionKind::Religious,
        fa: "شهادت امام سجاد (ع)",
        en: "Martyrdom of Imam Sajjad",
    },
    // ─── قمری: صفر ─────────────────────────────────────────────
    Occasion {
        cal: CalKind::Lunar,
        month: 2,
        day: 20,
        kind: OccasionKind::Official,
        fa: "اربعین حسینی",
        en: "Arbaeen",
    },
    Occasion {
        cal: CalKind::Lunar,
        month: 2,
        day: 28,
        kind: OccasionKind::Official,
        fa: "رحلت رسول اکرم (ص) و شهادت امام حسن مجتبی (ع)",
        en: "Demise of Prophet Muhammad, Martyrdom of Imam Hasan",
    },
    // ─── قمری: ربیع‌الاول ──────────────────────────────────────
    Occasion {
        cal: CalKind::Lunar,
        month: 3,
        day: 8,
        kind: OccasionKind::Official,
        fa: "شهادت امام حسن عسکری (ع)",
        en: "Martyrdom of Imam Hasan Askari",
    },
    Occasion {
        cal: CalKind::Lunar,
        month: 3,
        day: 12,
        kind: OccasionKind::Religious,
        fa: "میلاد پیامبر اکرم (تقویم اهل سنت)",
        en: "Mawlid (Sunni calendar)",
    },
    Occasion {
        cal: CalKind::Lunar,
        month: 3,
        day: 17,
        kind: OccasionKind::Official,
        fa: "میلاد رسول اکرم (ص) و امام جعفر صادق (ع)",
        en: "Birth of Prophet Muhammad and Imam Sadiq",
    },
    // ─── قمری: جمادی‌الاول/الثانی ──────────────────────────────
    Occasion {
        cal: CalKind::Lunar,
        month: 5,
        day: 5,
        kind: OccasionKind::Religious,
        fa: "ولادت حضرت زینب (س)",
        en: "Birth of Zainab bint Ali",
    },
    Occasion {
        cal: CalKind::Lunar,
        month: 6,
        day: 3,
        kind: OccasionKind::Official,
        fa: "شهادت حضرت فاطمه زهرا (س)",
        en: "Martyrdom of Fatimah",
    },
    // ─── قمری: رجب ─────────────────────────────────────────────
    Occasion {
        cal: CalKind::Lunar,
        month: 7,
        day: 13,
        kind: OccasionKind::Official,
        fa: "ولادت امام علی (ع)؛ روز پدر",
        en: "Birth of Imam Ali, Father's Day",
    },
    Occasion {
        cal: CalKind::Lunar,
        month: 7,
        day: 27,
        kind: OccasionKind::Official,
        fa: "عید مبعث رسول اکرم (ص)",
        en: "Eid al-Mab'ath",
    },
    // ─── قمری: شعبان ───────────────────────────────────────────
    Occasion {
        cal: CalKind::Lunar,
        month: 8,
        day: 3,
        kind: OccasionKind::Religious,
        fa: "ولادت امام حسین (ع)",
        en: "Birth of Imam Husayn",
    },
    Occasion {
        cal: CalKind::Lunar,
        month: 8,
        day: 15,
        kind: OccasionKind::Official,
        fa: "ولادت حضرت قائم (عج)؛ نیمهٔ شعبان",
        en: "Mid-Shaban, Birth of Imam Mahdi",
    },
    // ─── قمری: رمضان ───────────────────────────────────────────
    Occasion {
        cal: CalKind::Lunar,
        month: 9,
        day: 19,
        kind: OccasionKind::Religious,
        fa: "شب قدر",
        en: "Laylat al-Qadr (1st)",
    },
    Occasion {
        cal: CalKind::Lunar,
        month: 9,
        day: 21,
        kind: OccasionKind::Official,
        fa: "شهادت امام علی (ع)؛ شب قدر",
        en: "Martyrdom of Imam Ali, Laylat al-Qadr",
    },
    Occasion {
        cal: CalKind::Lunar,
        month: 9,
        day: 23,
        kind: OccasionKind::Religious,
        fa: "شب قدر",
        en: "Laylat al-Qadr (3rd)",
    },
    // ─── قمری: شوال ────────────────────────────────────────────
    Occasion {
        cal: CalKind::Lunar,
        month: 10,
        day: 1,
        kind: OccasionKind::Official,
        fa: "عید سعید فطر",
        en: "Eid al-Fitr",
    },
    Occasion {
        cal: CalKind::Lunar,
        month: 10,
        day: 2,
        kind: OccasionKind::Official,
        fa: "عید سعید فطر",
        en: "Eid al-Fitr holiday",
    },
    Occasion {
        cal: CalKind::Lunar,
        month: 10,
        day: 25,
        kind: OccasionKind::Official,
        fa: "شهادت امام جعفر صادق (ع)",
        en: "Martyrdom of Imam Sadiq",
    },
    // ─── قمری: ذی‌الحجه ────────────────────────────────────────
    Occasion {
        cal: CalKind::Lunar,
        month: 12,
        day: 9,
        kind: OccasionKind::Religious,
        fa: "روز عرفه",
        en: "Day of Arafah",
    },
    Occasion {
        cal: CalKind::Lunar,
        month: 12,
        day: 10,
        kind: OccasionKind::Official,
        fa: "عید سعید قربان",
        en: "Eid al-Adha",
    },
    Occasion {
        cal: CalKind::Lunar,
        month: 12,
        day: 18,
        kind: OccasionKind::Official,
        fa: "عید سعید غدیر خم",
        en: "Eid al-Ghadir",
    },
    // ─── میلادی / جهانی ────────────────────────────────────────
    Occasion {
        cal: CalKind::Greg,
        month: 1,
        day: 1,
        kind: OccasionKind::World,
        fa: "آغاز سال نو میلادی",
        en: "New Year's Day",
    },
    Occasion {
        cal: CalKind::Greg,
        month: 2,
        day: 14,
        kind: OccasionKind::World,
        fa: "روز والنتاین",
        en: "Valentine's Day",
    },
    Occasion {
        cal: CalKind::Greg,
        month: 2,
        day: 21,
        kind: OccasionKind::World,
        fa: "روز جهانی زبان مادری",
        en: "International Mother Language Day",
    },
    Occasion {
        cal: CalKind::Greg,
        month: 3,
        day: 8,
        kind: OccasionKind::World,
        fa: "روز جهانی زن",
        en: "International Women's Day",
    },
    Occasion {
        cal: CalKind::Greg,
        month: 4,
        day: 7,
        kind: OccasionKind::World,
        fa: "روز جهانی بهداشت",
        en: "World Health Day",
    },
    Occasion {
        cal: CalKind::Greg,
        month: 4,
        day: 22,
        kind: OccasionKind::World,
        fa: "روز زمین",
        en: "Earth Day",
    },
    Occasion {
        cal: CalKind::Greg,
        month: 5,
        day: 1,
        kind: OccasionKind::World,
        fa: "روز جهانی کارگر",
        en: "International Workers' Day",
    },
    Occasion {
        cal: CalKind::Greg,
        month: 5,
        day: 18,
        kind: OccasionKind::World,
        fa: "روز جهانی موزه",
        en: "International Museum Day",
    },
    Occasion {
        cal: CalKind::Greg,
        month: 6,
        day: 5,
        kind: OccasionKind::World,
        fa: "روز جهانی محیط زیست",
        en: "World Environment Day",
    },
    Occasion {
        cal: CalKind::Greg,
        month: 6,
        day: 21,
        kind: OccasionKind::World,
        fa: "روز جهانی موسیقی",
        en: "World Music Day",
    },
    Occasion {
        cal: CalKind::Greg,
        month: 9,
        day: 21,
        kind: OccasionKind::World,
        fa: "روز جهانی صلح",
        en: "International Day of Peace",
    },
    Occasion {
        cal: CalKind::Greg,
        month: 9,
        day: 30,
        kind: OccasionKind::World,
        fa: "روز جهانی ترجمه",
        en: "International Translation Day",
    },
    Occasion {
        cal: CalKind::Greg,
        month: 10,
        day: 5,
        kind: OccasionKind::World,
        fa: "روز جهانی معلم",
        en: "World Teachers' Day",
    },
    Occasion {
        cal: CalKind::Greg,
        month: 10,
        day: 16,
        kind: OccasionKind::World,
        fa: "روز جهانی غذا",
        en: "World Food Day",
    },
    Occasion {
        cal: CalKind::Greg,
        month: 11,
        day: 15,
        kind: OccasionKind::World,
        fa: "روز جهانی فلسفه",
        en: "World Philosophy Day",
    },
    Occasion {
        cal: CalKind::Greg,
        month: 11,
        day: 20,
        kind: OccasionKind::World,
        fa: "روز جهانی کودک",
        en: "World Children's Day",
    },
    Occasion {
        cal: CalKind::Greg,
        month: 12,
        day: 1,
        kind: OccasionKind::World,
        fa: "روز جهانی ایدز",
        en: "World AIDS Day",
    },
    Occasion {
        cal: CalKind::Greg,
        month: 12,
        day: 10,
        kind: OccasionKind::World,
        fa: "روز جهانی حقوق بشر",
        en: "Human Rights Day",
    },
    Occasion {
        cal: CalKind::Greg,
        month: 12,
        day: 25,
        kind: OccasionKind::World,
        fa: "کریسمس",
        en: "Christmas",
    },
];

/// یک مناسبتِ پیداشده برای یک روز (اشاره به مناسبت ثابت یا مناسبت محاسبه‌ای)
#[derive(Clone, Debug, serde::Serialize)]
pub struct DayOccasion {
    pub kind: OccasionKind,
    pub fa: String,
    pub en: String,
    pub computed: bool,
}

/// مناسبت‌های محاسبه‌ای روز (به تقویم‌های چرخشی وابسته است):
/// • آخرین روز صفر: شهادت امام رضا (ع) — تعطیل رسمی
/// • جمعهٔ آخر رمضان: روز جهانی قدس — تعطیل رسمی
/// • آخرین چهارشنبهٔ اسفند: چهارشنبه‌سوری
fn computed_occasions(jdn: i64, hijri_offset: i32) -> Vec<DayOccasion> {
    let mut out = Vec::new();
    let wd = weekday(jdn);

    // آخرین روز صفر
    let h = hijri::from_jdn(jdn + hijri_offset as i64);
    if h.month == 2 {
        if let Some(start) = hijri::to_jdn(h.year, 2, 1) {
            let len = hijri::days_in_month(h.year, 2);
            if jdn + hijri_offset as i64 == start + len as i64 - 1 {
                out.push(DayOccasion {
                    kind: OccasionKind::Official,
                    fa: "شهادت امام رضا (ع)؛ آخرین روز صفر".into(),
                    en: "Martyrdom of Imam Reza, last day of Safar".into(),
                    computed: true,
                });
            }
        }
    }

    // جمعهٔ آخر ماه رمضان: روز قدس
    if h.month == 9 && wd == 6 {
        if let Some(start) = hijri::to_jdn(h.year, 9, 1) {
            let len = hijri::days_in_month(h.year, 9);
            let end = start + len as i64 - 1;
            // آخرین جمعهٔ ماه رمضان است اگر جمعهٔ دیگری پس از آن در ماه نباشد
            if jdn + hijri_offset as i64 >= end - 6 {
                out.push(DayOccasion {
                    kind: OccasionKind::Official,
                    fa: "روز جهانی قدس".into(),
                    en: "International Quds Day".into(),
                    computed: true,
                });
            }
        }
    }

    // آخرین چهارشنبهٔ اسفند: چهارشنبه‌سوری
    let j = jalali::from_jdn(jdn);
    if j.month == 12 && wd == 3 {
        if let Some(start) = jalali::to_jdn(j.year, 12, 1) {
            let len = jalali::days_in_month(j.year, 12);
            let end = start + len as i64 - 1;
            if jdn >= end - 6 {
                out.push(DayOccasion {
                    kind: OccasionKind::Cultural,
                    fa: "چهارشنبه‌سوری".into(),
                    en: "Chaharshanbe Suri".into(),
                    computed: true,
                });
            }
        }
    }

    out
}

/// عدد روز ژولینی → روز هفته (۰ = شنبه … ۶ = جمعه)
pub fn weekday(jdn: i64) -> usize {
    ((jdn + 2) % 7) as usize
}

/// همهٔ مناسبت‌های یک روز مشخص (شمسی + قمری + میلادی + محاسبه‌ای)
pub fn occasions_for_jdn(jdn: i64, hijri_offset: i32) -> Vec<DayOccasion> {
    let j = jalali::from_jdn(jdn);
    let g = gregorian::from_jdn(jdn);
    let h = hijri::from_jdn(jdn + hijri_offset as i64);

    let mut out: Vec<DayOccasion> = EVENTS
        .iter()
        .filter(|e| match e.cal {
            CalKind::Solar => e.month == j.month && e.day == j.day,
            CalKind::Lunar => e.month == h.month && e.day == h.day,
            CalKind::Greg => e.month == g.month && e.day == g.day,
        })
        .map(|e| DayOccasion {
            kind: e.kind,
            fa: e.fa.into(),
            en: e.en.into(),
            computed: false,
        })
        .collect();

    out.extend(computed_occasions(jdn, hijri_offset));
    out
}

/// آیا این روز تعطیل رسمی است؟ (بدون احتساب جمعه‌ها)
pub fn is_holiday(jdn: i64, hijri_offset: i32) -> bool {
    occasions_for_jdn(jdn, hijri_offset)
        .iter()
        .any(|o| o.kind.is_holiday())
}

/// جست‌وجو در مناسبت‌ها (فارسی یا انگلیسی، حروف کوچک)
pub fn search(query: &str, limit: usize) -> Vec<&'static Occasion> {
    let q = query.trim().to_lowercase();
    if q.is_empty() {
        return Vec::new();
    }
    EVENTS
        .iter()
        .filter(|e| e.fa.to_lowercase().contains(&q) || e.en.to_lowercase().contains(&q))
        .take(limit)
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    /// تعداد تعطیلات رسمی ثابت سال شمسی باید ۱۰ باشد:
    /// ۱، ۲، ۳، ۴، ۱۲، ۱۳ فروردین + ۱۴، ۱۵ خرداد + ۲۲ بهمن + ۲۹ اسفند
    #[test]
    fn solar_official_holidays() {
        let n = EVENTS
            .iter()
            .filter(|e| e.cal == CalKind::Solar && e.kind.is_holiday())
            .count();
        assert_eq!(n, 10);
    }

    #[test]
    fn lunar_official_holidays() {
        // ۱۶ مناسبت قمری ثابت + ۲ محاسبه‌ای (آخر صفر و جمعهٔ آخر رمضان)
        let n = EVENTS
            .iter()
            .filter(|e| e.cal == CalKind::Lunar && e.kind.is_holiday())
            .count();
        assert_eq!(n, 16);
    }

    #[test]
    fn weekday_anchors() {
        // ۲۰ مارس ۲۰۲۴ (۱ فروردین ۱۴۰۳) چهارشنبه است
        assert_eq!(weekday(gregorian::to_jdn(2024, 3, 20).unwrap()), 4);
        // ۲۱ دسامبر ۲۰۲۶ دوشنبه است
        assert_eq!(weekday(gregorian::to_jdn(2026, 12, 21).unwrap()), 2);
        // ۱ ژانویهٔ ۲۰۰۰ (J2000) شنبه است
        assert_eq!(weekday(2451545), 0);
    }

    #[test]
    fn nowruz_1405_has_events() {
        let jdn = jalali::to_jdn(1405, 1, 1).unwrap();
        let occ = occasions_for_jdn(jdn, 0);
        assert!(occ.iter().any(|o| o.fa.contains("نوروز")));
        assert!(is_holiday(jdn, 0));
    }

    #[test]
    fn search_works() {
        assert!(!search("نوروز", 10).is_empty());
        assert!(!search("hafez", 10).is_empty());
        assert!(search("غیرموجود-xyz", 10).is_empty());
    }
}
