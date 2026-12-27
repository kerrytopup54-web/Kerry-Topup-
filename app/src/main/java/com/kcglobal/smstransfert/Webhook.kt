package com.kcglobal.smstransfert

import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone

object Webhook {
    const val DEFAULT_HEADERS = "{\n  \"Content-Type\": \"application/json\"\n}"
    const val DEFAULT_BODY = "{\n  \"sender\": \"{{sender}}\",\n  \"message\": \"{{message}}\",\n  \"timestamp\": \"{{timestamp}}\"\n}"

    private val variable = Regex("\\{\\{(sender|message|timestamp)\\}\\}")

    fun timestamp(at: Long): String = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", Locale.US)
        .apply { timeZone = TimeZone.getTimeZone("UTC") }.format(Date(at))

    /** One pass over the template, so text inside a message is never read as a variable. */
    fun render(template: String, sender: String, message: String, at: Long): String =
        variable.replace(template) {
            val value = when (it.groupValues[1]) {
                "sender" -> sender
                "message" -> message
                else -> timestamp(at)
            }
            JSONObject.quote(value).drop(1).dropLast(1)
        }

    fun validHeaders(text: String): Boolean = try {
        val o = JSONObject(text)
        o.keys().asSequence().all { k ->
            k.isNotEmpty() && k.all { it.code in 33..126 && it != ':' } && o.getString(k).all { it.code in 32..126 }
        }
    } catch (e: Exception) { false }

    fun validBody(template: String): Boolean = try {
        JSONObject(render(template, "a", "b \"c\"", 0))
        true
    } catch (e: Exception) { false }

    fun post(url: String, headers: String, payload: String, id: String): Pair<Boolean, String> = try {
        val h = URL(url).openConnection() as HttpURLConnection
        try {
            h.requestMethod = "POST"
            h.connectTimeout = 15_000
            h.readTimeout = 15_000
            h.instanceFollowRedirects = false
            h.doOutput = true
            h.setRequestProperty("Content-Type", "application/json")
            h.setRequestProperty("X-KC-Id", id)
            val o = JSONObject(headers)
            o.keys().forEach { h.setRequestProperty(it, o.getString(it)) }
            h.outputStream.use { it.write(payload.toByteArray()) }
            val code = h.responseCode
            (code in 200..299) to "HTTP $code"
        } finally { h.disconnect() }
    } catch (e: Exception) {
        false to e.javaClass.simpleName
    }
}
