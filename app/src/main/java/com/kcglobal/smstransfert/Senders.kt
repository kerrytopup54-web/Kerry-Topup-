package com.kcglobal.smstransfert

import android.content.Context
import android.net.Uri
import android.provider.ContactsContract.CommonDataKinds.Phone

/** A sender the user can pick. Read on the phone only, never uploaded. */
data class Choice(val label: String, val value: String)

object Senders {
    /** Sender names and numbers from the inbox. Message text is not read. */
    fun fromInbox(c: Context): List<Choice> {
        val seen = LinkedHashSet<String>()
        c.contentResolver.query(Uri.parse("content://sms/inbox"), arrayOf("address"), null, null, "date DESC")?.use {
            while (it.moveToNext() && seen.size < 200) it.getString(0)?.let { a -> seen.add(a) }
        }
        return seen.map { Choice(it, it) }
    }

    fun fromContacts(c: Context): List<Choice> {
        val list = ArrayList<Choice>()
        c.contentResolver.query(Phone.CONTENT_URI, arrayOf(Phone.DISPLAY_NAME, Phone.NUMBER), null, null, Phone.DISPLAY_NAME)?.use {
            while (it.moveToNext()) {
                val number = it.getString(1) ?: continue
                list.add(Choice("${it.getString(0) ?: number}\n$number", number))
            }
        }
        return list.distinctBy { it.value.filter(Char::isDigit) }
    }

    /** Same name, or same phone number written differently (+509 or not, spaces, dashes). */
    fun same(rule: String, from: String): Boolean {
        if (rule.equals(from, true)) return true
        val phone = Regex("[+0-9 ()-]+")
        if (!phone.matches(rule) || !phone.matches(from)) return false
        val a = rule.filter(Char::isDigit)
        val b = from.filter(Char::isDigit)
        return a.length >= 8 && b.length >= 8 && a.takeLast(8) == b.takeLast(8)
    }
}
