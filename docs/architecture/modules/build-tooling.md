 Build Tooling

## Purpose

Owns Gradle policy: wrapper, plugin resolution, JVM arguments, configuration cache. Not application behavior or UI. The `:app` build consumes this policy ([android-app](android-app.md)). There is no `gradle/libs.versions.toml` yet; versions are explicit in the root and app build files.

## Location

- `android/settings.gradle`: React Native Gradle plugin (`@react-native/gradle-plugin`), autolinking, `:app`.
- `android/build.gradle`: SDK levels (`compileSdkVersion 37`, `targetSdkVersion 37`, `minSdkVersion 24`, `buildToolsVersion 37.0.0`, `ndkVersion 28.2.13676358`, `kotlinVersion 2.3.21`).
- `android/gradle.properties`: JVM args, `kapt.workers.isolation=none`, `newArchEnabled=true`, `hermesEnabled=true`, `edgeToEdgeEnabled=true`, `android.builtInKotlin=false`, `android.newDsl=false`.
- `android/gradle/wrapper/gradle-wrapper.properties`: Gradle wrapper pinned for the RN 0.89.0 Android build.
- `android/local.properties`: machine-specific SDK path, gitignored.
- `android/app/build.gradle`: `:app` module configuration, React Native `autolinkLibrariesWithApp()`, the `kapt` plugin, Room/coroutines dependencies, the `kotlin` block that pins the toolchain to the Gradle JVM and Java/Kotlin output to 17, and the `sourceSets` entry that compiles `android/modules/storage` into `:app`.

## Data flow

Wrapper (`android/gradlew.bat`) -> Gradle `9.4.1` -> `android/settings.gradle` (`@react-native/gradle-plugin` + autolinking) -> `android/build.gradle` -> `android/app/build.gradle`.

## Key entries

- Gradle `9.4.1` (`android/gradle/wrapper/gradle-wrapper.properties`), JDK 21 build JVM.
- `android/gradle.properties`: `org.gradle.parallel=true`, `org.gradle.caching=true`, `org.gradle.jvmargs=-Xmx3072m -XX:MaxMetaspaceSize=1024m`, `kotlin.daemon.jvmargs=-Xmx1536m`, `reactNativeArchitectures=arm64-v8a`, `newArchEnabled=true`, `hermesEnabled=true`, `edgeToEdgeEnabled=true`.
- `android/build.gradle`: `buildToolsVersion = "37.0.0"`, `minSdkVersion = 24`, `compileSdkVersion = 37`, `targetSdkVersion = 37`, `ndkVersion = "28.2.13676358"`, `kotlinVersion = "2.3.21"`.
- `android/settings.gradle` includes only `:app` plus the React Native Gradle plugin build; `android/modules/storage` is not a separate Gradle project. Its Kotlin sources are compiled into `:app` via `sourceSets.main.java.srcDirs`.
- `android/app/build.gradle` applies `org.jetbrains.kotlin.kapt` for Room codegen: `androidx.room:room-runtime:2.7.1`, `room-ktx:2.7.1`, `kapt room-compiler:2.7.1`, plus `kotlinx-coroutines-android:1.10.2`.
- Room's processor cannot read Kotlin `2.3.0` metadata with its own `kotlin-metadata-jvm:2.1.10`, so `kapt("org.jetbrains.kotlin:kotlin-metadata-jvm:$kotlinVersion")` pins the reader to `2.3.21`.
- The `kotlin` block calls `jvmToolchain(JavaVersion.current()...)` to undo RNGP's forced JDK 17 toolchain, then sets `jvmTarget` to 17 so Kotlin matches `compileOptions`. Kapt only honours `kapt.workers.isolation=none` when the toolchain equals the Gradle JVM.
- `android/core/` is an empty target-tree placeholder; no sources live there yet.

## Invariants

1. Wrapper version is pinned in `android/gradle/wrapper/gradle-wrapper.properties`; never hand-edit the wrapper jar.
2. `android/local.properties` is never committed.
3. Add Gradle subprojects in `android/settings.gradle`.
4. Keep `reactNativeArchitectures=arm64-v8a` unless multi-ABI release builds are explicitly requested.

## Failure modes

- Gradle/AGP mismatch: change wrapper and AGP together.
- Missing platform 37 or build-tools: install via SDK Manager.
- First build needs network for dependencies.
- Configuration-cache issue: retry with `--no-configuration-cache`.
- Missing `local.properties`: set `sdk.dir`.
- RN migration must reconcile built-in Kotlin and new DSL with the RN template flags (`android.builtInKotlin=false`, `android.newDsl=false`).
- Release builds are unblocked. Two kapt failures had to be fixed together and must stay fixed (details in [the issues tracker](../../issues-tracker.md)):
  - `Provided Metadata instance has version 2.3.0, while maximum supported version is 2.2.0` â€” Room's transitive `kotlin-metadata-jvm` is older than Kotlin; fix by pinning `kotlin-metadata-jvm` on the `kapt` configuration.
  - `java.nio.file.AccessDeniedException: C:\WINDOWS\sqlite-...-sqlitejdbc.dll.lck` â€” Room's SQL verifier unpacks sqlite-jdbc into `java.io.tmpdir`. Kapt forked workers get an environment without `TEMP`/`TMP` on Windows, so the JVM falls back to `C:\WINDOWS`. Fix by running kapt in-process (`kapt.workers.isolation=none`) with the Kotlin toolchain matched to the Gradle JVM.
  - Raising `react.internal.disableJavaVersionAlignment` globally is the wrong fix: it skips alignment for every module and breaks library Kotlin targets.

Target baseline: rules section 1, [ADR-004](../decisions/ADR-004.md). CI is not configured; see [the tooling task](../../../.agents/tasks/foundation-tooling.md).

## Tests

```powershell
Push-Location android; .\gradlew.bat :app:assembleDebug; Pop-Location
Push-Location android; .\gradlew.bat :app:assembleRelease; Pop-Location
Push-Location android; .\gradlew.bat :app:lintDebug; Pop-Location
```

`TODO(verify): exact build-tools version resolved by AGP 9.4.1.`

## Related

- [Architecture index](../index.md)
- [Android app](android-app.md)
- [ADR-001](../decisions/ADR-001.md)
- [ADR-004](../decisions/ADR-004.md)
- [Agent rules](../../../.agents/rules/rules.md)
