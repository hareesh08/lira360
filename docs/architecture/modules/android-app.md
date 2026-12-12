 Android App (`:app`)

## Purpose

Owns the Android application entry point, manifest, resources, and React Native host wiring (`android/app`). It does not own Gradle policy ([build tooling](build-tooling.md)), product data, or JavaScript UI ([welcome](welcome.md), [dashboard](dashboard.md)).

## Location

- Module build: `android/app/build.gradle`
- Entry activity: `android/app/src/main/java/com/hdp/lira360/MainActivity.kt`
- Application host: `android/app/src/main/java/com/hdp/lira360/MainApplication.kt`
- Storage sources compiled into `:app`: `android/modules/storage/src/main/java/com/hdp/lira360/storage/`
- Manifests: `android/app/src/main/AndroidManifest.xml` (release/base), `android/app/src/debug/AndroidManifest.xml` (debug Metro `INTERNET`)
- Resources: `android/app/src/main/res/` (adaptive launcher icons in `mipmap-anydpi-v26/ic_launcher.xml` and `ic_launcher_round.xml` + `mipmap-{mdpi,hdpi,xhdpi,xxhdpi,xxxhdpi}/ic_launcher*.png` including circular `ic_launcher_round.png`)

## Data flow

Launcher intent to `MainActivity : ReactActivity()` -> `DefaultReactActivityDelegate` -> `MainApplication.reactHost` (`getDefaultReactHost`) -> Hermes JS runtime (`index.js` -> `src/app/App.tsx`).

## Key types

- `MainActivity : ReactActivity()` (`getMainComponentName() = "Lira360"`)
- `MainApplication : Application(), ReactApplication` (`reactHost`, `loadReactNative(this)`)

## Invariants

1. `namespace` and `applicationId` are `com.hdp.lira360` (`app/build.gradle`).
2. `MainActivity` is the only exported launcher activity and the only intent filter in the manifest.
3. The app label resolves to `@string/app_name`; the manifest theme resolves to `@style/AppTheme`; the launcher icons resolve to `@mipmap/ic_launcher` and `@mipmap/ic_launcher_round` (adaptive icons on API 26+ including `<monochrome>` for Android 13+ themed icons, plus density-bucket `ic_launcher.png` and circular `ic_launcher_round.png` fallbacks for API 24â€“25).
4. There is no Compose module: the activity is a plain `ReactActivity` and product UI is React Native ([ADR-001](../decisions/ADR-001.md)).
5. SDK levels are compile 37, target 37, min 24 (`app/build.gradle`).
6. Source packages stay under `com.hdp.lira360`; the storage sources in `android/modules/storage` are added to the `:app` Java source set (`sourceSets.main.java.srcDirs += ['../modules/storage/src/main/java']`).
7. `:app` declares Room `2.7.1` (`room-runtime`, `room-ktx`, `kapt room-compiler`) and `kotlinx-coroutines-android` `1.10.2`; the storage database is `lira360.db` ([local storage](../integrations/local-storage.md)).
8. Both debug and release build types sign with the committed debug keystore; a production keystore is not configured yet.

## Failure modes

- Missing Android platform 37 or a required build-tools version causes configuration or compile failure; install it with the SDK Manager.
- An AGP or Kotlin version mismatch causes plugin resolution or compile errors; change module versions in the catalog and wrapper/foojay in their files ([build tooling](build-tooling.md)).
- A missing `local.properties` or `sdk.dir` causes an SDK location error; regenerate it from Android Studio and do not commit it.
- No production signing config exists: `assembleRelease` reuses the debug keystore and `minifyEnabled false`, so it is installable but not a store build ([LIRA-003](../../issues-tracker.md#lira-003-no-production-signing-config), [LIRA-005](../../issues-tracker.md#lira-005-release-shrinking-is-disabled)).
- The release variant builds: kapt runs in-process (`kapt.workers.isolation=none`) with a pinned `kotlin-metadata-jvm`, as described in [build tooling](build-tooling.md).
- Compose is frozen: only migration-blocking fixes; no new product features here.

## Tests

- `.\gradlew.bat :app:assembleDebug` and `:app:assembleRelease` inside `android/` build installable APKs; both sign with the debug keystore (see Failure modes).
- There are no JVM or instrumented test sources under `app/src/test` or `app/src/androidTest` yet; JS coverage lives in Jest ([LIRA-004](../../issues-tracker.md#lira-004-no-instrumented-tests-and-arm64-only-builds)).
- `:app:lintDebug` is the Android lint gate ([build tooling](build-tooling.md)).

## Related

- [Architecture index](../index.md)
- [Build tooling](build-tooling.md)
- [ADR-001](../decisions/ADR-001.md)
- [ADR-003](../decisions/ADR-003.md)
- [Code style](../../code-style.md)
