package ir.calendi.app.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import ir.calendi.app.AppSettings
import ir.calendi.app.model.Api
import ir.calendi.app.model.DayCell

@Composable
fun ConvertScreen(settings: AppSettings, today: DayCell) {
    val s = Str.of(settings.lang)
    val fa = settings.lang == "fa"
    val cs = MaterialTheme.colorScheme

    var cal by remember { mutableStateOf(settings.cal) }
    var y by remember { mutableStateOf(today.jy.toString()) }
    var m by remember { mutableStateOf(today.jm.toString()) }
    var d by remember { mutableStateOf(today.jd.toString()) }
    var result by remember { mutableStateOf<DayCell?>(null) }
    var error by remember { mutableStateOf(false) }

    fun run() {
        val yv = Util.enDigits(y).toIntOrNull()
        val mv = Util.enDigits(m).toIntOrNull()
        val dv = Util.enDigits(d).toIntOrNull()
        val r = if (yv == null || mv == null || dv == null) null
        else Api.convert(cal, yv, mv, dv, settings.hijriOffset)
        error = r == null
        result = r
    }

    Column(
        Modifier.fillMaxWidth().padding(16.dp).verticalScroll(rememberScrollState()),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Text(s.convert, style = MaterialTheme.typography.titleLarge)

        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            FilterChip(cal == "jalali", { cal = "jalali"; y = today.jy.toString(); m = today.jm.toString(); d = today.jd.toString() }, { Text(s.solar) })
            FilterChip(cal == "greg", { cal = "greg"; y = today.gy.toString(); m = today.gm.toString(); d = today.gd.toString() }, { Text(s.gregorian) })
            FilterChip(cal == "hijri", { cal = "hijri"; y = today.hy.toString(); m = today.hm.toString(); d = today.hd.toString() }, { Text(s.lunar) })
        }

        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
            OutlinedTextField(
                value = y, onValueChange = { y = it }, label = { Text(s.year) },
                modifier = Modifier.weight(1.4f), singleLine = true,
            )
            OutlinedTextField(
                value = m, onValueChange = { m = it }, label = { Text(s.month) },
                modifier = Modifier.weight(1f), singleLine = true,
            )
            OutlinedTextField(
                value = d, onValueChange = { d = it }, label = { Text(s.day) },
                modifier = Modifier.weight(1f), singleLine = true,
            )
        }

        Button(onClick = { run() }) { Text(s.convertBtn) }

        if (error) {
            Text(s.invalidDate, color = cs.error, style = MaterialTheme.typography.bodyMedium)
        }

        result?.let { r ->
            val rows = listOf(
                s.jalaliDate to "${Util.num(settings.lang, r.jd)} ${Util.JALALI_MONTHS_FA[r.jm - 1]} ${Util.num(settings.lang, r.jy)}",
                s.gregDate to "${Util.num(settings.lang, r.gd)} ${if (fa) Util.GREG_MONTHS_FA[r.gm - 1] else Util.GREG_MONTHS_EN[r.gm - 1]} ${Util.num(settings.lang, r.gy)}",
                s.hijriDate to "${Util.num(settings.lang, r.hd)} ${if (fa) Util.HIJRI_MONTHS_FA[r.hm - 1] else Util.HIJRI_MONTHS_EN[r.hm - 1]} ${Util.num(settings.lang, r.hy)}",
                s.weekday to (if (fa) Util.WEEKDAYS_FA[r.weekday] else Util.WEEKDAYS_EN[r.weekday]),
            )
            rows.forEach { (label, value) ->
                Row(
                    Modifier.fillMaxWidth()
                        .background(cs.surfaceVariant, RoundedCornerShape(12.dp))
                        .padding(horizontal = 14.dp, vertical = 12.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    Text(label, style = MaterialTheme.typography.bodySmall, color = cs.onSurfaceVariant)
                    Text(value, style = MaterialTheme.typography.titleMedium)
                }
            }
            if (r.occ.isNotEmpty()) {
                Spacer(Modifier.height(6.dp))
                r.occ.forEach { o ->
                    Text(
                        (if (fa) o.fa else o.en) + if (o.kind == "official") " — ${s.officialHoliday}" else "",
                        style = MaterialTheme.typography.bodyMedium,
                        color = if (o.kind == "official") cs.error else cs.onSurface,
                    )
                }
            }
        }
    }
}
