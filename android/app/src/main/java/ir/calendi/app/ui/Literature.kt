package ir.calendi.app.ui

import android.content.Context
import android.graphics.BitmapFactory
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import ir.calendi.app.AppSettings
import ir.calendi.app.model.Api
import ir.calendi.app.model.DayCell
import org.json.JSONArray
import org.json.JSONObject

/**
 * بخش ادبیات کلندی: داستانِ روزِ شاهنامه و غزلِ روزِ حافظ.
 * متون اصیل از گنجور (فایل assets/literature.json)؛ تصاویر در assets/litimg/.
 * انتخاب روزانه بر پایهٔ JDN؛ انتخابِ کاربر تا پایان همان روز می‌ماند.
 */

data class LitStory(
    val id: String,
    val title: String,
    val era: String,
    val summary: String,
    val m1: String,
    val m2: String,
    val img: String,
    val src: String,
)

data class LitGhazal(
    val id: String,
    val n: Int,
    val m1: String,
    val m2: String,
    val text: String,
    val img: String,
    val src: String,
)

/** شعرِ روز: خیام (رباعی)، سعدی و شهریار (غزل) */
data class LitPoem(
    val id: String,
    val poet: String,
    val poetFa: String,
    val sub: String,
    val m1: String,
    val m2: String,
    val text: String,
    val img: String,
    val src: String,
)

object Lit {
    private var cache: Triple<List<LitStory>, List<LitGhazal>, List<LitPoem>>? = null
    val POETS = listOf("khayyam", "saadi", "shahriar")

    fun load(context: Context): Triple<List<LitStory>, List<LitGhazal>, List<LitPoem>> {
        cache?.let { return it }
        val root = JSONObject(
            context.assets.open("literature.json").bufferedReader().use { it.readText() }
        )
        val stories = mutableListOf<LitStory>()
        val arr = root.getJSONArray("stories")
        for (i in 0 until arr.length()) {
            val o = arr.getJSONObject(i)
            stories.add(
                LitStory(
                    id = o.getString("id"),
                    title = o.getString("title"),
                    era = o.getString("era"),
                    summary = o.getString("summary"),
                    m1 = o.getString("m1"),
                    m2 = o.getString("m2"),
                    img = o.getString("img"),
                    src = o.getString("src"),
                )
            )
        }
        val ghazals = mutableListOf<LitGhazal>()
        val garr = root.getJSONArray("ghazals")
        for (i in 0 until garr.length()) {
            val o = garr.getJSONObject(i)
            ghazals.add(
                LitGhazal(
                    id = o.getString("id"),
                    n = o.getInt("n"),
                    m1 = o.getString("m1"),
                    m2 = o.getString("m2"),
                    text = o.getString("text"),
                    img = o.getString("img"),
                    src = o.getString("src"),
                )
            )
        }
        val poems = mutableListOf<LitPoem>()
        val parr = root.getJSONArray("poems")
        for (i in 0 until parr.length()) {
            val o = parr.getJSONObject(i)
            poems.add(
                LitPoem(
                    id = o.getString("id"),
                    poet = o.getString("poet"),
                    poetFa = o.getString("poetFa"),
                    sub = o.getString("sub"),
                    m1 = o.getString("m1"),
                    m2 = o.getString("m2"),
                    text = o.getString("text"),
                    img = o.getString("img"),
                    src = o.getString("src"),
                )
            )
        }
        cache = Triple(stories, ghazals, poems)
        return cache!!
    }

    /** انتخاب روزانه یا انتخاب کاربر (تا پایان همان روز) */
    fun <T> pickOf(items: List<T>, ids: List<String>, jdn: Long, kind: String, context: Context): Int {
        if (items.isEmpty()) return 0
        val prefs = context.getSharedPreferences("calendi.lit", Context.MODE_PRIVATE)
        val saved = prefs.getString("${kind}_id", null)
        val savedJdn = prefs.getLong("${kind}_jdn", -1)
        if (saved != null && savedJdn == jdn) {
            val idx = ids.indexOf(saved)
            if (idx >= 0) return idx
        }
        return (((jdn % items.size) + items.size) % items.size).toInt()
    }

    fun savePick(context: Context, kind: String, id: String, jdn: Long) {
        context.getSharedPreferences("calendi.lit", Context.MODE_PRIVATE)
            .edit()
            .putString("${kind}_id", id)
            .putLong("${kind}_jdn", jdn)
            .apply()
    }

    /** شاعرِ روز یا انتخاب کاربر (poem_poet + poem_jdn) */
    fun currentPoet(poems: List<LitPoem>, jdn: Long, context: Context): String {
        val prefs = context.getSharedPreferences("calendi.lit", Context.MODE_PRIVATE)
        val savedPoet = prefs.getString("poem_poet", null)
        val savedId = prefs.getString("poem_id", null)
        val savedJdn = prefs.getLong("poem_jdn", -1)
        if (savedPoet != null && savedId != null && savedJdn == jdn && poems.any { it.poet == savedPoet && it.id == savedId }) {
            return savedPoet
        }
        return POETS[(((jdn % 3) + 3) % 3).toInt()]
    }

    fun poetOf(poems: List<LitPoem>, poet: String) = poems.filter { it.poet == poet }

    fun savePoemPick(context: Context, id: String, poet: String, jdn: Long) {
        context.getSharedPreferences("calendi.lit", Context.MODE_PRIVATE)
            .edit()
            .putString("poem_id", id)
            .putString("poem_poet", poet)
            .putLong("poem_jdn", jdn)
            .apply()
    }
}

/** برچسب کوتاه شاعر برای چیپ‌ها و سرصفحهٔ لیست */
private fun poetFaName(poet: String) = when (poet) {
    "khayyam" -> "☀️ خیام"
    "saadi" -> "🌹 سعدی"
    else -> "✒️ شهریار"
}

/** تصویر فصلی کم‌رنگ، بالای صفحهٔ تقویم (سبک time.ir) */
@Composable
fun SeasonBand(month: Int) {
    val context = LocalContext.current
    val season = when {
        month <= 3 -> "spring"
        month <= 6 -> "summer"
        month <= 9 -> "autumn"
        else -> "winter"
    }
    val bmp = remember(season) {
        val opts = BitmapFactory.Options().apply { inSampleSize = 2 }
        try {
            context.assets.open("seasons/$season.jpg").use {
                BitmapFactory.decodeStream(it, null, opts)
            }
        } catch (e: Exception) {
            null
        }
    }
    if (bmp != null) {
        Image(
            bitmap = bmp.asImageBitmap(),
            contentDescription = null,
            modifier = Modifier.fillMaxWidth().height(96.dp),
            contentScale = ContentScale.Crop,
            alpha = 0.32f,
        )
    }
}

@Composable
private fun litImage(img: String, modifier: Modifier = Modifier) {
    val context = LocalContext.current
    val bmp = remember(img) {
        val opts = BitmapFactory.Options().apply { inSampleSize = 2 }
        context.assets.open("litimg/$img").use { BitmapFactory.decodeStream(it, null, opts) }
    }
    if (bmp != null) {
        Image(
            bitmap = bmp.asImageBitmap(),
            contentDescription = null,
            modifier = modifier,
            contentScale = ContentScale.Crop,
        )
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun LiteratureSection(settings: AppSettings, today: DayCell) {
    val context = LocalContext.current
    val s = Str.of(settings.lang)
    val fa = settings.lang == "fa"
    val cs = MaterialTheme.colorScheme
    val (stories, ghazals, poems) = remember { Lit.load(context) }

    val storyIdx = remember { mutableStateOf(Lit.pickOf(stories, stories.map { it.id }, today.jdn, "story", context)) }
    val ghazalIdx = remember { mutableStateOf(Lit.pickOf(ghazals, ghazals.map { it.id }, today.jdn, "ghazal", context)) }

    // شعرِ روز: شاعر + شمارهٔ شعر در همان شاعر
    var poemPoet by remember { mutableStateOf(Lit.currentPoet(poems, today.jdn, context)) }
    var poemIdx by remember(poemPoet) {
        val prefs = context.getSharedPreferences("calendi.lit", Context.MODE_PRIVATE)
        val savedId = prefs.getString("poem_id", null)
        val savedJdn = prefs.getLong("poem_jdn", -1)
        val list = Lit.poetOf(poems, poemPoet)
        val idx = if (savedId != null && savedJdn == today.jdn) {
            val i = list.indexOfFirst { it.id == savedId }
            if (i >= 0) i else (((today.jdn / 3) % list.size).toInt())
        } else (((today.jdn / 3) % list.size).toInt())
        mutableStateOf(idx)
    }

    var reader by remember { mutableStateOf<String?>(null) } // "story"/"ghazal"/"poem"
    var listFor by remember { mutableStateOf<String?>(null) }

    val story = stories.getOrNull(storyIdx.value) ?: return
    val ghazal = ghazals.getOrNull(ghazalIdx.value) ?: return
    val poemList = Lit.poetOf(poems, poemPoet)
    val poem = poemList.getOrNull(poemIdx) ?: return

    fun next(list: List<*>, cur: Int, kind: String, idOf: (Int) -> String): Int {
        val n = (cur + 1) % list.size
        Lit.savePick(context, kind, idOf(n), today.jdn)
        return n
    }

    Spacer(Modifier.height(18.dp))
    Text(
        s.litSectionTitle,
        style = MaterialTheme.typography.titleMedium,
        color = cs.primary,
        modifier = Modifier.padding(horizontal = 12.dp),
    )

    Row(Modifier.fillMaxWidth().padding(horizontal = 12.dp)) {
        LitCardView(
            img = story.img,
            badge = s.litDailyPick,
            title = story.title,
            sub = story.era,
            m1 = story.m1,
            m2 = story.m2,
            body = story.summary,
            openLabel = s.litReadAll,
            moreLabel = s.litAnotherStory,
            browseLabel = s.litBrowse,
            onOpen = { reader = "story" },
            onMore = { storyIdx.value = next(stories, storyIdx.value, "story") { stories[it].id } },
            onBrowse = { listFor = "story" },
            modifier = Modifier.weight(1f).padding(4.dp),
        )
    }
    Spacer(Modifier.height(10.dp))
    Row(Modifier.fillMaxWidth().padding(horizontal = 12.dp)) {
        LitCardView(
            img = ghazal.img,
            badge = s.litDailyPick,
            title = s.litHafez,
            sub = "حافظ",
            m1 = ghazal.m1,
            m2 = ghazal.m2,
            body = null,
            openLabel = s.litReadAll,
            moreLabel = s.litAnotherGhazal,
            browseLabel = s.litBrowse,
            onOpen = { reader = "ghazal" },
            onMore = { ghazalIdx.value = next(ghazals, ghazalIdx.value, "ghazal") { ghazals[it].id } },
            onBrowse = { listFor = "ghazal" },
            modifier = Modifier.weight(1f).padding(4.dp),
        )
    }

    Spacer(Modifier.height(10.dp))
    Row(Modifier.fillMaxWidth().padding(horizontal = 12.dp)) {
        Column(Modifier.weight(1f)) {
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.padding(bottom = 8.dp)) {
                Lit.POETS.forEach { poet ->
                    val on = poet == poemPoet
                    Text(
                        poetFaName(poet),
                        style = MaterialTheme.typography.labelSmall,
                        color = if (on) cs.primary else cs.onSurfaceVariant,
                        modifier = Modifier
                            .background(
                                if (on) cs.surfaceVariant else cs.surface,
                                RoundedCornerShape(999.dp),
                            )
                            .clickable {
                                val list = Lit.poetOf(poems, poet)
                                val idx = (((today.jdn / 3) % list.size).toInt())
                                Lit.savePoemPick(context, list[idx].id, poet, today.jdn)
                                poemPoet = poet
                            }
                            .padding(horizontal = 10.dp, vertical = 6.dp),
                    )
                }
            }
            LitCardView(
                img = poem.img,
                badge = s.litDailyPick,
                title = poem.sub,
                sub = poem.poetFa,
                m1 = poem.m1,
                m2 = poem.m2,
                body = null,
                openLabel = s.litReadAll,
                moreLabel = s.litAnotherPoem,
                browseLabel = s.litBrowse,
                onOpen = { reader = "poem" },
                onMore = {
                    val n = (poemIdx + 1) % poemList.size
                    Lit.savePoemPick(context, poemList[n].id, poemPoet, today.jdn)
                    poemIdx = n
                },
                onBrowse = { listFor = "poem" },
                modifier = Modifier.fillMaxWidth(),
            )
        }
    }

    // ─── خوانندهٔ کامل ───
    reader?.let { kind ->
        ModalBottomSheet(onDismissRequest = { reader = null }) {
            if (kind == "story") {
                LitReaderView(
                    img = story.img,
                    title = story.title,
                    sub = story.era,
                    m1 = story.m1,
                    m2 = story.m2,
                    lines = null,
                    summary = story.summary,
                    src = story.src,
                    fa = fa,
                )
            } else if (kind == "poem") {
                LitReaderView(
                    img = poem.img,
                    title = poem.poetFa,
                    sub = poem.sub,
                    m1 = null,
                    m2 = null,
                    lines = poem.text.split("\n"),
                    summary = null,
                    src = poem.src,
                    fa = fa,
                )
            } else {
                LitReaderView(
                    img = ghazal.img,
                    title = s.litHafez,
                    sub = "غزل شمارهٔ ${Util.num(settings.lang, ghazal.n)}",
                    m1 = null,
                    m2 = null,
                    lines = ghazal.text.split("\n"),
                    summary = null,
                    src = ghazal.src,
                    fa = fa,
                )
            }
            Spacer(Modifier.height(32.dp))
        }
    }

    // ─── فهرست انتخاب ───
    listFor?.let { kind ->
        ModalBottomSheet(onDismissRequest = { listFor = null }) {
            Text(
                when (kind) {
                    "story" -> s.litShahnameh
                    "poem" -> s.litPoems
                    else -> s.litHafez
                },
                style = MaterialTheme.typography.titleMedium,
                modifier = Modifier.padding(horizontal = 20.dp, vertical = 4.dp),
            )
            LazyColumn(Modifier.padding(horizontal = 20.dp)) {
                if (kind == "story") {
                    itemsIndexed(stories) { i, it ->
                        Text(
                            it.title,
                            style = MaterialTheme.typography.bodyLarge,
                            color = if (i == storyIdx.value) cs.primary else cs.onSurface,
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable {
                                    Lit.savePick(context, "story", it.id, today.jdn)
                                    storyIdx.value = i
                                    listFor = null
                                }
                                .padding(vertical = 12.dp),
                        )
                    }
                } else if (kind == "poem") {
                    Lit.POETS.forEach { poet ->
                        item(key = "h_$poet") {
                            Text(
                                poetFaName(poet),
                                style = MaterialTheme.typography.labelLarge,
                                color = cs.secondary,
                                modifier = Modifier.padding(vertical = 8.dp),
                            )
                        }
                        val list = Lit.poetOf(poems, poet)
                        itemsIndexed(list) { i, it ->
                            Text(
                                it.sub + " — " + it.m1,
                                style = MaterialTheme.typography.bodyLarge,
                                color = if (poet == poemPoet && i == poemIdx) cs.primary else cs.onSurface,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clickable {
                                        Lit.savePoemPick(context, it.id, poet, today.jdn)
                                        poemPoet = poet
                                        poemIdx = i
                                        listFor = null
                                    }
                                    .padding(vertical = 12.dp),
                            )
                        }
                    }
                } else {
                    itemsIndexed(ghazals) { i, it ->
                        Text(
                            "غزل " + Util.num(settings.lang, it.n) + " — " + it.m1,
                            style = MaterialTheme.typography.bodyLarge,
                            color = if (i == ghazalIdx.value) cs.primary else cs.onSurface,
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable {
                                    Lit.savePick(context, "ghazal", it.id, today.jdn)
                                    ghazalIdx.value = i
                                    listFor = null
                                }
                                .padding(vertical = 12.dp),
                        )
                    }
                }
            }
            Spacer(Modifier.height(32.dp))
        }
    }
}

@Composable
private fun LitCardView(
    img: String,
    badge: String,
    title: String,
    sub: String,
    m1: String?,
    m2: String?,
    body: String?,
    openLabel: String,
    moreLabel: String,
    browseLabel: String,
    onOpen: () -> Unit,
    onMore: () -> Unit,
    onBrowse: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val cs = MaterialTheme.colorScheme
    Column(
        modifier
            .background(cs.surface, RoundedCornerShape(16.dp))
            .padding(0.dp),
    ) {
        Box(Modifier.clickable(onClick = onOpen)) {
            litImage(img, Modifier.fillMaxWidth().aspectRatio(1.5f))
            Box(
                Modifier
                    .align(Alignment.TopStart)
                    .padding(8.dp)
                    .background(cs.surface.copy(alpha = 0.75f), RoundedCornerShape(999.dp))
                    .padding(horizontal = 10.dp, vertical = 4.dp),
            ) {
                Text(badge, style = MaterialTheme.typography.labelSmall, color = cs.primary)
            }
        }
        Column(Modifier.padding(14.dp)) {
            Text(title, style = MaterialTheme.typography.titleMedium)
            Text(sub, style = MaterialTheme.typography.labelSmall, color = cs.onSurfaceVariant)
            if (m1 != null && m2 != null) {
                Spacer(Modifier.height(10.dp))
                Column(
                    Modifier
                        .fillMaxWidth()
                        .background(cs.surfaceVariant, RoundedCornerShape(10.dp))
                        .padding(vertical = 10.dp),
                ) {
                    Text(m1, style = MaterialTheme.typography.bodyMedium, textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth())
                    Text(m2, style = MaterialTheme.typography.bodyMedium, textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth())
                }
            }
            if (body != null) {
                Spacer(Modifier.height(10.dp))
                Text(body, style = MaterialTheme.typography.bodyMedium, color = cs.onSurfaceVariant)
            }
            Spacer(Modifier.height(12.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedButton(onClick = onMore) { Text(moreLabel) }
                OutlinedButton(onClick = onBrowse) { Text(browseLabel) }
            }
        }
    }
}

@Composable
private fun LitReaderView(
    img: String,
    title: String,
    sub: String,
    m1: String?,
    m2: String?,
    lines: List<String>?,
    summary: String?,
    src: String,
    fa: Boolean,
) {
    val cs = MaterialTheme.colorScheme
    Column(Modifier.fillMaxWidth().padding(horizontal = 20.dp)) {
        litImage(img, Modifier.fillMaxWidth().aspectRatio(1.6f))
        Spacer(Modifier.height(12.dp))
        Text(title, style = MaterialTheme.typography.titleLarge)
        Text(sub, style = MaterialTheme.typography.labelMedium, color = cs.onSurfaceVariant)
        if (m1 != null && m2 != null) {
            Spacer(Modifier.height(12.dp))
            Column(
                Modifier
                    .fillMaxWidth()
                    .background(cs.surfaceVariant, RoundedCornerShape(10.dp))
                    .padding(vertical = 10.dp),
            ) {
                Text(m1, style = MaterialTheme.typography.bodyLarge, textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth())
                Text(m2, style = MaterialTheme.typography.bodyLarge, textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth())
            }
        }
        if (summary != null) {
            Spacer(Modifier.height(12.dp))
            Text(summary, style = MaterialTheme.typography.bodyMedium, color = cs.onSurfaceVariant)
        }
        if (lines != null) {
            Spacer(Modifier.height(12.dp))
            lines.forEach { line ->
                Text(
                    if (fa) Util.faDigits(line) else line,
                    style = MaterialTheme.typography.bodyLarge,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.fillMaxWidth().padding(vertical = 2.dp),
                )
            }
        }
        Spacer(Modifier.height(12.dp))
        Text(
            "متنِ اصیل از ganjoor.net",
            style = MaterialTheme.typography.labelSmall,
            color = cs.onSurfaceVariant,
        )
    }
}
