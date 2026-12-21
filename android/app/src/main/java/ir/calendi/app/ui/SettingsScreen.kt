package ir.calendi.app.ui

import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import ir.calendi.app.AppSettings
import ir.calendi.app.model.Api

@Composable
fun SettingsScreen(settings: AppSettings) {
    val s = Str.of(settings.lang)
    val fa = settings.lang == "fa"
    val cs = MaterialTheme.colorScheme
    val cities = remember { Api.cities() }
    val conventions = listOf(
        "tehran" to (if (fa) "دانشگاه تهران" else "Tehran"),
        "mwl" to (if (fa) "لیگ جهانی اسلامی" else "MWL"),
        "isna" to "ISNA",
        "karachi" to (if (fa) "کراچی" else "Karachi"),
        "egypt" to (if (fa) "مصر" else "Egypt"),
        "makkah" to (if (fa) "ام‌القرا" else "Umm al-Qura"),
    )

    Column(
        Modifier.fillMaxWidth().padding(16.dp).verticalScroll(rememberScrollState()),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Text(s.settings, style = MaterialTheme.typography.titleLarge)

        ChipsRow(label = s.language, scrollable = true) {
            FilterChip(settings.lang == "fa", { settings.setLang("fa") }, { Text("فارسی") })
            Spacer(Modifier.width(8.dp))
            FilterChip(settings.lang == "en", { settings.setLang("en") }, { Text("English") })
        }

        ChipsRow(label = s.primaryCalendar, scrollable = true) {
            FilterChip(settings.cal == "jalali", { settings.setCal("jalali") }, { Text(s.solar) })
            Spacer(Modifier.width(8.dp))
            FilterChip(settings.cal == "greg", { settings.setCal("greg") }, { Text(s.gregorian) })
            Spacer(Modifier.width(8.dp))
            FilterChip(settings.cal == "hijri", { settings.setCal("hijri") }, { Text(s.lunar) })
        }

        ChipsRow(label = s.hijriAdjustment, scrollable = true) {
            (-2..2).forEach { off ->
                FilterChip(
                    settings.hijriOffset == off,
                    { settings.setHijriOffset(off) },
                    { Text(if (off > 0) "+$off" else "$off") },
                )
                Spacer(Modifier.width(8.dp))
            }
        }

        ChipsRow(label = s.convention, scrollable = true) {
            conventions.forEach { (id, label) ->
                FilterChip(settings.convention == id, { settings.setConvention(id) }, { Text(label) })
                Spacer(Modifier.width(8.dp))
            }
        }

        ChipsRow(label = s.city, scrollable = true) {
            cities.forEach { c ->
                FilterChip(
                    settings.cityId == c.id && !settings.hasCustomLocation,
                    { settings.setCity(c.id); settings.clearCustomLocation() },
                    { Text(if (fa) c.fa else c.en) },
                )
                Spacer(Modifier.width(8.dp))
            }
        }

        Spacer(Modifier.width(0.dp))
        Text(
            "${s.about} — ${s.version} 0.5.0",
            style = MaterialTheme.typography.bodySmall,
            color = cs.onSurfaceVariant,
        )
        Text(
            if (fa) "کلندی — تقویم فارسی با هستهٔ Rust" else "Calendi — Persian calendar powered by Rust",
            style = MaterialTheme.typography.bodySmall,
            color = cs.onSurfaceVariant,
        )
    }
}

@Composable
private fun ChipsRow(label: String, scrollable: Boolean, content: @Composable () -> Unit) {
    Column(Modifier.fillMaxWidth()) {
        Text(
            label,
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        if (scrollable) {
            Row(Modifier.padding(top = 4.dp).horizontalScroll(rememberScrollState())) { content() }
        } else {
            Row(Modifier.padding(top = 4.dp)) { content() }
        }
    }
}
