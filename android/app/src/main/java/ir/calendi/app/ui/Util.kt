package ir.calendi.app.ui

/** ابزارهای مشترک UI */
object Util {
    /** ارقام فارسی */
    fun faDigits(s: String): String = buildString {
        for (c in s) append(digitFa(c))
    }

    private fun digitFa(c: Char): Char = when (c) {
        in '0'..'9' -> '۰' + (c - '0')
        else -> c
    }

    /** ارقام لاتین (ورودی‌های کاربر) */
    fun enDigits(s: String): String = buildString {
        for (c in s) when (c) {
            in '۰'..'۹' -> append('0' + (c - '۰'))
            in '٠'..'٩' -> append('0' + (c - '٠'))
            else -> append(c)
        }
    }

    /** نمایش عدد بر اساس زبان */
    fun num(lang: String, n: Int): String = if (lang == "fa") faDigits(n.toString()) else n.toString()

    val JALALI_MONTHS_FA = listOf(
        "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
        "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند",
    )
    val GREG_MONTHS_FA = listOf(
        "ژانویه", "فوریه", "مارس", "آوریل", "مه", "ژوئن",
        "ژوئیه", "اوت", "سپتامبر", "اکتبر", "نوامبر", "دسامبر",
    )
    val GREG_MONTHS_EN = listOf(
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December",
    )
    val HIJRI_MONTHS_FA = listOf(
        "محرم", "صفر", "ربیع‌الاول", "ربیع‌الثانی", "جمادی‌الاول", "جمادی‌الثانی",
        "رجب", "شعبان", "رمضان", "شوال", "ذی‌القعده", "ذی‌الحجه",
    )
    val HIJRI_MONTHS_EN = listOf(
        "Muharram", "Safar", "Rabi al-Awwal", "Rabi al-Thani", "Jumada al-Awwal", "Jumada al-Thani",
        "Rajab", "Shaban", "Ramadan", "Shawwal", "Dhu al-Qadah", "Dhu al-Hijjah",
    )
    val WEEKDAYS_FA = listOf("شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه")
    val WEEKDAYS_SHORT_FA = listOf("ش", "ی", "د", "س", "چ", "پ", "ج")
    val WEEKDAYS_EN = listOf(
        "Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday",
    )
    val WEEKDAYS_SHORT_EN = listOf("Sa", "Su", "Mo", "Tu", "We", "Th", "Fr")

    val KIND_COLORS_FA = mapOf(
        "official" to "تعطیل رسمی",
        "religious" to "مذهبی",
        "national" to "ملی",
        "cultural" to "فرهنگی",
        "world" to "جهانی",
        "memorial" to "سالروز",
    )
}
