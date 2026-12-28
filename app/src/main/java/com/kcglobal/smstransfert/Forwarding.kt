package com.kcglobal.smstransfert

import android.app.*
import android.app.job.*
import android.Manifest
import android.content.*
import android.content.pm.PackageManager
import android.net.Uri
import android.media.AudioAttributes
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.IBinder
import android.os.SystemClock
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import android.provider.Telephony
import java.security.MessageDigest
import kotlin.concurrent.thread

object Prefs {
    fun active(c: Context) = c.getSharedPreferences("p", 0).getBoolean("active", false)
    fun setActive(c: Context, v: Boolean) { c.getSharedPreferences("p", 0).edit().putBoolean("active", v).apply() }
    /** Messages older than this are never caught up. */
    fun since(c: Context) = c.getSharedPreferences("p", 0).getLong("since", System.currentTimeMillis())
    fun setSince(c: Context, v: Long) { c.getSharedPreferences("p", 0).edit().putLong("since", v).apply() }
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

        Inbox.queue(c, sender, body, parts[0].timestampMillis, System.currentTimeMillis(), false)
        SendJob.schedule(c)
        // Send now instead of waiting for the system to run the job.
        val pending = goAsync()
        val app = c.applicationContext
        thread {
            thread { Sender.flush(app) }.join(8_000)
            pending.finish()
        }
    }
}

object Inbox {
    private fun hash(text: String) = MessageDigest.getInstance("SHA-256").digest(text.toByteArray())
        .joinToString("") { "%02x".format(it) }

    @Synchronized
    fun queue(c: Context, sender: String, body: String, sentAt: Long, receivedAt: Long, catchingUp: Boolean) {
        if (Otp.looksSecret(body)) return
        val db = Db.get(c)
        val key = hash("$sender|$body")
        db.rules().filter { r -> r.enabled && r.senders.any { Senders.same(it, sender) } }.forEach { r ->
            if (catchingUp && db.seen(key, r.id, receivedAt)) return@forEach
            db.enqueue("$key-$sentAt-${r.id}", sender, r, body, Webhook.render(r.body, sender, body, sentAt), receivedAt)
        }
    }

    /** Picks up messages that arrived while the app could not run, e.g. before the first unlock. */
    fun catchUp(c: Context) {
        if (!Prefs.active(c) || c.checkSelfPermission(Manifest.permission.READ_SMS) != PackageManager.PERMISSION_GRANTED) return
        try {
            c.contentResolver.query(Uri.parse("content://sms/inbox"), arrayOf("address", "body", "date", "date_sent"),
                "date > ?", arrayOf(Prefs.since(c).toString()), "date")?.use {
                while (it.moveToNext()) {
                    val sender = it.getString(0) ?: continue
                    val body = it.getString(1) ?: continue
                    val received = it.getLong(2)
                    val sent = it.getLong(3).let { t -> if (t > 0) t else received }
                    queue(c, sender, body, sent, received, true)
                }
            }
        } catch (e: Exception) {
            // Some phones restrict the inbox; live reception still works.
        }
        SendJob.schedule(c)
    }
}

/** Every 15 minutes: restarts the notice if the system stopped it, then catches up. */
class KeepAliveJob : JobService() {
    companion object {
        fun schedule(c: Context) {
            val js = c.getSystemService(JobScheduler::class.java)
            if (js.getPendingJob(2) != null) return
            js.schedule(JobInfo.Builder(2, ComponentName(c, KeepAliveJob::class.java))
                .setPeriodic(15 * 60_000L)
                .setPersisted(true)
                .build())
        }

        fun startNotice(c: Context) {
            try {
                c.startForegroundService(Intent(c, ActiveService::class.java))
            } catch (e: Exception) {
                // Android refuses this from the background unless battery restrictions are lifted.
            }
        }
    }

    override fun onStartJob(params: JobParameters): Boolean {
        if (!Prefs.active(this)) return false
        startNotice(this)
        thread { Inbox.catchUp(this); Sender.flush(this); jobFinished(params, false) }
        return true
    }

    override fun onStopJob(params: JobParameters) = false
}

object Sender {
    /** Sends what is waiting. Synchronized so a message is never sent twice at once. Returns true if some remain. */
    @Synchronized
    fun flush(c: Context): Boolean {
        val db = Db.get(c)
        var retry = false
        // Loop so that messages arriving during a send are picked up too.
        val seen = HashSet<Long>()
        while (Prefs.active(c)) {
            val batch = db.pending().filter { seen.add(it.id) }
            if (batch.isEmpty()) break
            for (item in batch) {
                val (ok, info) = Webhook.post(item.url, item.headers, item.payload, item.uid)
                val tries = item.tries + 1
                val status = if (ok) "OK" else if (tries >= 10) "FAILED" else "PENDING"
                db.mark(item.id, status, tries, info)
                if (status == "PENDING") retry = true
                else Alerts.show(c, item.id, item.sender, ok, info)
            }
        }
        return retry
    }
}

/** A pop-up for each finished transfer. The message text is never put in it. */
object Alerts {
    private fun channel(c: Context, id: String, name: String, importance: Int, sound: Int) =
        NotificationChannel(id, name, importance).apply {
            setSound(Uri.parse("android.resource://${c.packageName}/$sound"),
                AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION).build())
        }

    /** The spoken notice for the 5-minute check. It removes itself so these do not pile up. */
    fun check(c: Context) {
        val nm = c.getSystemService(NotificationManager::class.java)
        nm.createNotificationChannel(channel(c, "check", "Verifikasyon chak 5 minit", NotificationManager.IMPORTANCE_DEFAULT, R.raw.check))
        nm.notify(3, Notification.Builder(c, "check")
            .setSmallIcon(R.drawable.ic_app)
            .setContentTitle("KC SMS TRANSFERT")
            .setContentText("App la aktif")
            .setTimeoutAfter(8_000)
            .setAutoCancel(true)
            .build())
    }

    fun show(c: Context, id: Long, sender: String, ok: Boolean, info: String) {
        val nm = c.getSystemService(NotificationManager::class.java)
        // A channel keeps its sound for good, so success has a channel of its own.
        val channel = if (ok) "success" else "transfers"
        if (ok) nm.createNotificationChannel(channel(c, channel, "Transfè siksè", NotificationManager.IMPORTANCE_HIGH, R.raw.success))
        else nm.createNotificationChannel(NotificationChannel(channel, "Alèt transfè", NotificationManager.IMPORTANCE_HIGH))
        val open = PendingIntent.getActivity(c, 0, Intent(c, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE)
        nm.notify(1000 + id.toInt(), Notification.Builder(c, channel)
            .setSmallIcon(R.drawable.ic_app)
            .setContentTitle(if (ok) "SMS $sender transfere" else "SMS $sender pa pase")
            .setContentText(if (ok) "Siksè ($info)" else "Echèk ($info). Peze pou wè.")
            .setContentIntent(open)
            .setAutoCancel(true)
            .build())
    }
}

/** Fallback for when the direct send could not finish, e.g. without network. */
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
        thread { jobFinished(params, Sender.flush(this)) }
        return true
    }

    override fun onStopJob(params: JobParameters) = true
}

class ActiveService : Service() {
    override fun onBind(i: Intent?): IBinder? = null

    override fun onStartCommand(i: Intent?, flags: Int, startId: Int): Int {
        val nm = getSystemService(NotificationManager::class.java)
        nm.createNotificationChannel(NotificationChannel("active", "Transfè aktif", NotificationManager.IMPORTANCE_LOW))
        val open = PendingIntent.getActivity(this, 0, Intent(this, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE)
        val n = Notification.Builder(this, "active")
            .setSmallIcon(R.drawable.ic_app)
            .setContentTitle("KC SMS TRANSFERT")
            .setContentText("Sèvis transfè SMS aktif")
            .setSubText("Verifye " + SimpleDateFormat("HH:mm", Locale.US).format(Date()))
            .setStyle(Notification.BigTextStyle().bigText("Sèvis transfè SMS aktif\n\n" +
                "Sistèm nan ap fonksyone nòmalman. SMS ki koresponn ak règ ou yo ap transfere otomatikman.\n" +
                "Peze pou ouvri aplikasyon an."))
            .setContentIntent(open)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .build()
        TickReceiver.schedule(this)
        if (Build.VERSION.SDK_INT >= 34) startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE)
        else startForeground(1, n)
        return START_STICKY
    }
}

/** Checks about every 5 minutes. Android may space these out while the phone is in deep sleep. */
class TickReceiver : BroadcastReceiver() {
    companion object {
        fun schedule(c: Context) {
            val tick = PendingIntent.getBroadcast(c, 2, Intent(c, TickReceiver::class.java),
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
            c.getSystemService(AlarmManager::class.java).setAndAllowWhileIdle(
                AlarmManager.ELAPSED_REALTIME_WAKEUP, SystemClock.elapsedRealtime() + 5 * 60_000L, tick)
        }
    }

    override fun onReceive(c: Context, i: Intent) {
        if (!Prefs.active(c)) return
        // Schedule the next one first, so the chain never depends on what follows.
        schedule(c)
        KeepAliveJob.startNotice(c)
        Alerts.check(c)
        val app = c.applicationContext
        val pending = goAsync()
        thread {
            thread { Inbox.catchUp(app); Sender.flush(app) }.join(8_000)
            pending.finish()
        }
    }
}

class BootReceiver : BroadcastReceiver() {
    override fun onReceive(c: Context, i: Intent) {
        if (!Prefs.active(c)) return
        KeepAliveJob.startNotice(c)
        KeepAliveJob.schedule(c)
        val pending = goAsync()
        thread {
            Inbox.catchUp(c)
            thread { Sender.flush(c.applicationContext) }.join(8_000)
            pending.finish()
        }
    }
}
