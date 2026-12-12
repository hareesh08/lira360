package com.hdp.lira360.storage

import androidx.room.ColumnInfo
import androidx.room.Dao
import androidx.room.Database
import androidx.room.Entity
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.PrimaryKey
import androidx.room.Query
import androidx.room.RoomDatabase

@Entity(tableName = "user_profile")
data class UserProfileEntity(
  @PrimaryKey
  @ColumnInfo(name = "id")
  val id: String = SINGLETON_ID,
  @ColumnInfo(name = "name")
  val name: String,
  @ColumnInfo(name = "completed_at")
  val completedAt: String,
  @ColumnInfo(name = "updated_at")
  val updatedAt: String,
) {
  companion object {
    const val SINGLETON_ID = "primary_user"
  }
}

@Dao
interface UserProfileDao {
  @Query("SELECT * FROM user_profile WHERE id = :id LIMIT 1")
  suspend fun findById(id: String = UserProfileEntity.SINGLETON_ID): UserProfileEntity?

  @Insert(onConflict = OnConflictStrategy.REPLACE)
  suspend fun upsert(profile: UserProfileEntity)

  @Query("DELETE FROM user_profile")
  suspend fun deleteAll()
}

@Database(
  entities = [UserProfileEntity::class],
  version = 1,
  exportSchema = false,
)
abstract class LiraDatabase : RoomDatabase() {
  abstract fun userProfileDao(): UserProfileDao
}
