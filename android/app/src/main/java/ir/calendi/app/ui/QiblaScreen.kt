package ir.calendi.app.ui

import android.content.Context
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import ir.calendi.app.AppSettings
import ir.calendi.app.model.Api
import kotlin.math.cos
import kotlin.math.sin

@Composable
fun QiblaScreen(settings: AppSettings) {
    val s = Str.of(settings.lang)
    val fa = settings.lang == "fa"
    val cs = MaterialTheme.colorScheme
    val context = LocalContext.current

    val cities = remember { Api.cities() }
    val city = cities.firstOrNull { it.id == settings.cityId } ?: cities.firstOrNull()
    val lat = if (settings.hasCustomLocation) settings.customLat else city?.lat ?: 35.6892
    val lng = if (settings.hasCustomLocation) settings.customLng else city?.lng ?: 51.389
    val qibla = remember(lat, lng) { Api.qibla(lat, lng) }

    // جهت دستگاه از قطب‌نما (ROTATION_VECTOR)
    var azimuth by remember { mutableFloatStateOf(0f) }
    DisposableEffect(Unit) {
        val sm = context.getSystemService(Context.SENSOR_SERVICE) as SensorManager
        val sensor = sm.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR)
        val listener = object : SensorEventListener {
            override fun onSensorChanged(event: SensorEvent) {
                val r = FloatArray(9)
                SensorManager.getRotationMatrix(r, null, event.values, null)
                val values = FloatArray(3)
                SensorManager.getOrientation(r, values)
                azimuth = Math.toDegrees(values[0].toDouble()).toFloat()
            }

            override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) {}
        }
        if (sensor != null) sm.registerListener(listener, sensor, SensorManager.SENSOR_DELAY_UI)
        onDispose { sm.unregisterListener(listener) }
    }

    val bearing = (qibla?.bearing ?: 0.0).toFloat()

    Column(Modifier.fillMaxWidth().padding(16.dp)) {
        Text(s.qibla, style = MaterialTheme.typography.titleLarge)
        Canvas(Modifier.fillMaxWidth().aspectRatio(1f).padding(8.dp)) {
            val c = center
            val r = minOf(size.width, size.height) / 2f - 12f
            // حلقهٔ مدرج — با چرخش جهت دستگاه جهت واقعی را نشان می‌دهد
            rotate(degrees = -azimuth) {
                drawCircle(color = cs.outline, radius = r, style = Stroke(width = 3f))
                for (i in 0 until 72) {
                    val a = Math.toRadians(i * 5.0 - 90.0)
                    val long = if (i % 18 == 0) r * 0.10f else r * 0.04f
                    drawLine(
                        color = cs.onSurfaceVariant,
                        start = Offset(c.x + cos(a).toFloat() * r, c.y + sin(a).toFloat() * r),
                        end = Offset(
                            c.x + cos(a).toFloat() * (r - long),
                            c.y + sin(a).toFloat() * (r - long),
                        ),
                        strokeWidth = if (i % 18 == 0) 4f else 2f,
                        cap = StrokeCap.Round,
                    )
                }
                // برچسب شمال
                drawContext.canvas.nativeCanvas.apply {
                    val paint = android.graphics.Paint().apply {
                        color = android.graphics.Color.rgb(239, 106, 94)
                        textSize = 14.dp.toPx()
                        textAlign = android.graphics.Paint.Align.CENTER
                        isFakeBoldText = true
                    }
                    drawText("N", c.x, c.y - r + 28f, paint)
                }
            }
            // عقربهٔ قبله (ثابت نسبت به شمال جغرافیایی)
            val a = Math.toRadians(bearing - 90.0)
            drawLine(
                color = cs.primary,
                start = c,
                end = Offset(c.x + cos(a).toFloat() * (r - r * 0.15f), c.y + sin(a).toFloat() * (r - r * 0.15f)),
                strokeWidth = 10f,
                cap = StrokeCap.Round,
            )
            drawCircle(color = cs.secondary, radius = 12f, center = c)
        }
        Text(
            "${s.bearing}: ${Util.num(settings.lang, bearing.toInt())}°",
            style = MaterialTheme.typography.titleMedium,
            color = cs.primary,
        )
        Text(
            "${s.distanceToKaaba}: ${Util.num(settings.lang, qibla?.distanceKm?.toInt() ?: 0)} ${s.kilometers}",
            style = MaterialTheme.typography.bodyMedium,
        )
        Text(
            if (fa) "شهر: ${city?.fa ?: "—"}" else "City: ${city?.en ?: "—"}",
            style = MaterialTheme.typography.bodySmall,
            color = cs.onSurfaceVariant,
        )
    }
}
