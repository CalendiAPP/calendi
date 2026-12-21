package ir.calendi.app.ui

import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.DateRange
import androidx.compose.material.icons.filled.Explore
import androidx.compose.material.icons.filled.Schedule
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.SwapHoriz
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import ir.calendi.app.AppSettings
import ir.calendi.app.model.Api
import ir.calendi.app.model.DayCell

/** صفحه‌های برنامه */
private enum class Screen { Calendar, Convert, Prayer, Qibla, Settings }

@Composable
fun CalendiApp(settings: AppSettings) {
    var current by rememberSaveable { mutableStateOf(Screen.Calendar) }
    // محاسبهٔ «امروز» از تاریخ دستگاه — با تغییر تنظیم قمری تازه می‌شود
    val today: DayCell? = remember(settings.hijriOffset) { Api.today(settings.hijriOffset) }
    val s = Str.of(settings.lang)

    CompositionLocalProvider(
        LocalLayoutDirection provides if (settings.lang == "fa") LayoutDirection.Rtl else LayoutDirection.Ltr
    ) {
        Scaffold(
            bottomBar = {
                NavigationBar {
                    NavigationBarItem(
                        selected = current == Screen.Calendar,
                        onClick = { current = Screen.Calendar },
                        icon = { Icon(Icons.Filled.DateRange, contentDescription = s.calendar) },
                        label = { Text(s.calendar) },
                    )
                    NavigationBarItem(
                        selected = current == Screen.Convert,
                        onClick = { current = Screen.Convert },
                        icon = { Icon(Icons.Filled.SwapHoriz, contentDescription = s.convert) },
                        label = { Text(s.convert) },
                    )
                    NavigationBarItem(
                        selected = current == Screen.Prayer,
                        onClick = { current = Screen.Prayer },
                        icon = { Icon(Icons.Filled.Schedule, contentDescription = s.prayer) },
                        label = { Text(s.prayer) },
                    )
                    NavigationBarItem(
                        selected = current == Screen.Qibla,
                        onClick = { current = Screen.Qibla },
                        icon = { Icon(Icons.Filled.Explore, contentDescription = s.qibla) },
                        label = { Text(s.qibla) },
                    )
                    NavigationBarItem(
                        selected = current == Screen.Settings,
                        onClick = { current = Screen.Settings },
                        icon = { Icon(Icons.Filled.Settings, contentDescription = s.settings) },
                        label = { Text(s.settings) },
                    )
                }
            },
        ) { padding ->
            if (today == null) {
                Text(text = s.nativeMissing, modifier = Modifier.padding(padding).padding(24.dp))
            } else {
                androidx.compose.foundation.layout.Box(Modifier.padding(padding)) {
                    when (current) {
                        Screen.Calendar -> CalendarScreen(settings, today)
                        Screen.Convert -> ConvertScreen(settings, today)
                        Screen.Prayer -> PrayerScreen(settings, today)
                        Screen.Qibla -> QiblaScreen(settings)
                        Screen.Settings -> SettingsScreen(settings)
                    }
                }
            }
        }
    }
}
