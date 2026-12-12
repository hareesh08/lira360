package com.hdp.lira360.storage

import android.content.Context
import android.content.SharedPreferences
import androidx.room.Room

/**
 * Owns both on-device persistence engines:
 * 1) SharedPreferences for O(1) JSON key-value quick reference.
 * 2) Room SQLite database for structured entities.
 */
class LocalStoreDataSource(context: Context) {
  private val appContext = context.applicationContext

  private val prefs: SharedPreferences by lazy {
    appContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
  }

  private val database: LiraDatabase by lazy {
    Room.databaseBuilder(appContext, LiraDatabase::class.java, DB_NAME)
      .fallbackToDestructiveMigration(dropAllTables = false)
      .build()
  }

  fun getQuickValue(key: String): String? = prefs.getString(key, null)

  fun setQuickValue(key: String, jsonValue: String) {
    prefs.edit().putString(key, jsonValue).apply()
  }

  fun removeQuickValue(key: String) {
    prefs.edit().remove(key).apply()
  }

  fun getAllQuickValues(): Map<String, *> = prefs.all

  suspend fun getUserProfile(): UserProfileEntity? = database.userProfileDao().findById()

  suspend fun upsertUserProfile(entity: UserProfileEntity) {
    database.userProfileDao().upsert(entity)
  }

  suspend fun clearUserProfile() {
    database.userProfileDao().deleteAll()
  }

  companion object {
    private const val PREFS_NAME = "lira360_quick_kv"
    private const val DB_NAME = "lira360.db"
  }
}
