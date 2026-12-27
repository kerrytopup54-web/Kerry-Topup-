package com.kcglobal.smstransfert

import android.content.ContentValues
import android.content.Context
import android.database.sqlite.SQLiteDatabase
import android.database.sqlite.SQLiteOpenHelper

data class Rule(val id: Long, val sender: String, val keyword: String, val url: String, val secret: String, val enabled: Boolean = true)
data class Entry(val sender: String, val status: String, val info: String, val at: Long)
data class Item(val id: Long, val url: String, val secret: String, val payload: String, val tries: Int)

class Db private constructor(c: Context) : SQLiteOpenHelper(c, "kcsms.db", null, 2) {
    companion object {
        @Volatile private var instance: Db? = null
        fun get(c: Context) = instance ?: synchronized(this) {
            instance ?: Db(c.applicationContext).also { instance = it }
        }
    }

    override fun onCreate(db: SQLiteDatabase) {
        db.execSQL("CREATE TABLE rules(id INTEGER PRIMARY KEY, sender TEXT, keyword TEXT, url TEXT, secret TEXT, enabled INTEGER DEFAULT 1)")
        db.execSQL("CREATE TABLE queue(id INTEGER PRIMARY KEY, uid TEXT UNIQUE, sender TEXT, url TEXT, secret TEXT, " +
            "payload TEXT, status TEXT, tries INTEGER DEFAULT 0, info TEXT DEFAULT '', at INTEGER)")
    }

    override fun onUpgrade(db: SQLiteDatabase, o: Int, n: Int) {
        if (o < 2) db.execSQL("ALTER TABLE rules ADD COLUMN enabled INTEGER DEFAULT 1")
    }

    fun rules(): List<Rule> = readableDatabase.rawQuery("SELECT id,sender,keyword,url,secret,enabled FROM rules", null).use {
        buildList { while (it.moveToNext()) add(Rule(it.getLong(0), it.getString(1), it.getString(2), it.getString(3), it.getString(4), it.getInt(5) == 1)) }
    }

    fun addRule(sender: String, keyword: String, url: String, secret: String) {
        writableDatabase.insert("rules", null, ContentValues().apply {
            put("sender", sender); put("keyword", keyword); put("url", url); put("secret", secret)
        })
    }

    /** Removing a rule also cancels what it had not yet sent. */
    fun deleteRule(r: Rule) {
        writableDatabase.delete("rules", "id=?", arrayOf(r.id.toString()))
        writableDatabase.delete("queue", "status='PENDING' AND url=?", arrayOf(r.url))
    }

    fun enqueue(uid: String, sender: String, r: Rule, payload: String) {
        writableDatabase.insertWithOnConflict("queue", null, ContentValues().apply {
            put("uid", uid); put("sender", sender); put("url", r.url); put("secret", r.secret)
            put("payload", payload); put("status", "PENDING"); put("at", System.currentTimeMillis())
        }, SQLiteDatabase.CONFLICT_IGNORE)
    }

    fun pending(): List<Item> = readableDatabase.rawQuery(
        "SELECT id,url,secret,payload,tries FROM queue WHERE status='PENDING' ORDER BY id", null
    ).use { buildList { while (it.moveToNext()) add(Item(it.getLong(0), it.getString(1), it.getString(2), it.getString(3), it.getInt(4))) } }

    fun mark(id: Long, status: String, tries: Int, info: String) {
        val v = ContentValues().apply {
            put("status", status); put("tries", tries); put("info", info)
            if (status == "OK") put("payload", "")   // do not keep the SMS once delivered
        }
        writableDatabase.update("queue", v, "id=?", arrayOf(id.toString()))
    }

    fun retryFailed() {
        writableDatabase.execSQL("UPDATE queue SET status='PENDING', tries=0 WHERE status='FAILED'")
    }

    /** Turning a rule off also cancels what it had not yet sent. */
    fun setEnabled(r: Rule, on: Boolean) {
        writableDatabase.update("rules", ContentValues().apply { put("enabled", if (on) 1 else 0) }, "id=?", arrayOf(r.id.toString()))
        if (!on) writableDatabase.delete("queue", "status='PENDING' AND url=?", arrayOf(r.url))
    }

    fun history(limit: Int): List<Entry> = readableDatabase.rawQuery(
        "SELECT sender,status,info,at FROM queue ORDER BY id DESC LIMIT $limit", null
    ).use { buildList { while (it.moveToNext()) add(Entry(it.getString(0), it.getString(1), it.getString(2), it.getLong(3))) } }

    fun count(status: String, since: Long = 0): Int = readableDatabase.rawQuery(
        "SELECT COUNT(*) FROM queue WHERE status=? AND at>=$since", arrayOf(status)
    ).use { it.moveToFirst(); it.getInt(0) }
}
