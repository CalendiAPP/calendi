package ir.calendi.app.ui

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.background
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.core.content.ContextCompat
import ir.calendi.app.AppSettings
import ir.calendi.app.model.Api
import ir.calendi.app.model.DayCell
import java.util.TimeZone

@Composable
fun PrayerScreen(settings: AppSettings, today: DayCell) {
    val s = Str.of(settings.lang)
    val fa = settings.lang == "fa"
    val cs = MaterialTheme.colorScheme
    val context = LocalContext.current

    val cities = remember { Api.cities() }
    val city = cities.firstOrNull { it.id == settings.cityId } ?: cities.firstOrNull()

    var gpsLat by remember { mutableStateOf(settings.customLat) }
    var gpsLng by remember { mutableStateOf(settings.customLng) }
    var gpsTz by remember { mutableStateOf(settings.customTz) }
    var gpsError by remember { mutableStateOf(false) }

    val useGps = !gpsLat.isNaN() && !gpsLng.isNaN()
    val lat = if (useGps) gpsLat else city?.lat ?: 35.6892
    val lng = if (useGps) gpsLng else city?.lng ?: 51.389
    val tz = if (useGps) gpsTz else city?.tz ?: 3.5

    val times = remember(today.jdn, lat, lng, tz, settings.convention) {
        Api.prayer(today.jdn, lat, lng, tz, settings.convention)
    }

    val permissionLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted ->
        if (granted) fetchLocation(context) { lat, lng ->
            gpsLat = lat; gpsLng = lng
            gpsTz = TimeZone.getDefault().getOffset(System.currentTimeMillis()) / 3_600_000.0
            settings.setCustomLocation(lat, lng, gpsTz)
        } else gpsError = true
    }

    Column(Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text(if (fa) "اوقات شرعی — ${if (useGps) "موقعیت من" else city?.fa ?: ""}"
             else "Prayer Times — ${if (useGps) "My location" else city?.en ?: ""}",
            style = MaterialTheme.typography.titleLarge)

        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            OutlinedButton(onClick = {
                if (ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_FINE_LOCATION)
                    == PackageManager.PERMISSION_GRANTED
                ) {
                    fetchLocation(context) { lat, lng ->
                        gpsLat = lat; gpsLng = lng
                        gpsTz = TimeZone.getDefault().getOffset(System.currentTimeMillis()) / 3_600_000.0
                        settings.setCustomLocation(lat, lng, gpsTz)
                    }
                } else {
                    permissionLauncher.launch(Manifest.permission.ACCESS_FINE_LOCATION)
                }
            }) { Text(s.myLocation) }
            OutlinedButton(onClick = {
                settings.clearCustomLocation()
                gpsLat = Double.NaN; gpsLng = Double.NaN; gpsTz = Double.NaN
            }) { Text(if (fa) "استفاده از شهر" else "Use city") }
        }

        if (gpsError) {
            Text(s.gpsNeeded, color = cs.error, style = MaterialTheme.typography.bodySmall)
        }

        times?.let { t ->
            val rows = listOf(
                s.fajr to t.fajr, s.sunrise to t.sunrise, s.dhuhr to t.dhuhr, s.asr to t.asr,
                s.sunset to t.sunset, s.maghrib to t.maghrib, s.isha to t.isha, s.midnight to t.midnight,
            )
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                rows.chunked(2).forEach { pair ->
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        pair.forEach { (name, value) ->
                            Column(
                                Modifier.weight(1f)
                                    .background(cs.surfaceVariant, RoundedCornerShape(14.dp))
                                    .padding(vertical = 14.dp),
                                horizontalAlignment = androidx.compose.ui.Alignment.CenterHorizontally,
                            ) {
                                Text(name, style = MaterialTheme.typography.labelSmall, color = cs.onSurfaceVariant)
                                Text(
                                    if (fa) Util.faDigits(value) else value,
                                    style = MaterialTheme.typography.titleMedium,
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

private fun fetchLocation(context: Context, onResult: (Double, Double) -> Unit) {
    val lm = context.getSystemService(Context.LOCATION_SERVICE) as android.location.LocationManager
    val providers = listOf(
        android.location.LocationManager.GPS_PROVIDER,
        android.location.LocationManager.NETWORK_PROVIDER,
        android.location.LocationManager.PASSIVE_PROVIDER,
    )
    for (p in providers) {
        try {
            val loc = lm.getLastKnownLocation(p)
            if (loc != null) {
                onResult(loc.latitude, loc.longitude)
                return
            }
        } catch (_: SecurityException) {
        } catch (_: IllegalArgumentException) {
        }
    }
}
