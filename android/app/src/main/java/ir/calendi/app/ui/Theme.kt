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

/** پالت «کاشی و زعفران» — قلمِ متن: شبنم، قلمِ عنوان: لاله‌زار */
val Shabnam = FontFamily(
    Font(R.font.shabnam_regular, FontWeight.Normal),
    Font(R.font.shabnam_medium, FontWeight.Medium),
    Font(R.font.shabnam_bold, FontWeight.Bold),
)

val Lalezar = FontFamily(
    Font(R.font.lalezar_regular, FontWeight.Normal),
)

private val DarkColors: ColorScheme = darkColorScheme(
    primary = Color(0xFFE2B04A),
    onPrimary = Color(0xFF241A04),
    secondary = Color(0xFF4FB8A8),
    onSecondary = Color(0xFF062420),
    background = Color(0xFF10131B),
    onBackground = Color(0xFFECE7DB),
    surface = Color(0xFF171B25),
    onSurface = Color(0xFFECE7DB),
    surfaceVariant = Color(0xFF1F2430),
    onSurfaceVariant = Color(0xFFA39A86),
    error = Color(0xFFE05C5C),
    outline = Color(0xFF2A3040),
)

private val LightColors: ColorScheme = lightColorScheme(
    primary = Color(0xFFA5771F),
    onPrimary = Color(0xFFFFFAF0),
    secondary = Color(0xFF14776C),
    onSecondary = Color(0xFFFFFAF0),
    background = Color(0xFFF7F1E3),
    onBackground = Color(0xFF2B2417),
    surface = Color(0xFFFFFDF6),
    onSurface = Color(0xFF2B2417),
    surfaceVariant = Color(0xFFF1E9D4),
    onSurfaceVariant = Color(0xFF7D7259),
    error = Color(0xFFC0392F),
    outline = Color(0xFFE4D9BC),
)

private val CalendiTypography = Typography(
    headlineMedium = TextStyle(fontFamily = Lalezar, fontWeight = FontWeight.Normal, fontSize = 28.sp),
    titleLarge = TextStyle(fontFamily = Lalezar, fontWeight = FontWeight.Normal, fontSize = 22.sp),
    titleMedium = TextStyle(fontFamily = Lalezar, fontWeight = FontWeight.Normal, fontSize = 18.sp),
    bodyLarge = TextStyle(fontFamily = Shabnam, fontSize = 16.sp),
    bodyMedium = TextStyle(fontFamily = Shabnam, fontSize = 14.sp),
    bodySmall = TextStyle(fontFamily = Shabnam, fontSize = 12.sp),
    labelLarge = TextStyle(fontFamily = Shabnam, fontWeight = FontWeight.Medium, fontSize = 14.sp),
    labelSmall = TextStyle(fontFamily = Shabnam, fontSize = 11.sp),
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
