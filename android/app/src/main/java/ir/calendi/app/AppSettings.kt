package ir.calendi.app

import android.content.Context
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue

/** تنظیمات پایدار برنامه (SharedPreferences + وضعیت Compose). */
class AppSettings(context: Context) {
    private val prefs = context.getSharedPreferences("calendi", Context.MODE_PRIVATE)

    /** زبان رابط: fa / en */
    var lang by mutableStateOf(prefs.getString("lang", "fa") ?: "fa")
        private set

    /** تقویم اصلی نمایش: jalali / greg / hijri */
    var cal by mutableStateOf(prefs.getString("cal", "jalali") ?: "jalali")
        private set

    /** تنظیم تقویم قمری −۲..+۲ */
    var hijriOffset by mutableIntStateOf(prefs.getInt("hijri_offset", 0))
        private set

    /** قرارداد اوقات شرعی */
    var convention by mutableStateOf(prefs.getString("convention", "tehran") ?: "tehran")
        private set

    /** شهر پیش‌فرض اوقات شرعی */
    var cityId by mutableStateOf(prefs.getString("city", "tehran") ?: "tehran")
        private set

    /** مختصات سفارشی (GPS) در صورت انتخاب */
    var customLat by mutableStateOf(prefs.getFloat("custom_lat", Float.NaN).toDouble())
        private set
    var customLng by mutableStateOf(prefs.getFloat("custom_lng", Float.NaN).toDouble())
        private set
    var customTz by mutableStateOf(prefs.getFloat("custom_tz", Float.NaN).toDouble())
        private set

    val hasCustomLocation: Boolean
        get() = !customLat.isNaN() && !customLng.isNaN()

    // نام‌های JVM متفاوت از setterهای Compose (تداخل امضای JVM را می‌شکند)
    @JvmName("saveLang")
    fun setLang(value: String) { lang = value; prefs.edit().putString("lang", value).apply() }
    @JvmName("saveCal")
    fun setCal(value: String) { cal = value; prefs.edit().putString("cal", value).apply() }
    @JvmName("saveHijriOffset")
    fun setHijriOffset(value: Int) { hijriOffset = value; prefs.edit().putInt("hijri_offset", value).apply() }
    @JvmName("saveConvention")
    fun setConvention(value: String) { convention = value; prefs.edit().putString("convention", value).apply() }
    fun setCity(value: String) {
        cityId = value; prefs.edit().putString("city", value).apply()
    }

    fun setCustomLocation(lat: Double, lng: Double, tz: Double) {
        customLat = lat; customLng = lng; customTz = tz
        prefs.edit()
            .putFloat("custom_lat", lat.toFloat())
            .putFloat("custom_lng", lng.toFloat())
            .putFloat("custom_tz", tz.toFloat())
            .apply()
    }

    fun clearCustomLocation() {
        customLat = Double.NaN; customLng = Double.NaN; customTz = Double.NaN
        prefs.edit().remove("custom_lat").remove("custom_lng").remove("custom_tz").apply()
    }
}
