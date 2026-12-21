package ir.calendi.app.ui

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import ir.calendi.app.R

/** خانوادهٔ فونت وزیرمتن (باندل‌شده در res/font) */
val Vazirmatn = FontFamily(
    Font(R.font.vazirmatn_regular, FontWeight.Normal),
    Font(R.font.vazirmatn_bold, FontWeight.Bold),
)

/** پالت «شبِ اسطرلاب»: لاجورد تیره + فیروزه‌ای + مسی */
private val DarkColors: ColorScheme = darkColorScheme(
    primary = Color(0xFF38C8B6),
    onPrimary = Color(0xFF062420),
    secondary = Color(0xFFD9A54F),
    onSecondary = Color(0xFF241A08),
    background = Color(0xFF0D1520),
    onBackground = Color(0xFFE9EFF6),
    surface = Color(0xFF14202E),
    onSurface = Color(0xFFE9EFF6),
    surfaceVariant = Color(0xFF1A2938),
    onSurfaceVariant = Color(0xFF9FB0C0),
    error = Color(0xFFEF6A5E),
    outline = Color(0xFF233244),
)

private val LightColors: ColorScheme = lightColorScheme(
    primary = Color(0xFF0E9183),
    onPrimary = Color(0xFFFFFFFF),
    secondary = Color(0xFFA1722B),
    onSecondary = Color(0xFFFFFFFF),
    background = Color(0xFFF5F2EA),
    onBackground = Color(0xFF1B2531),
    surface = Color(0xFFFFFFFF),
    onSurface = Color(0xFF1B2531),
    surfaceVariant = Color(0xFFF0EDE3),
    onSurfaceVariant = Color(0xFF64707D),
    error = Color(0xFFC4453A),
    outline = Color(0xFFE0DCCC),
)

private val CalendiTypography = Typography(
    headlineMedium = TextStyle(fontFamily = Vazirmatn, fontWeight = FontWeight.Bold, fontSize = 26.sp),
    titleLarge = TextStyle(fontFamily = Vazirmatn, fontWeight = FontWeight.Bold, fontSize = 20.sp),
    titleMedium = TextStyle(fontFamily = Vazirmatn, fontWeight = FontWeight.Medium, fontSize = 16.sp),
    bodyLarge = TextStyle(fontFamily = Vazirmatn, fontSize = 16.sp),
    bodyMedium = TextStyle(fontFamily = Vazirmatn, fontSize = 14.sp),
    bodySmall = TextStyle(fontFamily = Vazirmatn, fontSize = 12.sp),
    labelLarge = TextStyle(fontFamily = Vazirmatn, fontWeight = FontWeight.Medium, fontSize = 14.sp),
    labelSmall = TextStyle(fontFamily = Vazirmatn, fontSize = 11.sp),
)

@Composable
fun CalendiTheme(content: @Composable () -> Unit) {
    val colors = if (isSystemInDarkTheme()) DarkColors else LightColors
    MaterialTheme(
        colorScheme = colors,
        typography = CalendiTypography,
        content = content,
    )
}
