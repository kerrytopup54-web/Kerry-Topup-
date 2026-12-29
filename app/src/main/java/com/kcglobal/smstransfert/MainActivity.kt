package com.kcglobal.smstransfert

import android.Manifest
import android.app.Activity
import android.app.AlertDialog
import android.app.KeyguardManager
import android.app.NotificationManager
import android.content.ActivityNotFoundException
import android.content.Intent
import android.text.SpannableString
import android.text.Spanned
import android.text.TextPaint
import android.text.method.LinkMovementMethod
import android.text.style.BackgroundColorSpan
import android.text.style.ClickableSpan
import android.content.pm.PackageManager
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.os.Bundle
import android.widget.*
import android.media.MediaPlayer
import android.text.TextUtils
import android.os.Handler
import android.os.Looper
import android.text.InputType
import android.view.WindowInsets
import kotlin.concurrent.thread
import android.content.res.ColorStateList
import android.net.ConnectivityManager
import android.net.Uri
import android.os.PowerManager
import android.text.Editable
import android.text.TextWatcher
import android.provider.Settings
import android.view.Gravity
import android.view.View
import android.view.WindowInsetsController
import java.text.SimpleDateFormat
import java.util.Locale

class MainActivity : Activity() {
    private var unlocked = false
    private val db by lazy { Db.get(this) }

    override fun onResume() {
        super.onResume()
        handler.removeCallbacks(watch)
        handler.postDelayed(watch, 2000)
        if (Prefs.active(this)) {
            KeepAliveJob.startNotice(this)
            KeepAliveJob.schedule(this)
            val app = applicationContext
            thread { Inbox.catchUp(app) }
        }
        if (unlocked) { render(); return }
        val km = getSystemService(KeyguardManager::class.java)
        if (!km.isDeviceSecure) {
            setContentView(TextView(this).apply { setPadding(48, 96, 48, 48); text = "Mete yon PIN oswa anprent sou telefòn nan anvan ou sèvi ak app la." })
            return
        }
        setContentView(TextView(this))
        @Suppress("DEPRECATION")
        startActivityForResult(km.createConfirmDeviceCredentialIntent("KC SMS TRANSFERT", "Debloke app la"), 7)
    }

    override fun onActivityResult(req: Int, res: Int, data: Intent?) {
        if (req == 7) { if (res == RESULT_OK) unlocked = true else finish() }
    }

    override fun onStop() {
        super.onStop()
        if (!isChangingConfigurations) unlocked = false
    }

    private fun needed() = buildList {
        add(Manifest.permission.RECEIVE_SMS)
        if (Build.VERSION.SDK_INT >= 33) add(Manifest.permission.POST_NOTIFICATIONS)
    }.filter { checkSelfPermission(it) != PackageManager.PERMISSION_GRANTED }

    private val green = Color.parseColor("#0B7A4B")
    private val ink = Color.parseColor("#14231C")
    private val muted = Color.parseColor("#6B7A72")
    private val page = Color.parseColor("#F4F7F5")
    private val pale = Color.parseColor("#E6F4EC")
    private val amber = Color.parseColor("#9A6200")
    private val red = Color.parseColor("#C0392B")
    private var tab = -1

    private fun dp(v: Int) = (v * resources.displayMetrics.density).toInt()

    private fun shape(fill: Int, radius: Int = 16) = GradientDrawable().apply { setColor(fill); cornerRadius = dp(radius).toFloat() }

    private fun text(t: String, size: Float = 14f, color: Int = ink, bold: Boolean = false) = TextView(this).apply {
        text = t; textSize = size; setTextColor(color)
        if (bold) setTypeface(Typeface.DEFAULT, Typeface.BOLD)
    }

    private fun column() = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
    private fun row() = LinearLayout(this).apply { gravity = Gravity.CENTER_VERTICAL }
    private fun card() = column().apply { background = shape(Color.WHITE); elevation = dp(2).toFloat(); setPadding(dp(16), dp(14), dp(16), dp(14)) }

    private fun LinearLayout.put(v: View, w: Int = -1, h: Int = -2, weight: Float = 0f, top: Int = 0, start: Int = 0) {
        addView(v, LinearLayout.LayoutParams(w, h, weight).apply { topMargin = dp(top); marginStart = dp(start) })
    }

    private fun avatar(name: String) = text(name.take(1).uppercase(), 16f, green, true).apply {
        gravity = Gravity.CENTER; background = shape(pale, 22)
    }

    private fun pill(t: String, filled: Boolean, f: () -> Unit) = text(t, 15f, if (filled) Color.WHITE else green, true).apply {
        gravity = Gravity.CENTER; setPadding(dp(20), dp(14), dp(20), dp(14))
        background = shape(if (filled) green else pale, 26)
        setOnClickListener { f() }
    }

    private fun toggle(on: Boolean, f: (Boolean) -> Unit) = Switch(this).apply {
        isChecked = on
        val states = arrayOf(intArrayOf(android.R.attr.state_checked), intArrayOf())
        thumbTintList = ColorStateList(states, intArrayOf(green, Color.WHITE))
        trackTintList = ColorStateList(states, intArrayOf(green, muted))
        setOnCheckedChangeListener { _, v -> f(v) }
    }

    private fun entries(list: List<Entry>, mark: String = ""): View {
        val c = card()
        if (list.isEmpty()) {
            c.gravity = Gravity.CENTER_HORIZONTAL
            c.setPadding(dp(16), dp(36), dp(16), dp(36))
            c.put(text("📭", 48f), -2)
            c.put(text("Poko gen transfè", 17f, ink, true), -2, top = 12)
            c.put(text("SMS ki transfere yo ap parèt la an tan reyèl.", 13f, muted).apply { gravity = Gravity.CENTER }, top = 6)
        }
        val format = SimpleDateFormat("dd/MM · HH:mm", Locale.US)
        val full = SimpleDateFormat("dd/MM HH:mm:ss", Locale.US)
        list.forEach { e ->
            val r = row().apply { setPadding(0, dp(8), 0, dp(8)) }
            r.put(avatar(e.sender), dp(42), dp(42))
            val names = column()
            names.put(text(e.sender, 15f, ink, true))
            names.put(text(format.format(e.at), 12f, muted))
            r.put(names, 0, -2, 1f, start = 12)
            val (label, color, back) = when (e.status) {
                "OK" -> Triple("SIKSÈ", green, pale)
                "PENDING" -> Triple("AN ATANT", amber, Color.parseColor("#FFF1D6"))
                else -> Triple("ECHÈK", red, Color.parseColor("#FBE5E2"))
            }
            r.put(text(label, 11f, color, true).apply { background = shape(back, 8); setPadding(dp(10), dp(6), dp(10), dp(6)) }, -2)
            c.put(r)

            val detail = column().apply { visibility = if (mark.isNotEmpty() || e.id in opened) View.VISIBLE else View.GONE }
            detail.put(text(e.message.ifEmpty { "Tèks mesaj la pa disponib." }, 14f, ink).apply {
                if (mark.isNotEmpty() && e.message.isNotEmpty()) text = highlight(e.message, mark)
                background = shape(page, 10); setPadding(dp(14), dp(12), dp(14), dp(12)); setTextIsSelectable(true)
            })
            val foot = row()
            foot.put(text(full.format(e.at), 12f, muted), 0, -2, 1f)
            foot.put(text(e.info, 12f, muted), -2)
            detail.put(foot, top = 6)
            c.put(detail)
            r.setOnClickListener {
                if (detail.visibility == View.VISIBLE) { opened.remove(e.id); detail.visibility = View.GONE }
                else { opened.add(e.id); detail.visibility = View.VISIBLE }
            }
        }
        return c
    }

    private val opened = HashSet<Long>()
    private var pageSize = 10
    private var scroller: ScrollView? = null
    private var scrollerTab = -1

    // Redraws the dashboard or history only when something in it has changed.
    private val handler = Handler(Looper.getMainLooper())
    private var shownHistory = ""
    private val watch = object : Runnable {
        override fun run() {
            if (unlocked && draft == null && (tab == 0 || (tab == 2 && query.isEmpty() && currentFocus !is EditText)) && db.history(pageSize).toString() != shownHistory) render()
            handler.postDelayed(this, 2000)
        }
    }

    override fun onPause() {
        super.onPause()
        handler.removeCallbacks(watch)
    }

    private fun footer() = text("", 12f, muted).apply {
        studioLink(this, "© 2026 · Tout dwa rezève\nPowered by ")
        gravity = Gravity.CENTER; setPadding(0, dp(24), 0, dp(8))
    }

    private fun highlight(message: String, mark: String) = SpannableString(message).apply {
        var i = message.indexOf(mark, ignoreCase = true)
        while (i >= 0) {
            setSpan(BackgroundColorSpan(Color.parseColor("#FFE58A")), i, i + mark.length, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE)
            i = message.indexOf(mark, i + mark.length, ignoreCase = true)
        }
    }

    // "KC Global Studio" in dark green; tapping it opens the WhatsApp channel.
    private fun studioLink(view: TextView, before: String) {
        val name = "KC Global Studio"
        val line = SpannableString(before + name)
        val link = object : ClickableSpan() {
            override fun onClick(widget: View) {
                try {
                    startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://whatsapp.com/channel/0029VbEMMbD0Vyc7MdKgqD3B")))
                } catch (e: ActivityNotFoundException) {
                    Toast.makeText(this@MainActivity, "Pa gen app ki ka louvri lyen an", Toast.LENGTH_SHORT).show()
                }
            }

            override fun updateDrawState(paint: TextPaint) {
                paint.color = Color.parseColor("#064D2E")
                paint.isUnderlineText = true
                paint.isFakeBoldText = true
            }
        }
        line.setSpan(link, before.length, line.length, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE)
        view.text = line
        view.movementMethod = LinkMovementMethod.getInstance()
    }

    private fun home(body: LinearLayout) {
        val active = Prefs.active(this)
        val status = card()
        val top = row()
        val names = column()
        names.put(text(if (active) "Transfè aktif" else "Transfè fèmen", 20f, ink, true))
        names.put(text("${db.rules().count { it.enabled }} règ limen", 13f, muted))
        top.put(names, 0, -2, 1f)
        top.put(toggle(active) { if (it) start() else stop() }, -2)
        status.put(top)
        val online = getSystemService(ConnectivityManager::class.java).activeNetwork != null
        status.put(text(if (online) "Gen koneksyon" else "Pa gen koneksyon", 13f, if (online) green else red, true), top = 12)
        body.put(status)

        val success = db.count("OK")
        val failed = db.count("FAILED")
        val waiting = db.count("PENDING")
        val stats = row()
        listOf(
            Triple(success + failed + waiting, "TOUT", ink),
            Triple(success, "SIKSÈ", green),
            Triple(failed, "ECHÈK", red),
            Triple(waiting, "AN ATANT", amber)
        ).forEachIndexed { i, (n, label, color) ->
            val c = card().apply { gravity = Gravity.CENTER_HORIZONTAL; setPadding(dp(4), dp(12), dp(4), dp(12)) }
            c.put(text(n.toString(), 22f, color, true), -2)
            c.put(text(label, 11f, color, true).apply { maxLines = 1 }, -2)
            stats.put(c, 0, -2, 1f, start = if (i == 0) 0 else 6)
        }
        body.put(stats, top = 12)
        body.put(text("Aktivite resan", 16f, ink, true), top = 20)
        body.put(entries(db.history(5)), top = 8)
    }

    private fun edit(r: Rule) {
        draft = Draft().apply {
            id = r.id; name = r.name; url = r.url; headers = r.headers; body = r.body; senders.addAll(r.senders)
        }
        render()
    }

    private fun icon(symbol: String, color: Int, description: String, f: () -> Unit) = text(symbol, 20f, color).apply {
        gravity = Gravity.CENTER; contentDescription = description
        setOnClickListener { f() }
    }

    private fun rulesTab(body: LinearLayout) {
        val rules = db.rules()
        body.put(text("Transfè SMS", 24f, ink, true))
        body.put(text("${rules.size} konfigirasyon", 13f, muted), top = 2)
        if (rules.isEmpty()) body.put(text("Peze + pou ajoute premye règ la.", color = muted), top = 20)
        rules.forEach { r ->
            val c = card()
            val line = row()
            line.put(toggle(r.enabled) { db.setEnabled(r, it); if (it) Prefs.setSince(this, System.currentTimeMillis()); render() }, -2)
            val names = column()
            val title = row()
            title.put(text(r.name, 16f, ink, true).apply { maxLines = 1; ellipsize = TextUtils.TruncateAt.END; maxWidth = dp(110) }, -2)
            val badge = if (r.senders.size == 1) "1 EKSPEDITÈ" else "${r.senders.size} EKSPEDITÈ"
            title.put(text(badge, 9f, green, true).apply { background = shape(pale, 6); setPadding(dp(6), dp(3), dp(6), dp(3)) }, -2, start = 6)
            names.put(title)
            names.put(text(r.url, 12f, muted).apply { maxLines = 1; ellipsize = TextUtils.TruncateAt.END }, top = 4)
            line.put(names, 0, -2, 1f, start = 8)
            line.put(icon("✎", muted, "Modifye") { edit(r) }, dp(40), dp(44))
            line.put(icon("🗑", red, "Efase") {
                AlertDialog.Builder(this).setMessage("Efase règ ${r.name} a?")
                    .setPositiveButton("Efase") { _, _ -> db.deleteRule(r); render() }
                    .setNegativeButton("Anile", null).show()
            }, dp(40), dp(44))
            c.put(line)
            body.put(c, top = 14)
        }
        // Room so the round button never hides the last rule.
        body.put(View(this), h = dp(72))
    }

    private var query = ""

    private fun historyTab(body: LinearLayout) {
        val results = column()
        fun show() {
            results.removeAllViews()
            val wanted = query.trim()
            if (wanted.isNotEmpty()) {
                val found = db.search(wanted)
                if (found.isEmpty()) results.put(text("Pa gen mesaj ak \"$wanted\".", color = muted))
                else {
                    results.put(text("${found.size} rezilta", 13f, muted))
                    results.put(entries(found, wanted), top = 8)
                }
            } else {
                // One extra row tells whether there is more to show.
                val list = db.history(pageSize + 1)
                results.put(entries(list.take(pageSize)))
                if (list.size > pageSize) results.put(pill("Wè plis", true) { pageSize += 10; render() }, top = 12)
            }
        }
        val bar = row()
        val clear = icon("✕", muted, "Efase rechèch la") {}
        val box = input(query, "🔍  Chèche ak TXN ID") {
            query = it; clear.visibility = if (it.isEmpty()) View.GONE else View.VISIBLE; show()
        }
        clear.setOnClickListener { box.setText("") }
        clear.visibility = if (query.isEmpty()) View.GONE else View.VISIBLE
        bar.put(box, 0, -2, 1f)
        bar.put(clear, dp(44), dp(44), start = 4)
        body.put(bar)
        body.put(results, top = 12)
        show()
        body.put(pill("Reeseye sa ki echwe yo", false) { db.retryFailed(); SendJob.schedule(this); render() }, top = 12)
        body.put(pill("Rafrechi", false) { render() }, top = 8)
    }

    private fun settingsTab(body: LinearLayout) {
        val power = getSystemService(PowerManager::class.java).isIgnoringBatteryOptimizations(packageName)
        val items = mutableListOf(
            "Resevwa SMS" to granted(Manifest.permission.RECEIVE_SMS),
            "Li SMS (lis ekspeditè)" to granted(Manifest.permission.READ_SMS),
            "Kontak (chwazi ekspeditè)" to granted(Manifest.permission.READ_CONTACTS),
            "Notifikasyon" to getSystemService(NotificationManager::class.java).areNotificationsEnabled(),
            "Travay an background" to power
        )
        val c = card()
        c.put(text("Otorizasyon", 16f, ink, true))
        items.forEach { (name, ok) -> c.put(text((if (ok) "✓  " else "✗  ") + name, 15f, if (ok) green else red), top = 8) }
        c.put(text("Kontak ak SMS ou yo rete sou telefòn nan. Sèlman mesaj ki koresponn ak règ ou yo pati.", 13f, muted), top = 12)
        body.put(c)
        body.put(pill("Bay tout otorizasyon", true) { askAll() }, top = 12)
        if (!power) body.put(pill("Pèmèt travay an background", false) {
            startActivity(Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:$packageName")))
        }, top = 8)
        body.put(pill("Louvri paramèt app la", false) {
            startActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:$packageName")))
        }, top = 8)
        body.put(text("Vèsyon 2.0 · Kòd OTP yo bloke (filtè a pa pafè)", 12f, muted), top = 12)
    }

    private fun render() {
        if (tab < 0) tab = if (needed().isEmpty()) 0 else 3
        window.statusBarColor = green
        if (Build.VERSION.SDK_INT >= 30) {
            window.insetsController?.setSystemBarsAppearance(0, WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS)
        }
        draft?.let { wizard(it); return }
        shownHistory = db.history(pageSize).toString()
        val root = column().apply { setBackgroundColor(page) }

        val header = row().apply { setBackgroundColor(green); setPadding(dp(20), dp(18), dp(20), dp(18)) }
        header.put(text("→", 22f, green, true).apply { gravity = Gravity.CENTER; background = shape(Color.WHITE, 12) }, dp(44), dp(44))
        val titles = column()
        titles.put(text("KC SMS TRANSFERT", 18f, Color.WHITE, true))
        titles.put(text(listOf("Tablo bò", "Règ transfè yo", "Istorik", "Paramèt")[tab], 13f, Color.parseColor("#CDE9DA")))
        header.put(titles, 0, -2, 1f, start = 12)
        root.put(header)

        val body = column().apply { setPadding(dp(16), dp(16), dp(16), dp(16)) }
        when (tab) { 0 -> home(body); 1 -> rulesTab(body); 2 -> historyTab(body); else -> settingsTab(body) }
        body.put(footer())
        val content = FrameLayout(this)
        val y = if (scrollerTab == tab) scroller?.scrollY ?: 0 else 0
        val scroll = ScrollView(this).apply { addView(body) }
        scroller = scroll
        scrollerTab = tab
        scroll.post { scroll.scrollTo(0, y) }
        content.addView(scroll)
        if (tab == 1) {
            val add = text("+", 30f, Color.WHITE).apply {
                gravity = Gravity.CENTER; background = shape(green, 30); elevation = dp(6).toFloat()
                contentDescription = "Nouvo règ"
                setOnClickListener { draft = Draft(); render() }
            }
            content.addView(add, FrameLayout.LayoutParams(dp(60), dp(60), Gravity.BOTTOM or Gravity.END).apply { setMargins(0, 0, dp(18), dp(18)) })
        }
        root.put(content, -1, 0, 1f)

        val nav = row().apply { setBackgroundColor(Color.WHITE); setPadding(0, dp(8), 0, dp(8)) }
        listOf("⌂" to "Akèy", "☰" to "Règ", "◷" to "Istorik", "⚙" to "Paramèt").forEachIndexed { i, (icon, label) ->
            val on = i == tab
            val item = column().apply { gravity = Gravity.CENTER_HORIZONTAL; setOnClickListener { tab = i; render() } }
            item.put(text(icon, 18f, if (on) green else muted).apply {
                gravity = Gravity.CENTER; if (on) background = shape(pale, 16)
            }, dp(60), dp(32))
            item.put(text(label, 12f, if (on) green else muted, on), -2)
            nav.put(item, 0, -2, 1f)
        }
        root.put(nav)

        fit(root, header, nav, 8)
        setContentView(root)
    }

    private fun start() {
        val missing = needed()
        if (missing.isNotEmpty()) { requestPermissions(missing.toTypedArray(), 1); render(); return }
        if (!getSystemService(NotificationManager::class.java).areNotificationsEnabled()) {
            toast("Aktive notifikasyon yo anvan"); render(); return
        }
        if (db.rules().none { it.enabled }) { toast("Ajoute oswa limen yon règ anvan"); render(); return }
        Prefs.setSince(this, System.currentTimeMillis())
        Prefs.setActive(this, true)
        KeepAliveJob.schedule(this)
        startForegroundService(Intent(this, ActiveService::class.java))
        SendJob.schedule(this)
        render()
    }

    private fun stop() {
        Prefs.setActive(this, false)
        stopService(Intent(this, ActiveService::class.java))
        render()
    }

    override fun onRequestPermissionsResult(code: Int, p: Array<out String>, r: IntArray) {
        if (r.any { it != PackageManager.PERMISSION_GRANTED }) toast("Gen otorizasyon ki refize. Louvri paramèt app la.")
        if (unlocked) render()
    }

    private class Draft {
        var id = 0L
        var step = 1
        var picking = false
        var name = ""
        var url = ""
        var headers = Webhook.DEFAULT_HEADERS
        var body = Webhook.DEFAULT_BODY
        val senders = LinkedHashSet<String>()
    }

    private var draft: Draft? = null

    private fun granted(p: String) = checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED

    private fun input(value: String, hint: String, code: Boolean = false, multi: Boolean = false, save: (String) -> Unit) =
        EditText(this).apply {
            setText(value); this.hint = hint; textSize = if (code) 12f else 16f
            setTextColor(ink); setHintTextColor(muted)
            background = shape(Color.WHITE, 10).apply { setStroke(dp(1), Color.parseColor("#D5E0DA")) }
            setPadding(dp(12), dp(12), dp(12), dp(12))
            if (code) typeface = Typeface.MONOSPACE
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS or
                (if (multi) InputType.TYPE_TEXT_FLAG_MULTI_LINE else 0)
            if (multi) { minLines = 4; gravity = Gravity.TOP }
            addTextChangedListener(object : TextWatcher {
                override fun beforeTextChanged(s: CharSequence?, a: Int, b: Int, c: Int) {}
                override fun onTextChanged(s: CharSequence?, a: Int, b: Int, c: Int) {}
                override fun afterTextChanged(s: Editable?) { save(s.toString()) }
            })
        }

    private fun back() {
        val d = draft ?: return
        if (d.picking) d.picking = false else if (d.step > 1) d.step-- else draft = null
        render()
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        @Suppress("DEPRECATION")
        if (draft != null) back() else super.onBackPressed()
    }

    private fun next(d: Draft) {
        val error = when (d.step) {
            1 -> if (d.name.isBlank()) "Bay règ la yon non" else null
            2 -> when {
                !d.url.trim().startsWith("https://") -> "URL la dwe kòmanse ak https://"
                !Webhook.validHeaders(d.headers) -> "Headers yo pa yon JSON ki bon"
                !Webhook.validBody(d.body) -> "Body a pa yon JSON ki bon"
                else -> null
            }
            else -> if (d.senders.isEmpty()) "Chwazi omwen yon ekspeditè" else null
        }
        if (error != null) { toast(error); return }
        if (d.step < 3) d.step++ else {
            if (d.id == 0L) {
                db.addRule(d.name.trim(), d.senders, d.url.trim(), d.headers, d.body)
                Prefs.setSince(this, System.currentTimeMillis())
            } else {
                db.updateRule(d.id, d.name.trim(), d.senders, d.url.trim(), d.headers, d.body)
                SendJob.schedule(this)
            }
            draft = null
            tab = 1
            toast("Règ la anrejistre")
        }
        render()
    }

    private fun test(d: Draft) {
        if (!d.url.trim().startsWith("https://") || !Webhook.validHeaders(d.headers) || !Webhook.validBody(d.body)) {
            toast("Verifye URL, Headers ak Body yo anvan"); return
        }
        val url = d.url.trim()
        val headers = d.headers
        val payload = Webhook.render(d.body, "TEST", "Mesaj tès KC SMS TRANSFERT", System.currentTimeMillis())
        toast("Tès la ap pati…")
        thread {
            val (ok, info) = Webhook.post(url, headers, payload, "test-${System.currentTimeMillis()}")
            runOnUiThread {
                toast(if (ok) "Webhook la fonksyone nòmalman ($info)" else "Tès la echwe ($info)")
                if (ok) MediaPlayer.create(applicationContext, R.raw.webhook_ok)?.apply {
                    setOnCompletionListener { it.release() }
                    start()
                }
            }
        }
    }

    private fun steps(current: Int): View {
        val r = row().apply { gravity = Gravity.TOP }
        listOf("Non", "Endpoint", "Filtè").forEachIndexed { i, label ->
            val reached = current >= i + 1
            val c = column().apply { gravity = Gravity.CENTER_HORIZONTAL }
            c.put(text(if (current > i + 1) "✓" else "${i + 1}", 15f, if (reached) Color.WHITE else muted, true).apply {
                gravity = Gravity.CENTER; background = shape(if (reached) green else Color.parseColor("#E3EAE6"), 18)
            }, dp(36), dp(36))
            c.put(text(label, 12f, if (reached) green else muted, current == i + 1), -2, top = 4)
            r.put(c, 0, -2, 1f)
        }
        return r
    }

    private fun stepName(body: LinearLayout, d: Draft) {
        val c = card()
        c.put(text("Non règ la", 18f, ink, true))
        c.put(text("Pou w ka rekonèt li pita.", 13f, muted), top = 4)
        c.put(input(d.name, "Egzanp: Natcash") { d.name = it }, top = 12)
        body.put(c, top = 16)
    }

    private fun stepEndpoint(body: LinearLayout, d: Draft) {
        val c = card()
        c.put(text("Destinasyon", 17f, ink, true))
        c.put(text("Kole URL webhook ou a", 12f, muted), top = 4)
        c.put(input(d.url, "https://…", code = true) { d.url = it }, top = 8)
        c.put(text("Headers (JSON)", 15f, ink, true), top = 18)
        c.put(text("Egzanp: \"x-webhook-secret\": \"KLE-OU-A\"", 12f, muted), top = 4)
        c.put(input(d.headers, "{}", code = true, multi = true) { d.headers = it }, top = 8)
        c.put(text("Body (JSON)", 15f, ink, true), top = 18)
        c.put(text("{{sender}}  {{message}}  {{timestamp}}", 12f, green), top = 4)
        c.put(input(d.body, "{}", code = true, multi = true) { d.body = it }, top = 8)
        c.put(pill("Teste webhook la", false) { test(d) }, top = 14)
        body.put(c, top = 16)
    }

    private fun stepSenders(body: LinearLayout, d: Draft) {
        val c = card()
        c.put(text("Ekspeditè yo", 18f, ink, true))
        c.put(text("Chwazi omwen youn.", 13f, muted), top = 4)
        c.put(pill("+  Louvri lis la", true) { openList(d) }, top = 12)
        d.senders.toList().forEach { sender ->
            val r = row().apply { background = shape(page, 12); setPadding(dp(14), dp(12), dp(14), dp(12)) }
            r.put(text(sender, 15f), 0, -2, 1f)
            r.put(text("Retire", 13f, red, true).apply {
                setPadding(dp(12), dp(4), 0, dp(4))
                setOnClickListener { d.senders.remove(sender); render() }
            }, -2)
            c.put(r, top = 8)
        }
        body.put(c, top = 16)
    }

    private fun openList(d: Draft) {
        val missing = listOf(Manifest.permission.READ_SMS, Manifest.permission.READ_CONTACTS).filterNot { granted(it) }
        d.picking = true
        render()
        if (missing.isNotEmpty()) requestPermissions(missing.toTypedArray(), 2)
    }

    private fun senderList(body: LinearLayout, d: Draft) {
        val choices = ArrayList<Choice>()
        if (granted(Manifest.permission.READ_SMS)) choices.addAll(Senders.fromInbox(this))
        if (granted(Manifest.permission.READ_CONTACTS)) choices.addAll(Senders.fromContacts(this))
        val all = choices.distinctBy { it.value }

        body.put(text("Chwazi ekspeditè yo", 19f, ink, true))
        val results = column()
        fun show(query: String) {
            results.removeAllViews()
            val found = all.filter { it.label.contains(query, true) }
            found.take(100).forEach { choice ->
                val r = row().apply { setPadding(0, dp(8), 0, dp(8)) }
                val label = choice.label.substringBefore("\n")
                r.put(avatar(label), dp(42), dp(42))
                r.put(text(choice.label, 15f, ink, true), 0, -2, 1f, start = 12)
                val box = CheckBox(this).apply {
                    isChecked = choice.value in d.senders
                    isClickable = false
                    buttonTintList = ColorStateList.valueOf(green)
                }
                r.put(box, -2)
                r.setOnClickListener {
                    box.isChecked = !box.isChecked
                    if (box.isChecked) d.senders.add(choice.value) else d.senders.remove(choice.value)
                }
                results.put(r)
            }
            if (found.isEmpty()) results.put(text("Pa gen rezilta.", color = muted), top = 8)
            if (found.size > 100) results.put(text("Chèche pou w wè rès la.", color = muted), top = 8)
        }
        body.put(input("", "Chèche non oswa nimewo") { show(it) }, top = 12)
        body.put(results, top = 8)
        show("")

        var typed = ""
        body.put(input("", "Oswa tape yon non / nimewo") { typed = it }, top = 16)
        body.put(pill("Ajoute li", false) {
            if (typed.isNotBlank()) { d.senders.add(typed.trim()); d.picking = false; render() }
        }, top = 8)
    }

    private fun wizard(d: Draft) {
        val root = column().apply { setBackgroundColor(page) }
        val header = row().apply { setBackgroundColor(green); setPadding(dp(20), dp(18), dp(20), dp(18)) }
        val titles = column()
        titles.put(text("KC SMS TRANSFERT", 18f, Color.WHITE, true))
        titles.put(text(if (d.id == 0L) "Nouvo règ" else "Modifye règ", 13f, Color.parseColor("#CDE9DA")))
        header.put(titles, 0, -2, 1f)
        header.put(text("Anile", 14f, Color.WHITE, true).apply {
            setPadding(dp(12), dp(8), 0, dp(8))
            setOnClickListener { draft = null; render() }
        }, -2)
        root.put(header)

        val body = column().apply { setPadding(dp(16), dp(16), dp(16), dp(16)) }
        if (d.picking) senderList(body, d) else {
            body.put(steps(d.step))
            when (d.step) { 1 -> stepName(body, d); 2 -> stepEndpoint(body, d); else -> stepSenders(body, d) }
        }
        root.put(ScrollView(this).apply { addView(body) }, -1, 0, 1f)

        val bottom = column().apply { setPadding(dp(16), dp(8), dp(16), dp(8)) }
        val buttons = row()
        if (d.picking) {
            buttons.put(pill("Konfime", true) { d.picking = false; render() }, 0, -2, 1f)
        } else {
            if (d.step > 1) buttons.put(pill("Retounen", false) { back() }, 0, -2, 1f)
            buttons.put(pill(if (d.step < 3) "Kontinye" else "Anrejistre", true) { next(d) }, 0, -2, 1.5f,
                start = if (d.step > 1) 10 else 0)
        }
        bottom.put(buttons)
        bottom.put(text("", 11f, muted).apply { studioLink(this, "Tout dwa rezève · Powered by "); gravity = Gravity.CENTER }, top = 8)
        root.put(bottom)

        fit(root, header, bottom, 8)
        setContentView(root)
    }

    /** Keeps the header and bottom bar clear of the system bars and the keyboard. */
    private fun fit(root: View, header: View, footerBar: View, base: Int) {
        root.setOnApplyWindowInsetsListener { _, insets ->
            val top: Int
            val bottom: Int
            if (Build.VERSION.SDK_INT >= 30) {
                val i = insets.getInsets(WindowInsets.Type.systemBars() or WindowInsets.Type.ime())
                top = i.top; bottom = i.bottom
            } else {
                @Suppress("DEPRECATION")
                top = insets.systemWindowInsetTop
                @Suppress("DEPRECATION")
                bottom = insets.systemWindowInsetBottom
            }
            header.setPadding(dp(20), dp(18) + top, dp(20), dp(18))
            footerBar.setPadding(footerBar.paddingLeft, dp(8), footerBar.paddingRight, dp(base) + bottom)
            insets
        }
        root.requestApplyInsets()
    }

    private fun askAll() {
        val wanted = mutableListOf(Manifest.permission.RECEIVE_SMS, Manifest.permission.READ_SMS, Manifest.permission.READ_CONTACTS)
        if (Build.VERSION.SDK_INT >= 33) wanted.add(Manifest.permission.POST_NOTIFICATIONS)
        val missing = wanted.filterNot { granted(it) }
        if (missing.isEmpty()) toast("Tout otorizasyon yo deja bay")
        else requestPermissions(missing.toTypedArray(), 1)
    }

    private fun toast(t: String) = Toast.makeText(this, t, Toast.LENGTH_LONG).show()
}
