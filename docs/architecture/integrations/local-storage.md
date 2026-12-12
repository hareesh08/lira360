# Integration: Local Storage (`LocalStore` Turbo Module)

## Purpose

Provides offline-first persistence across Android Room (SQLite) for structured relational data and Android `SharedPreferences` for O(1) JSON key-value quick reference.

## Contract

- TypeScript Turbo Module spec: `src/specs/NativeLocalStore.ts` (`getQuickValue`, `setQuickValue`, `removeQuickValue`, `getQuickSnapshot`, `getUserProfile`, `saveUserProfile`, `clearUserProfile`)
- JS service wrapper: `src/shared/storage/preferences.ts` (UI never imports `NativeLocalStore` directly; falls back to an in-memory store in Jest/non-native runs)
- Android sources: `android/modules/storage/src/main/java/com/hdp/lira360/storage/` — compiled into `:app` through `sourceSets.main.java.srcDirs`, not a separate Gradle project ([build tooling](../modules/build-tooling.md))
  - `LocalStoreModule.kt` (extends `NativeLocalStoreSpec`, module `CoroutineScope` with `SupervisorJob` + `Dispatchers.IO`, cancelled in `invalidate()`)
  - `LocalStoreRepository.kt` (coordinates Room DB + JSON quick-ref sync)
  - `LocalStoreDataSource.kt` (Room `LiraDatabase` `lira360.db` + `SharedPreferences` `lira360_quick_kv`)
  - `LiraDatabase.kt` (Room v1 database, `user_profile` table)
  - `LocalStoreMapper.kt`, `LocalStoreError.kt`, `LocalStorePackage.kt`
- Dependencies: Room `2.7.1` (`room-runtime`, `room-ktx`, `kapt room-compiler`) and `kotlinx-coroutines-android` `1.10.2` ([android app](../modules/android-app.md)).

## Quick-Reference Keys (`lira360_quick_kv`)

| Key | JSON Value | Purpose |
| --- | --- | --- |
| `lira.profile.v1` | `{"name":"...","age":null\|number,"completedAt":"...","bio":"..."}` | Cached profile for O(1) reads before falling back to Room DB |
| `lira.hasLaunchedBefore.v1` | `true` | Distinguishes first-launch "Life Born" vs returning time-of-day Welcome |
| `lira.userName.v1` | `"<name>"` | Personalized greeting on returning launches without waiting for SQLite |
| `lira.bio.v1` | `"<bio>"` | Quick-reference bio string updated alongside `lira.profile.v1` |
| `lira.theme.v1` | `"system" \| "light" \| "dark"` | Persisted theme preference |
| `lira.notchEnabled.v1` | `true \| false` | Persisted top status-bar / notch scrim toggle controlled from Me -> Settings |
| `lira.workspace.v1` | `"personal" \| "<workspace id>"` | Last workspace picked from the Today header switcher; absent until the first pick |
| `lira.lastLaunchAt.v1` | `"<ISO-8601>"` | Last returning launch timestamp |

## Read-Through & Backfill Flow

1. `loadQuickLaunchContext()` / `loadProfile()` checks `lira360_quick_kv` first.
2. If `userName` is present, it returns immediately without querying SQLite.
3. If `userName` is `null` / missing, it queries Room (`user_profile`), backfills `lira360_quick_kv` (`lira.profile.v1`, `lira.hasLaunchedBefore.v1`, `lira.userName.v1`), and returns the profile to the app.
4. `saveProfile()` writes Room first (`saveUserProfile(name, completedAt)`), then writes the full profile JSON (including `age` and `bio`, which Room v1 does not store) plus `userName`/`hasLaunchedBefore` to the KV cache.
5. `clearProfile()` clears `user_profile` and removes the profile, bio, user-name, has-launched, and last-launch keys; theme, notch, and workspace preferences survive a profile reset.

## Error Codes

- `E_STORAGE_INVALID_ARG`: blank key or blank user name
- `E_STORAGE_IO`: `SharedPreferences` read/write error
- `E_STORAGE_DB`: Room SQLite query/upsert/delete error

## Related

- [Schema snapshot](../../schema.sql)
- [ADR-002](../decisions/ADR-002.md)
- [ADR-004](../decisions/ADR-004.md)
