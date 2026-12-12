package com.hdp.lira360.storage

import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.hdp.lira360.specs.NativeLocalStoreSpec
import kotlinx.coroutines.CoroutineDispatcher
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch

/**
 * Turbo Native Module exposing Room DB and JSON Key-Value quick reference to JS.
 * Uses a module-scoped SupervisorJob cancelled in invalidate().
 */
class LocalStoreModule(
  reactContext: ReactApplicationContext,
  private val ioDispatcher: CoroutineDispatcher = Dispatchers.IO,
) : NativeLocalStoreSpec(reactContext) {

  private val scope = CoroutineScope(SupervisorJob() + ioDispatcher)
  private val repository = LocalStoreRepository(LocalStoreDataSource(reactContext))

  override fun getName(): String = NAME

  override fun getQuickValue(key: String, promise: Promise) {
    if (key.isBlank()) {
      promise.reject(LocalStoreError.INVALID_ARGUMENT, "Key must not be blank")
      return
    }
    scope.launch {
      try {
        promise.resolve(repository.getQuickValue(key))
      } catch (_: Exception) {
        promise.reject(LocalStoreError.IO_FAILURE, "Failed to read quick value")
      }
    }
  }

  override fun setQuickValue(key: String, jsonValue: String, promise: Promise) {
    if (key.isBlank()) {
      promise.reject(LocalStoreError.INVALID_ARGUMENT, "Key must not be blank")
      return
    }
    scope.launch {
      try {
        repository.setQuickValue(key, jsonValue)
        promise.resolve(null)
      } catch (_: Exception) {
        promise.reject(LocalStoreError.IO_FAILURE, "Failed to write quick value")
      }
    }
  }

  override fun removeQuickValue(key: String, promise: Promise) {
    if (key.isBlank()) {
      promise.reject(LocalStoreError.INVALID_ARGUMENT, "Key must not be blank")
      return
    }
    scope.launch {
      try {
        repository.removeQuickValue(key)
        promise.resolve(null)
      } catch (_: Exception) {
        promise.reject(LocalStoreError.IO_FAILURE, "Failed to remove quick value")
      }
    }
  }

  override fun getQuickSnapshot(promise: Promise) {
    scope.launch {
      try {
        promise.resolve(repository.getQuickSnapshotJson())
      } catch (_: Exception) {
        promise.reject(LocalStoreError.IO_FAILURE, "Failed to read quick snapshot")
      }
    }
  }

  override fun getUserProfile(promise: Promise) {
    scope.launch {
      try {
        val profile = repository.getUserProfile()
        promise.resolve(profile?.let(LocalStoreMapper::toWritableMap))
      } catch (_: Exception) {
        promise.reject(LocalStoreError.DB_FAILURE, "Failed to query user profile")
      }
    }
  }

  override fun saveUserProfile(name: String, completedAt: String, promise: Promise) {
    if (name.isBlank()) {
      promise.reject(LocalStoreError.INVALID_ARGUMENT, "Name must not be blank")
      return
    }
    scope.launch {
      try {
        val saved = repository.saveUserProfile(name, completedAt)
        promise.resolve(LocalStoreMapper.toWritableMap(saved))
      } catch (_: Exception) {
        promise.reject(LocalStoreError.DB_FAILURE, "Failed to save user profile")
      }
    }
  }

  override fun clearUserProfile(promise: Promise) {
    scope.launch {
      try {
        repository.clearUserProfile()
        promise.resolve(null)
      } catch (_: Exception) {
        promise.reject(LocalStoreError.DB_FAILURE, "Failed to clear user profile")
      }
    }
  }

  override fun invalidate() {
    scope.cancel()
    super.invalidate()
  }

  companion object {
    const val NAME = "LocalStore"
  }
}
