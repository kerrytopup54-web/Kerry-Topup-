package com.kcglobal.smstransfert

import android.content.ContentValues
import android.content.Context
import android.database.sqlite.SQLiteDatabase
import android.database.sqlite.SQLiteOpenHelper

data class Rule(val id: Long, val name: String, val senders: List<String>, val url: String,
                val headers: String, val body: String, val enabled: Boolean)
data class Entry(val id: Long, val sender: String, val status: String, val info: String, val at: Long, val message: String)
data class Item(val id: Long, val uid: String, val url: String, val headers: String, val payload: String, val tries: Int, val sender: String)

class Db private constructor(c: Context) : SQLiteOpenHelper(c, "kcsms3.db", null, 2) {
    companion object {
        @Volatile private var instance: Db? = null
        fun get(c: Context) = instance ?: synchronized(this) {
            instance ?: Db(c.applicationContext).also { instance = it }
        }
    }

    override fun onCreate(db: SQLiteDatabase) {
        db.execSQL("CREATE TABLE rules(id INTEGER PRIMARY KEY, name TEXT, senders TEXT, url TEXT, headers TEXT, " +
            "body TEXT, enabled INTEGER DEFAULT 1)")
        db.execSQL("CREATE TABLE queue(id INTEGER PRIMARY KEY, uid TEXT UNIQUE, rule INTEGER, sender TEXT, url TEXT, " +
            "headers TEXT, payload TEXT, status TEXT, tries INTEGER DEFAULT 0, info TEXT DEFAULT '', at INTEGER, message TEXT DEFAULT '')")
    }

    override fun onUpgrade(db: SQLiteDatabase, o: Int, n: Int) {
        if (o < 2) db.execSQL("ALTER TABLE queue ADD COLUMN message TEXT DEFAULT ''")
    }

    fun rules(): List<Rule> = readableDatabase.rawQuery("SELECT id,name,senders,url,headers,body,enabled FROM rules", null).use {
        buildList {
            while (it.moveToNext()) add(Rule(it.getLong(0), it.getString(1), it.getString(2).split("\n"),
                it.getString(3), it.getString(4), it.getString(5), it.getInt(6) == 1))
        }
    }

    fun addRule(name: String, senders: Collection<String>, url: String, headers: String, body: String) {
        writableDatabase.insert("rules", null, ContentValues().apply {
            put("name", name); put("senders", senders.joinToString("\n")); put("url", url)
            put("headers", headers); put("body", body)
        })
    }

    fun updateRule(id: Long, name: String, senders: Collection<String>, url: String, headers: String, body: String) {
        writableDatabase.update("rules", ContentValues().apply {
            put("name", name); put("senders", senders.joinToString("\n")); put("url", url)
            put("headers", headers); put("body", body)
        }, "id=?", arrayOf(id.toString()))
        // Messages still waiting go to the corrected address.
        writableDatabase.update("queue", ContentValues().apply { put("url", url); put("headers", headers) },
            "status!='OK' AND rule=?", arrayOf(id.toString()))
    }

    /** Removing or turning off a rule also cancels what it had not yet sent. */
    private fun cancel(rule: Long) {
        writableDatabase.delete("queue", "status!='OK' AND rule=?", arrayOf(rule.toString()))
    }

    fun deleteRule(r: Rule) {
        writableDatabase.delete("rules", "id=?", arrayOf(r.id.toString()))
        cancel(r.id)
    }

    fun setEnabled(r: Rule, on: Boolean) {
        writableDatabase.update("rules", ContentValues().apply { put("enabled", if (on) 1 else 0) }, "id=?", arrayOf(r.id.toString()))
        if (!on) cancel(r.id)
    }

    fun seen(key: String, rule: Long, at: Long): Boolean = readableDatabase.rawQuery(
        "SELECT 1 FROM queue WHERE rule=$rule AND uid LIKE ? AND ABS(at-$at)<600000 LIMIT 1", arrayOf("$key-%")
    ).use { it.moveToFirst() }

    fun enqueue(uid: String, sender: String, r: Rule, message: String, payload: String, at: Long) {
        writableDatabase.insertWithOnConflict("queue", null, ContentValues().apply {
            put("uid", uid); put("rule", r.id); put("sender", sender); put("url", r.url); put("headers", r.headers)
            put("message", message); put("payload", payload); put("status", "PENDING"); put("at", at)
        }, SQLiteDatabase.CONFLICT_IGNORE)
    }

    fun pending(): List<Item> = readableDatabase.rawQuery(
        "SELECT id,uid,url,headers,payload,tries,sender FROM queue WHERE status='PENDING' ORDER BY id", null
    ).use {
        buildList {
            while (it.moveToNext()) add(Item(it.getLong(0), it.getString(1), it.getString(2), it.getString(3), it.getString(4), it.getInt(5), it.getString(6)))
        }
    }

    fun mark(id: Long, status: String, tries: Int, info: String) {
        val v = ContentValues().apply {
            put("status", status); put("tries", tries); put("info", info)
            if (status == "OK") { put("payload", ""); put("headers", "") }   // do not keep them once delivered
        }
        writableDatabase.update("queue", v, "id=?", arrayOf(id.toString()))
    }

    fun retryFailed() {
        writableDatabase.execSQL("UPDATE queue SET status='PENDING', tries=0 WHERE status='FAILED'")
    }

    fun history(limit: Int): List<Entry> = entries("", emptyArray(), limit)

    /** Looks for a transaction ID, or any other part of a message or sender. */
    fun search(text: String): List<Entry> = entries("WHERE message LIKE ? OR sender LIKE ?", arrayOf("%$text%", "%$text%"), 50)

    private fun entries(where: String, args: Array<String>, limit: Int): List<Entry> = readableDatabase.rawQuery(
        "SELECT id,sender,status,info,at,message FROM queue $where ORDER BY id DESC LIMIT $limit", args
    ).use {
        buildList {
            while (it.moveToNext()) add(Entry(it.getLong(0), it.getString(1), it.getString(2), it.getString(3), it.getLong(4), it.getString(5) ?: ""))
        }
    }

    fun count(status: String, since: Long = 0): Int = readableDatabase.rawQuery(
        "SELECT COUNT(*) FROM queue WHERE status=? AND at>=$since", arrayOf(status)
    ).use { it.moveToFirst(); it.getInt(0) }
}
