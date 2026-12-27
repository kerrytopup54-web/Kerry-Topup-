package com.kcglobal.smstransfert

import android.app.*
import android.app.job.*
import android.content.*
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.IBinder
import android.provider.Telephony
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest
import kotlin.concurrent.thread

object Prefs {
    fun active(c: Context) = c.getSharedPreferences("p", 0).getBoolean("active", false)
    fun setActive(c: Context, v: Boolean) { c.getSharedPreferences("p", 0).edit().putBoolean("active", v).apply() }
}

object Otp {
    private val words = Regex("\\b(otp|code|k[oò]d|pin|password|passcode|mot de passe|modpas|verification|v[eé]rification)\\b", RegexOption.IGNORE_CASE)
    private val digits = Regex("(?<!\\d)(\\d{4,8}|\\d{3}[- ]\\d{3})(?!\\d)")
    fun looksSecret(body: String) = words.containsMatchIn(body) && digits.containsMatchIn(body)
}

class SmsReceiver : BroadcastReceiver() {
    override fun onReceive(c: Context, intent: Intent) {
        if (intent.action != Telephony.Sms.Intents.SMS_RECEIVED_ACTION || !Prefs.active(c)) return
        val parts = Telephony.Sms.Intents.getMessagesFromIntent(intent) ?: return
        if (parts.isEmpty()) return
        val sender = parts[0].originatingAddress ?: return
        val body = parts.joinToString("") { it.messageBody ?: "" }
        if (Otp.looksSecret(body)) return

        val at = parts[0].timestampMillis
        val db = Db.get(c)
        db.rules().filter {
            it.enabled && Senders.same(it.sender, sender) && (it.keyword.isEmpty() || body.contains(it.keyword, true))
        }.forEach { r ->
            val uid = MessageDigest.getInstance("SHA-256").digest("$sender|$at|$body".toByteArray())
                .joinToString("") { "%02x".format(it) }
            val json = JSONObject().put("id", uid).put("sender", sender).put("message", body).put("received_at", at)
            db.enqueue("$uid-${r.id}", sender, r, json.toString())
        }
        SendJob.schedule(c)
    }
}

class SendJob : JobService() {
    companion object {
        fun schedule(c: Context) {
            val js = c.getSystemService(JobScheduler::class.java)
            // Do not replace a job that is already waiting or running.
            if (js.getPendingJob(1) != null) return
            js.schedule(JobInfo.Builder(1, ComponentName(c, SendJob::class.java))
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                .setBackoffCriteria(30_000, JobInfo.BACKOFF_POLICY_EXPONENTIAL)
                .build())
        }
    }

    override fun onStartJob(params: JobParameters): Boolean {
        thread {
            var retry = false
            val db = Db.get(this)
            // Loop so that messages arriving during a send are picked up too.
            val seen = HashSet<Long>()
            while (Prefs.active(this)) {
                val batch = db.pending().filter { seen.add(it.id) }
                if (batch.isEmpty()) break
                for (item in batch) {
                    val (ok, info) = post(item)
                    val tries = item.tries + 1
                    val status = if (ok) "OK" else if (tries >= 10) "FAILED" else "PENDING"
                    db.mark(item.id, status, tries, info)
                    if (status == "PENDING") retry = true
                }
            }
            jobFinished(params, retry)
            // A message may have arrived just as this job was ending.
            if (!retry && Prefs.active(this) && db.pending().any { it.id !in seen }) schedule(this)
        }
        return true
    }

    override fun onStopJob(params: JobParameters) = true

    private fun post(item: Item): Pair<Boolean, String> = try {
        val h = URL(item.url).openConnection() as HttpURLConnection
        try {
            h.requestMethod = "POST"
            h.connectTimeout = 15_000
            h.readTimeout = 15_000
            h.instanceFollowRedirects = false
            h.doOutput = true
            h.setRequestProperty("Content-Type", "application/json")
            if (item.secret.isNotEmpty()) h.setRequestProperty("X-KC-Secret", item.secret)
            h.outputStream.use { it.write(item.payload.toByteArray()) }
            val code = h.responseCode
            (code in 200..299) to "HTTP $code"
        } finally { h.disconnect() }
    } catch (e: Exception) {
        false to (e.javaClass.simpleName)
    }
}

class ActiveService : Service() {
    override fun onBind(i: Intent?): IBinder? = null

    override fun onStartCommand(i: Intent?, flags: Int, startId: Int): Int {
        val nm = getSystemService(NotificationManager::class.java)
        nm.createNotificationChannel(NotificationChannel("active", "Transfè aktif", NotificationManager.IMPORTANCE_LOW))
        val open = PendingIntent.getActivity(this, 0, Intent(this, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE)
        val n = Notification.Builder(this, "active")
            .setSmallIcon(R.drawable.ic_app)
            .setContentTitle("KC SMS TRANSFERT aktif")
            .setContentText("Kèk SMS ap transfere soti sou telefòn sa a. Peze pou wè.")
            .setContentIntent(open)
            .setOngoing(true)
            .build()
        if (Build.VERSION.SDK_INT >= 34) startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE)
        else startForeground(1, n)
        return START_STICKY
    }
}

class BootReceiver : BroadcastReceiver() {
    override fun onReceive(c: Context, i: Intent) {
        if (!Prefs.active(c)) return
        c.startForegroundService(Intent(c, ActiveService::class.java))
        SendJob.schedule(c)
    }
}
