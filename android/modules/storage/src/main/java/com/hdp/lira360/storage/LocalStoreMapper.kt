package com.hdp.lira360.storage

import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.WritableMap
import org.json.JSONObject

object LocalStoreMapper {
  fun toWritableMap(entity: UserProfileEntity): WritableMap =
    Arguments.createMap().apply {
      putString("id", entity.id)
      putString("name", entity.name)
      putString("completedAt", entity.completedAt)
      putString("updatedAt", entity.updatedAt)
    }

  fun mapToJsonString(entries: Map<String, *>): String {
    val json = JSONObject()
    for ((key, value) in entries) {
      if (value is String) {
        json.put(key, value)
      }
    }
    return json.toString()
  }
}
