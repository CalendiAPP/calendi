package ir.calendi.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.runtime.remember
import ir.calendi.app.ui.CalendiApp
import ir.calendi.app.ui.CalendiTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            CalendiTheme {
                CalendiApp(settings = remember { AppSettings(applicationContext) })
            }
        }
    }
}
