package com.kcglobal.smstransfert

import android.Manifest
import android.app.Activity
import android.app.AlertDialog
import android.app.KeyguardManager
import android.app.NotificationManager
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.os.Bundle
import android.widget.*
import android.content.res.ColorStateList
import android.net.ConnectivityManager
import android.net.Uri
import android.provider.Settings
import android.view.Gravity
import android.view.View
import android.view.WindowInsetsController
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale

class MainActivity : Activity() {
    private var unlocked = false
    private val db by lazy { Db.get(this) }

    override fun onResume() {
        super.onResume()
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
    private var tab = 0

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

    private fun entries(list: List<Entry>): View {
        val c = card()
        if (list.isEmpty()) c.put(text("Poko gen aktivite.", color = muted))
        val format = SimpleDateFormat("dd/MM · HH:mm", Locale.US)
        list.forEach { e ->
            val r = row().apply { setPadding(0, dp(8), 0, dp(8)) }
            r.put(avatar(e.sender), dp(42), dp(42))
            val names = column()
            names.put(text(e.sender, 15f, ink, true))
            names.put(text(format.format(e.at) + if (e.status == "OK") "" else "  " + e.info, 12f, muted))
            r.put(names, 0, -2, 1f, start = 12)
            val (label, color, back) = when (e.status) {
                "OK" -> Triple("Voye", green, pale)
                "PENDING" -> Triple("An atant", amber, Color.parseColor("#FFF1D6"))
                else -> Triple("Echwe", red, Color.parseColor("#FBE5E2"))
            }
            r.put(text(label, 12f, color, true).apply { background = shape(back, 14); setPadding(dp(12), dp(6), dp(12), dp(6)) }, -2)
            c.put(r)
        }
        return c
    }

    private fun footer() = text("© 2026 · Tout dwa rezève\nPowered by KC Global Studio", 12f, muted).apply {
        gravity = Gravity.CENTER; setPadding(0, dp(24), 0, dp(8))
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

        val midnight = Calendar.getInstance().apply {
            set(Calendar.HOUR_OF_DAY, 0); set(Calendar.MINUTE, 0); set(Calendar.SECOND, 0); set(Calendar.MILLISECOND, 0)
        }.timeInMillis
        val stats = row()
        listOf(
            Triple(db.count("OK", midnight), "Voye jodi a", green),
            Triple(db.count("PENDING"), "An atant", amber),
            Triple(db.count("FAILED"), "Echwe", red)
        ).forEachIndexed { i, (n, label, color) ->
            val c = card().apply { gravity = Gravity.CENTER_HORIZONTAL }
            c.put(text(n.toString(), 24f, color, true), -2)
            c.put(text(label, 12f, muted), -2)
            stats.put(c, 0, -2, 1f, start = if (i == 0) 0 else 8)
        }
        body.put(stats, top = 12)
        body.put(text("Aktivite resan", 16f, ink, true), top = 20)
        body.put(entries(db.history(5)), top = 8)
    }

    private fun rulesTab(body: LinearLayout) {
        val rules = db.rules()
        if (rules.isEmpty()) body.put(text("Ou poko gen règ. Ajoute premye a.", color = muted))
        rules.forEach { r ->
            val c = card()
            val top = row()
            top.put(avatar(r.sender), dp(42), dp(42))
            val names = column()
            names.put(text(r.sender, 16f, ink, true))
            names.put(text(if (r.keyword.isEmpty()) "Tout mesaj" else "Mo kle: ${r.keyword}", 12f, muted))
            top.put(names, 0, -2, 1f, start = 12)
            top.put(toggle(r.enabled) { db.setEnabled(r, it); render() }, -2)
            c.put(top)
            c.put(text("Webhook: ${r.url}", 12f, ink).apply { background = shape(page, 10); setPadding(dp(12), dp(10), dp(12), dp(10)) }, top = 10)
            c.put(text("Efase", 13f, red, true).apply {
                setPadding(0, dp(12), dp(24), 0)
                setOnClickListener {
                    AlertDialog.Builder(this@MainActivity).setMessage("Efase règ ${r.sender} a?")
                        .setPositiveButton("Efase") { _, _ -> db.deleteRule(r); render() }
                        .setNegativeButton("Anile", null).show()
                }
            }, -2)
            body.addView(c, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(12) })
        }
        body.put(pill("+  Nouvo règ", true) { addRule() }, top = 8)
    }

    private fun historyTab(body: LinearLayout) {
        body.put(entries(db.history(50)))
        body.put(pill("Reeseye sa ki echwe yo", false) { db.retryFailed(); SendJob.schedule(this); render() }, top = 12)
        body.put(pill("Rafrechi", false) { render() }, top = 8)
    }

    private fun settingsTab(body: LinearLayout) {
        val sms = checkSelfPermission(Manifest.permission.RECEIVE_SMS) == PackageManager.PERMISSION_GRANTED
        val notif = getSystemService(NotificationManager::class.java).areNotificationsEnabled()
        val c = card()
        c.put(text("Pèmisyon SMS: ${if (sms) "Wi" else "Non"}", 15f))
        c.put(text("Notifikasyon: ${if (notif) "Wi" else "Non"}", 15f), top = 8)
        c.put(text("Kòd OTP yo: bloke (filtè a pa pafè)", 15f), top = 8)
        c.put(text("Vèsyon 1.0", 13f, muted), top = 8)
        body.put(c)
        body.put(pill("Louvri paramèt app la", false) {
            startActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:$packageName")))
        }, top = 12)
    }

    private fun render() {
        window.statusBarColor = green
        if (Build.VERSION.SDK_INT >= 30) {
            window.insetsController?.setSystemBarsAppearance(0, WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS)
        }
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
        root.put(ScrollView(this).apply { addView(body) }, -1, 0, 1f)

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

        // Keep the header and bottom bar clear of the system bars (Android 15 draws edge to edge).
        root.setOnApplyWindowInsetsListener { _, insets ->
            @Suppress("DEPRECATION")
            val top = insets.systemWindowInsetTop
            @Suppress("DEPRECATION")
            val bottom = insets.systemWindowInsetBottom
            header.setPadding(dp(20), dp(18) + top, dp(20), dp(18))
            nav.setPadding(0, dp(8), 0, dp(8) + bottom)
            insets
        }
        setContentView(root)
    }

    private fun start() {
        val missing = needed()
        if (missing.isNotEmpty()) { requestPermissions(missing.toTypedArray(), 1); render(); return }
        if (!getSystemService(NotificationManager::class.java).areNotificationsEnabled()) {
            toast("Aktive notifikasyon yo anvan"); render(); return
        }
        if (db.rules().none { it.enabled }) { toast("Ajoute oswa limen yon règ anvan"); render(); return }
        Prefs.setActive(this, true)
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
        if (needed().isNotEmpty()) toast("Pèmisyon yo refize. Gade Paramèt > Aplikasyon > KC SMS TRANSFERT.")
    }

    private fun addRule() {
        val form = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(40, 0, 40, 0) }
        fun field(h: String) = EditText(this).apply { hint = h; setSingleLine(); form.addView(this) }
        val sender = field("Ekspeditè (egzakteman jan l parèt)")
        val keyword = field("Mo kle (si w vle)")
        val url = field("Webhook (https://...)")
        val secret = field("Kle sekrè (si w vle)")
        val d = AlertDialog.Builder(this).setTitle("Nouvo règ").setView(ScrollView(this).apply { addView(form) })
            .setPositiveButton("Sove", null).setNegativeButton("Anile", null).show()
        d.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener {
            val s = sender.text.toString().trim()
            val u = url.text.toString().trim()
            val k = secret.text.toString().trim()
            if (s.isEmpty() || !u.startsWith("https://") || k.any { it.code !in 32..126 }) toast("Mete ekspeditè a, yon URL https, ak yon kle san aksan")
            else { db.addRule(s, keyword.text.toString().trim(), u, k); d.dismiss(); render() }
        }
    }

    private fun toast(t: String) = Toast.makeText(this, t, Toast.LENGTH_LONG).show()
}
