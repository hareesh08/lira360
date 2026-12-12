package com.hdp.lira360.storage

import org.json.JSONObject
import java.time.Instant

/**
 * Coordinates structured Room persistence with the JSON key-value quick reference.
 */
class LocalStoreRepository(
  private val dataSource: LocalStoreDataSource,
) {
  fun getQuickValue(key: String): String? = dataSource.getQuickValue(key)

  fun setQuickValue(key: String, jsonValue: String) {
    dataSource.setQuickValue(key, jsonValue)
  }

  fun removeQuickValue(key: String) {
    dataSource.removeQuickValue(key)
  }

  fun getQuickSnapshotJson(): String =
    LocalStoreMapper.mapToJsonString(dataSource.getAllQuickValues())

  suspend fun getUserProfile(): UserProfileEntity? = dataSource.getUserProfile()

  suspend fun saveUserProfile(name: String, completedAt: String): UserProfileEntity {
    val nowIso = Instant.now().toString()
    val entity = UserProfileEntity(
      id = UserProfileEntity.SINGLETON_ID,
      name = name.trim(),
      completedAt = completedAt,
      updatedAt = nowIso,
    )
    dataSource.upsertUserProfile(entity)

    // Keep JSON key-value quick reference in sync for O(1) boot lookup.
    val profileJson = JSONObject().apply {
      put("name", entity.name)
      put("completedAt", entity.completedAt)
    }.toString()
    dataSource.setQuickValue(KEY_PROFILE, profileJson)
    dataSource.setQuickValue(KEY_HAS_LAUNCHED, "true")
    dataSource.setQuickValue(KEY_USER_NAME, JSONObject.quote(entity.name))
    dataSource.setQuickValue(KEY_LAST_LAUNCH_AT, JSONObject.quote(nowIso))
    return entity
  }

  suspend fun clearUserProfile() {
    dataSource.clearUserProfile()
    dataSource.removeQuickValue(KEY_PROFILE)
    dataSource.removeQuickValue(KEY_HAS_LAUNCHED)
    dataSource.removeQuickValue(KEY_USER_NAME)
  }

  companion object {
    private const val KEY_PROFILE = "lira.profile.v1"
    private const val KEY_HAS_LAUNCHED = "lira.hasLaunchedBefore.v1"
    private const val KEY_USER_NAME = "lira.userName.v1"
    private const val KEY_LAST_LAUNCH_AT = "lira.lastLaunchAt.v1"
  }
}
