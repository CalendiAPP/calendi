package ir.calendi.app.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.NavigateBefore
import androidx.compose.material.icons.automirrored.filled.NavigateNext
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import ir.calendi.app.AppSettings
import ir.calendi.app.model.Api
import ir.calendi.app.model.DayCell

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CalendarScreen(settings: AppSettings, today: DayCell) {
    val s = Str.of(settings.lang)
    val fa = settings.lang == "fa"

    fun dayOf(cell: DayCell): Int = when (settings.cal) {
        "greg" -> cell.gd
        "hijri" -> cell.hd
        else -> cell.jd
    }

    var y by rememberSaveable(settings.cal) {
        mutableIntStateOf(if (settings.cal == "greg") today.gy else if (settings.cal == "hijri") today.hy else today.jy)
    }
    var m by rememberSaveable(settings.cal) {
        mutableIntStateOf(if (settings.cal == "greg") today.gm else if (settings.cal == "hijri") today.hm else today.jm)
    }
    var selected by remember { mutableStateOf<DayCell?>(null) }

    val month = remember(settings.cal, y, m, settings.hijriOffset) {
        Api.month(settings.cal, y, m, settings.hijriOffset, today.jdn)
    }

    Column(Modifier.fillMaxWidth().padding(horizontal = 12.dp).verticalScroll(rememberScrollState())) {
        // ─── نوار فصلی (سبک time.ir — بر پایهٔ ماه تقویم جلالی) ───
        SeasonBand(if (settings.cal == "jalali") m else today.jm)
        // ─── سربرگ ماه ───
        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
            IconButton(onClick = { shiftMonth(settings, { y = it }, { m = it }, y, m, -1) }) {
                Icon(
                    if (fa) Icons.AutoMirrored.Filled.NavigateNext else Icons.AutoMirrored.Filled.NavigateBefore,
                    contentDescription = null,
                )
            }
            Column(Modifier.weight(1f), horizontalAlignment = Alignment.CenterHorizontally) {
                val name = if (fa) month?.monthNameFa else month?.monthNameEn
                Text("$name ${Util.num(settings.lang, y)}", style = MaterialTheme.typography.titleLarge)
                month?.let {
                    val meta = listOf(
                        s.yearOf(if (fa) it.animalFa else it.animalEn),
                        s.seasonOf(if (fa) it.seasonFa else it.seasonEn),
                        s.holidaysIn(it.holidaysCount),
                    )
                    Text(
                        meta.joinToString("  ·  "),
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
            IconButton(onClick = { shiftMonth(settings, { y = it }, { m = it }, y, m, +1) }) {
                Icon(
                    if (fa) Icons.AutoMirrored.Filled.NavigateBefore else Icons.AutoMirrored.Filled.NavigateNext,
                    contentDescription = null,
                )
            }
        }

        // ─── دکمهٔ امروز و سوییچ تقویم ───
        Row(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
        ) {
            FilterChip(
                selected = settings.cal == "jalali",
                onClick = { settings.setCal("jalali") },
                label = { Text(s.solar) },
            )
            FilterChip(
                selected = settings.cal == "greg",
                onClick = { settings.setCal("greg") },
                label = { Text(s.gregorian) },
            )
            FilterChip(
                selected = settings.cal == "hijri",
                onClick = { settings.setCal("hijri") },
                label = { Text(s.lunar) },
            )
            Spacer(Modifier.weight(1f))
            Text(
                s.today,
                style = MaterialTheme.typography.labelLarge,
                color = MaterialTheme.colorScheme.primary,
                modifier = Modifier
                    .clickable {
                        y = if (settings.cal == "greg") today.gy else if (settings.cal == "hijri") today.hy else today.jy
                        m = if (settings.cal == "greg") today.gm else if (settings.cal == "hijri") today.hm else today.jm
                    }
                    .padding(8.dp),
            )
        }

        // ─── سربرگ روزهای هفته ───
        val wd = if (fa) Util.WEEKDAYS_SHORT_FA else Util.WEEKDAYS_SHORT_EN
        Row(Modifier.fillMaxWidth()) {
            wd.forEachIndexed { i, w ->
                Text(
                    w,
                    modifier = Modifier.weight(1f),
                    textAlign = TextAlign.Center,
                    style = MaterialTheme.typography.labelSmall,
                    color = if (i == 6) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }

        // ─── شبکهٔ روزها ───
        month?.weeks?.forEach { week ->
            Row(Modifier.fillMaxWidth().padding(vertical = 1.dp)) {
                week.forEach { cell ->
                    DayCellView(
                        cell = cell,
                        day = dayOf(cell),
                        fa = fa,
                        selected = selected?.jdn == cell.jdn,
                        modifier = Modifier.weight(1f).padding(1.dp),
                    ) { selected = cell }
                }
            }
        }

        // ─── ادبیات: داستانِ روزِ شاهنامه و غزلِ روزِ حافظ ───
        LiteratureSection(settings, today)
    }

    // ─── جزئیات روز ───
    selected?.let { sel ->
        ModalBottomSheet(onDismissRequest = { selected = null }) {
            DayDetail(settings, sel, Modifier.padding(horizontal = 20.dp))
            Spacer(Modifier.height(28.dp))
        }
    }
}

private fun shiftMonth(settings: AppSettings, setY: (Int) -> Unit, setM: (Int) -> Unit, y: Int, m: Int, delta: Int) {
    var nm = m + delta
    var ny = y
    if (nm > 12) { nm = 1; ny += 1 }
    if (nm < 1) { nm = 12; ny -= 1 }
    setY(ny)
    setM(nm)
}

@Composable
private fun DayCellView(
    cell: DayCell,
    day: Int,
    fa: Boolean,
    selected: Boolean,
    modifier: Modifier = Modifier,
    onClick: () -> Unit,
) {
    val cs = MaterialTheme.colorScheme
    val bg = when {
        selected -> cs.primary.copy(alpha = 0.18f)
        cell.holiday -> cs.error.copy(alpha = 0.08f)
        else -> Color.Transparent
    }
    val fg = when {
        cell.other -> cs.onSurfaceVariant.copy(alpha = 0.4f)
        cell.holiday -> cs.error
        cell.friday -> cs.primary
        else -> cs.onSurface
    }
    Box(
        modifier = modifier
            .aspectRatio(1f)
            .background(bg, RoundedCornerShape(12.dp))
            .border(
                width = if (cell.today || selected) 1.5.dp else 0.dp,
                color = if (selected) cs.primary else if (cell.today) cs.primary else Color.Transparent,
                shape = RoundedCornerShape(12.dp),
            )
            .clickable(onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Text(
                Util.num(if (fa) "fa" else "en", day),
                style = MaterialTheme.typography.titleMedium,
                color = fg,
            )
            Text(
                Util.num(if (fa) "fa" else "en", cell.gd),
                style = MaterialTheme.typography.labelSmall,
                color = fg.copy(alpha = 0.6f),
            )
        }
        if (cell.today) {
            Box(
                Modifier
                    .align(Alignment.TopEnd)
                    .padding(6.dp)
                    .size(7.dp)
                    .background(cs.primary, CircleShape),
            )
        }
    }
}

@Composable
fun DayDetail(settings: AppSettings, cell: DayCell, modifier: Modifier = Modifier) {
    val s = Str.of(settings.lang)
    val fa = settings.lang == "fa"
    val cs = MaterialTheme.colorScheme

    Column(modifier.verticalScroll(rememberScrollState())) {
        Text(if (fa) cell.titleFa else cell.titleEn, style = MaterialTheme.typography.titleLarge)
        Text(
            "${if (fa) cell.animalFa else cell.animalEn} · ${if (fa) cell.seasonFa else cell.seasonEn}",
            style = MaterialTheme.typography.bodySmall,
            color = cs.onSurfaceVariant,
        )
        Spacer(Modifier.height(12.dp))

        val rows = listOf(
            s.jalaliDate to "${Util.num(settings.lang, cell.jd)} ${Util.JALALI_MONTHS_FA[cell.jm - 1]} ${Util.num(settings.lang, cell.jy)}",
            s.gregDate to "${Util.num(settings.lang, cell.gd)} ${if (fa) Util.GREG_MONTHS_FA[cell.gm - 1] else Util.GREG_MONTHS_EN[cell.gm - 1]} ${Util.num(settings.lang, cell.gy)}",
            s.hijriDate to "${Util.num(settings.lang, cell.hd)} ${if (fa) Util.HIJRI_MONTHS_FA[cell.hm - 1] else Util.HIJRI_MONTHS_EN[cell.hm - 1]} ${Util.num(settings.lang, cell.hy)}",
        )
        rows.forEach { (label, value) ->
            Row(
                Modifier.fillMaxWidth().padding(vertical = 4.dp)
                    .background(cs.surfaceVariant, RoundedCornerShape(12.dp))
                    .padding(horizontal = 14.dp, vertical = 10.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Text(label, style = MaterialTheme.typography.bodySmall, color = cs.onSurfaceVariant)
                Text(value, style = MaterialTheme.typography.titleMedium)
            }
        }

        Spacer(Modifier.height(12.dp))
        if (cell.occ.isEmpty()) {
            Text(s.noOccasion, style = MaterialTheme.typography.bodyMedium, color = cs.onSurfaceVariant)
        } else {
            cell.occ.forEach { o ->
                Row(
                    Modifier.fillMaxWidth().padding(vertical = 3.dp)
                        .background(
                            (if (o.kind == "official") cs.error else cs.secondary).copy(alpha = 0.1f),
                            RoundedCornerShape(10.dp),
                        )
                        .padding(horizontal = 14.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Box(
                        Modifier.size(8.dp).background(
                            if (o.kind == "official") cs.error else cs.secondary,
                            CircleShape,
                        ),
                    )
                    Spacer(Modifier.width(8.dp))
                    Text(
                        if (fa) o.fa else o.en,
                        style = MaterialTheme.typography.bodyMedium,
                    )
                }
            }
        }
    }
}
