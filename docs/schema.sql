-- Lira360 database schema snapshot
--
-- Source of truth: android/modules/storage/src/main/java/com/hdp/lira360/storage/LiraDatabase.kt
-- Database: lira360.db (Room v1)

CREATE TABLE IF NOT EXISTS user_profile (
  id TEXT NOT NULL PRIMARY KEY,
  name TEXT NOT NULL,
  completed_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
