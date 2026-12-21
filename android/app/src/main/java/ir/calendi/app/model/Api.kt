package ir.calendi.app.model

import ir.calendi.app.core.Native
import org.json.JSONArray
import org.json.JSONObject

/** لایهٔ ارتباط با هستهٔ Rust — همان API JSON مشترک با وب. */
object Api {
    private fun call(request: JSONObject): JSONObject =
        try {
            JSONObject(Native.handle(request.toString()))
        } catch (e: Exception) {
            JSONObject().put("error", e.message ?: "native error")
        }

    fun month(cal: String, y: Int, m: Int, hijriOffset: Int, todayJdn: Long): MonthData? {
        val res = call(
            JSONObject()
                .put("t", "month").put("cal", cal).put("y", y).put("m", m)
                .put("hijri_offset", hijriOffset).put("today_jdn", todayJdn)
        )
        if (res.has("error")) return null
        return MonthData(
            cal = cal, y = y, m = m,
            monthNameFa = res.getString("monthNameFa"),
            monthNameEn = res.getString("monthNameEn"),
            holidaysCount = res.getInt("holidaysCount"),
            animalFa = res.optString("animalFa"),
            animalEn = res.optString("animalEn"),
            seasonFa = res.optString("seasonFa"),
            seasonEn = res.optString("seasonEn"),
            weeks = res.getJSONArray("weeks").mapWeeks(),
        )
    }

    fun day(jdn: Long, hijriOffset: Int, todayJdn: Long): DayCell? {
        val res = call(
            JSONObject().put("t", "day").put("jdn", jdn)
                .put("hijri_offset", hijriOffset).put("today_jdn", todayJdn)
        )
        if (res.has("error")) return null
        return parseDay(res)
    }

    /** «امروز» از تاریخ محلی دستگاه. */
    fun today(hijriOffset: Int): DayCell? {
        val cal = java.util.Calendar.getInstance()
        return convert(
            "greg", cal.get(java.util.Calendar.YEAR),
            cal.get(java.util.Calendar.MONTH) + 1,
            cal.get(java.util.Calendar.DAY_OF_MONTH), hijriOffset
        )
    }

    fun convert(cal: String, y: Int, m: Int, d: Int, hijriOffset: Int): DayCell? {
        val res = call(
            JSONObject().put("t", "convert").put("cal", cal)
                .put("y", y).put("m", m).put("d", d)
                .put("hijri_offset", hijriOffset)
        )
        if (res.has("error")) return null
        return parseDay(res)
    }

    fun prayer(jdn: Long, lat: Double, lng: Double, tz: Double, convention: String): PrayerTimes? {
        val res = call(
            JSONObject().put("t", "prayer").put("jdn", jdn)
                .put("lat", lat).put("lng", lng).put("tz", tz)
                .put("convention", convention)
        )
        if (res.has("error")) return null
        return PrayerTimes(
            fajr = res.getString("fajrFmt"),
            sunrise = res.getString("sunriseFmt"),
            dhuhr = res.getString("dhuhrFmt"),
            asr = res.getString("asrFmt"),
            sunset = res.getString("sunsetFmt"),
            maghrib = res.getString("maghribFmt"),
            isha = res.getString("ishaFmt"),
            midnight = res.getString("midnightFmt"),
        )
    }

    fun qibla(lat: Double, lng: Double): Qibla? {
        val res = call(JSONObject().put("t", "qibla").put("lat", lat).put("lng", lng))
        if (res.has("error")) return null
        return Qibla(bearing = res.getDouble("bearing"), distanceKm = res.getDouble("distanceKm"))
    }

    fun search(q: String): List<SearchResult> {
        val res = call(JSONObject().put("t", "search").put("q", q))
        val out = mutableListOf<SearchResult>()
        val arr: JSONArray = res.optJSONArray("results") ?: return out
        for (i in 0 until arr.length()) {
            val o = arr.getJSONObject(i)
            out.add(
                SearchResult(
                    cal = o.getString("cal"), month = o.getInt("month"), day = o.getInt("day"),
                    fa = o.getString("fa"), en = o.getString("en"),
                    holiday = o.getBoolean("holiday"),
                )
            )
        }
        return out
    }

    fun cities(): List<City> {
        val res = call(JSONObject().put("t", "cities"))
        val out = mutableListOf<City>()
        val arr: JSONArray = res.getJSONArray("cities")
        for (i in 0 until arr.length()) {
            val o = arr.getJSONObject(i)
            out.add(
                City(
                    id = o.getString("id"), fa = o.getString("fa"), en = o.getString("en"),
                    lat = o.getDouble("lat"), lng = o.getDouble("lng"), tz = o.getDouble("tz"),
                )
            )
        }
        return out
    }

    private fun JSONArray.mapWeeks(): List<List<DayCell>> {
        val weeks = mutableListOf<List<DayCell>>()
        for (w in 0 until length()) {
            val row = getJSONArray(w)
            val days = mutableListOf<DayCell>()
            for (d in 0 until row.length()) days.add(parseDay(row.getJSONObject(d)))
            weeks.add(days)
        }
        return weeks
    }

    private fun parseDay(o: JSONObject): DayCell = DayCell(
        jdn = o.getLong("jdn"),
        jy = o.getJSONObject("jalali").getInt("y"),
        jm = o.getJSONObject("jalali").getInt("m"),
        jd = o.getJSONObject("jalali").getInt("d"),
        gy = o.getJSONObject("greg").getInt("y"),
        gm = o.getJSONObject("greg").getInt("m"),
        gd = o.getJSONObject("greg").getInt("d"),
        hy = o.getJSONObject("hijri").getInt("y"),
        hm = o.getJSONObject("hijri").getInt("m"),
        hd = o.getJSONObject("hijri").getInt("d"),
        weekday = o.getInt("weekday"),
        friday = o.getBoolean("friday"),
        today = o.getBoolean("today"),
        holiday = o.getBoolean("holiday"),
        other = o.getBoolean("other"),
        occ = o.getJSONArray("occ").let { arr ->
            (0 until arr.length()).map { i ->
                val x = arr.getJSONObject(i)
                Occ(
                    fa = x.getString("fa"), en = x.getString("en"),
                    kind = x.getString("kind"), computed = x.getBoolean("computed"),
                )
            }
        },
        titleFa = o.getString("titleFa"),
        titleEn = o.getString("titleEn"),
        animalFa = o.optString("animalFa"),
        animalEn = o.optString("animalEn"),
        seasonFa = o.optString("seasonFa"),
        seasonEn = o.optString("seasonEn"),
    )
}

data class Occ(val fa: String, val en: String, val kind: String, val computed: Boolean)

data class DayCell(
    val jdn: Long,
    val jy: Int, val jm: Int, val jd: Int,
    val gy: Int, val gm: Int, val gd: Int,
    val hy: Int, val hm: Int, val hd: Int,
    val weekday: Int,
    val friday: Boolean,
    val today: Boolean,
    val holiday: Boolean,
    val other: Boolean,
    val occ: List<Occ>,
    val titleFa: String,
    val titleEn: String,
    val animalFa: String,
    val animalEn: String,
    val seasonFa: String,
    val seasonEn: String,
)

data class MonthData(
    val cal: String,
    val y: Int,
    val m: Int,
    val monthNameFa: String,
    val monthNameEn: String,
    val holidaysCount: Int,
    val animalFa: String,
    val animalEn: String,
    val seasonFa: String,
    val seasonEn: String,
    val weeks: List<List<DayCell>>,
)

data class PrayerTimes(
    val fajr: String, val sunrise: String, val dhuhr: String, val asr: String,
    val sunset: String, val maghrib: String, val isha: String, val midnight: String,
)

data class Qibla(val bearing: Double, val distanceKm: Double)

data class City(
    val id: String, val fa: String, val en: String,
    val lat: Double, val lng: Double, val tz: Double,
)

data class SearchResult(
    val cal: String, val month: Int, val day: Int,
    val fa: String, val en: String, val holiday: Boolean,
)
