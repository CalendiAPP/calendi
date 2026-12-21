package ir.calendi.app.ui

/** رشته‌های رابط کاربری — دوزبانه برای تغییر زبان درون‌برنامه‌ای. */
interface Strings {
    val calendar: String
    val convert: String
    val prayer: String
    val qibla: String
    val settings: String
    val today: String
    val solar: String
    val gregorian: String
    val lunar: String
    val jalaliDate: String
    val gregDate: String
    val hijriDate: String
    val weekday: String
    val officialHoliday: String
    val convertBtn: String
    val year: String
    val month: String
    val day: String
    val invalidDate: String
    val language: String
    val appearance: String
    val primaryCalendar: String
    val hijriAdjustment: String
    val convention: String
    val city: String
    val myLocation: String
    val gpsNeeded: String
    val bearing: String
    val distanceToKaaba: String
    val kilometers: String
    val about: String
    val version: String
    val nativeMissing: String
    val noOccasion: String
    val fajr: String
    val sunrise: String
    val dhuhr: String
    val asr: String
    val sunset: String
    val maghrib: String
    val isha: String
    val midnight: String
    val litSectionTitle: String
    val litShahnameh: String
    val litHafez: String
    val litDailyPick: String
    val litAnotherStory: String
    val litAnotherGhazal: String
    val litBrowse: String
    val litReadAll: String
    val litPoems: String
    val litAnotherPoem: String
    fun yearOf(a: String): String
    fun seasonOf(s: String): String
    fun holidaysIn(n: Int): String
}

object Str {
    fun of(lang: String): Strings = if (lang == "fa") Fa else En

    object Fa : Strings {
        override val calendar = "تقویم"
        override val convert = "تبدیل"
        override val prayer = "اوقات شرعی"
        override val qibla = "قبله"
        override val settings = "تنظیمات"
        override val today = "امروز"
        override val solar = "شمسی"
        override val gregorian = "میلادی"
        override val lunar = "قمری"
        override val jalaliDate = "هجری شمسی"
        override val gregDate = "میلادی"
        override val hijriDate = "هجری قمری"
        override val weekday = "روز هفته"
        override val officialHoliday = "تعطیل رسمی"
        override val convertBtn = "تبدیل"
        override val year = "سال"
        override val month = "ماه"
        override val day = "روز"
        override val invalidDate = "تاریخ نامعتبر است"
        override val language = "زبان"
        override val appearance = "پویش"
        override val primaryCalendar = "تقویم اصلی"
        override val hijriAdjustment = "تنظیم تقویم قمری"
        override val convention = "قرارداد اوقات شرعی"
        override val city = "شهر"
        override val myLocation = "موقعیت من"
        override val gpsNeeded = "اجازهٔ مکان لازم است"
        override val bearing = "زاویهٔ قبله"
        override val distanceToKaaba = "فاصله تا کعبه"
        override val kilometers = "کیلومتر"
        override val about = "درباره"
        override val version = "نسخه"
        override val nativeMissing = "کتابخانهٔ Rust پیدا نشد — با cargo-ndk بسازید."
        override val noOccasion = "مناسبتی ثبت نشده است."
        override val fajr = "اذان صبح"
        override val sunrise = "طلوع آفتاب"
        override val dhuhr = "اذان ظهر"
        override val asr = "عصر"
        override val sunset = "غروب آفتاب"
        override val maghrib = "اذان مغرب"
        override val isha = "اذان عشا"
        override val midnight = "نیمه‌شب شرعی"
        override val litSectionTitle = "از شاهنامه و حافظ"
        override val litShahnameh = "شاهنامهٔ امروز"
        override val litHafez = "حافظِ امروز"
        override val litDailyPick = "انتخابِ امروز"
        override val litAnotherStory = "یک داستان دیگر"
        override val litAnotherGhazal = "یک غزل دیگر"
        override val litBrowse = "انتخاب از فهرست"
        override val litReadAll = "خواندن کامل"
        override val litPoems = "شعرِ امروز"
        override val litAnotherPoem = "یک شعر دیگر"
        override fun yearOf(a: String) = "سال $a"
        override fun seasonOf(s: String) = "فصل: $s"
        override fun holidaysIn(n: Int) = Util.faDigits(n.toString()) + " تعطیل رسمی"
    }

    object En : Strings {
        override val calendar = "Calendar"
        override val convert = "Converter"
        override val prayer = "Prayer Times"
        override val qibla = "Qibla"
        override val settings = "Settings"
        override val today = "Today"
        override val solar = "Solar"
        override val gregorian = "Gregorian"
        override val lunar = "Hijri"
        override val jalaliDate = "Jalali (Persian Solar)"
        override val gregDate = "Gregorian"
        override val hijriDate = "Hijri (Lunar)"
        override val weekday = "Weekday"
        override val officialHoliday = "Official holiday"
        override val convertBtn = "Convert"
        override val year = "Year"
        override val month = "Month"
        override val day = "Day"
        override val invalidDate = "Invalid date"
        override val language = "Language"
        override val appearance = "Appearance"
        override val primaryCalendar = "Primary calendar"
        override val hijriAdjustment = "Hijri adjustment"
        override val convention = "Prayer convention"
        override val city = "City"
        override val myLocation = "My location"
        override val gpsNeeded = "Location permission is required"
        override val bearing = "Qibla bearing"
        override val distanceToKaaba = "Distance to the Kaaba"
        override val kilometers = "km"
        override val about = "About"
        override val version = "Version"
        override val nativeMissing = "Rust library missing — build it with cargo-ndk first."
        override val noOccasion = "No occasions recorded."
        override val fajr = "Fajr"
        override val sunrise = "Sunrise"
        override val dhuhr = "Dhuhr"
        override val asr = "Asr"
        override val sunset = "Sunset"
        override val maghrib = "Maghrib"
        override val isha = "Isha"
        override val midnight = "Midnight"
        override val litSectionTitle = "From the Shahnameh & Hafez"
        override val litShahnameh = "Today's Shahnameh"
        override val litHafez = "Today's Hafez"
        override val litDailyPick = "Today's pick"
        override val litAnotherStory = "Another story"
        override val litAnotherGhazal = "Another ghazal"
        override val litBrowse = "Browse all"
        override val litReadAll = "Read full text"
        override val litPoems = "Today's poem"
        override val litAnotherPoem = "Another poem"
        override fun yearOf(a: String) = "Year of the $a"
        override fun seasonOf(s: String) = "Season: $s"
        override fun holidaysIn(n: Int) = "$n official holidays"
    }
}
