package com.hdp.lira360.storage

/**
 * Stable error codes surfaced from the storage Turbo Module to JavaScript.
 * Never leak raw stack traces across the bridge.
 */
object LocalStoreError {
  const val INVALID_ARGUMENT = "E_STORAGE_INVALID_ARG"
  const val IO_FAILURE = "E_STORAGE_IO"
  const val DB_FAILURE = "E_STORAGE_DB"
}
