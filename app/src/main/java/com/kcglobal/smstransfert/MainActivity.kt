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

    private val green = Color.parseColor("#0A8F4F")

    private fun dp(v: Int) = (v * resources.displayMetrics.density).toInt()

    private fun shape(fill: Int, line: Int = fill) = GradientDrawable().apply {
        setColor(fill); setStroke(dp(1), line); cornerRadius = dp(12).toFloat()
    }

    private fun render() {
        window.statusBarColor = green
        val box = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(dp(16), dp(16), dp(16), dp(32)) }
        fun label(t: String, size: Float = 15f) = box.addView(TextView(this).apply {
            text = t; textSize = size; setPadding(0, dp(10), 0, dp(6))
            setTextColor(if (size >= 18f) green else Color.parseColor("#1F2A24"))
        })
        fun button(t: String, filled: Boolean = false, f: () -> Unit) = box.addView(Button(this).apply {
            text = t; isAllCaps = false; stateListAnimator = null
            background = shape(if (filled) green else Color.WHITE, green)
            setTextColor(if (filled) Color.WHITE else green)
            setOnClickListener { f() }
        }, LinearLayout.LayoutParams(-1, dp(48)).apply { topMargin = dp(6); bottomMargin = dp(6) })

        val active = Prefs.active(this)
        box.addView(TextView(this).apply {
            text = "KC SMS TRANSFERT"; textSize = 22f; setTypeface(typeface, Typeface.BOLD)
            setTextColor(Color.WHITE); background = shape(green); setPadding(dp(18), dp(22), dp(18), dp(22))
        })
        label(if (active) "Transfè a AKTIF" else "Transfè a FÈMEN", 18f)
        button(if (active) "Fèmen transfè a" else "Aktive transfè a", true) { if (active) stop() else start() }

        label("Règ yo", 20f)
        db.rules().forEach { r ->
            label("${r.sender} ${if (r.keyword.isEmpty()) "" else "(${r.keyword})"}\n→ ${r.url}")
            button("Efase règ sa a") { db.deleteRule(r); render() }
        }
        button("Ajoute yon règ") { addRule() }

        label("Istorik", 20f)
        val h = db.history()
        label(if (h.isEmpty()) "Poko gen anyen." else h.joinToString("\n"))
        button("Reeseye sa ki echwe yo") { db.retryFailed(); SendJob.schedule(this); render() }
        button("Rafrechi") { render() }

        setContentView(ScrollView(this).apply { setBackgroundColor(Color.WHITE); addView(box) })
    }

    private fun start() {
        val missing = needed()
        if (missing.isNotEmpty()) { requestPermissions(missing.toTypedArray(), 1); return }
        if (!getSystemService(NotificationManager::class.java).areNotificationsEnabled()) {
            toast("Aktive notifikasyon yo anvan"); return
        }
        if (db.rules().isEmpty()) { toast("Ajoute yon règ anvan"); return }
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
