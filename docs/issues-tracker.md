# Issues Tracker

Ledger of known defects, build blockers, and accepted gaps. One row per issue, details below. An issue is `Open` until code, tests, or a recorded verification prove it fixed; then it moves to `Resolved` with the commit or build that proved it.

The code and [architecture docs](architecture/index.md) are the source of truth. When this page and the code disagree, fix this page.

## Status board

| ID | Area | Summary | Status | Fixed in |
| --- | --- | --- | --- | --- |
| [LIRA-001](#lira-001-kotlin-metadata-version-breaks-room-kapt) | Build / kapt | Room kapt cannot read Kotlin 2.3.0 metadata | Resolved | `android/app/build.gradle` (`kotlin-metadata-jvm` pin) |
| [LIRA-002](#lira-002-room-verifier-cannot-write-its-temp-files) | Build / kapt | Room's SQLite verifier fails writing to `C:\WINDOWS` | Resolved | `android/gradle.properties`, `android/app/build.gradle` (in-process kapt) |
| [LIRA-003](#lira-003-no-production-signing-config) | Release | Release APK is signed with the debug keystore | Open | — |
| [LIRA-004](#lira-004-no-instrumented-tests-and-arm64-only-builds) | Testing | No instrumented tests; only arm64 devices can run builds | Open | — |
| [LIRA-005](#lira-005-release-shrinking-is-disabled) | Release | `minifyEnabled false`, so release is unshrunk | Open | — |

## Resolved

### LIRA-001 Kotlin metadata version breaks Room kapt

- **First seen:** 2026-12-12, `:app:assembleRelease`.
- **Symptom:**
  ```
  Execution failed for task ':app:kaptReleaseKotlin'.
  Caused by: com.sun.tools.javac.processing.AnnotationProcessingError:
    java.lang.IllegalArgumentException: Provided Metadata instance has version 2.3.0,
    while maximum supported version is 2.2.0.
    To support newer versions, update the kotlin-metadata-jvm library.
      at kotlin.metadata.jvm.internal.JvmReadUtils.checkMetadataVersionForRead
      at androidx.room.compiler.processing.javac.kotlin.KmClassContainer$Companion.createFor
  ```
- **Root cause:** Room `2.7.1` pulls `kotlin-metadata-jvm:2.1.10` through `room-compiler-processing`. Kotlin `2.3.21` emits Kotlin metadata `2.3.0`, and Room reads classes with `KotlinClassMetadata.readStrict`, which rejects newer metadata. Upgrading Room does not help: Room `2.8.5` still ships `kotlin-metadata-jvm:2.2.0`.
- **Fix:** pin the metadata reader on the kapt processor classpath so it matches the compiler that produced the metadata:
  ```groovy
  // android/app/build.gradle
  kapt("org.jetbrains.kotlin:kotlin-metadata-jvm:$kotlinVersion")
  ```
  Remove this pin once Room ships a `kotlin-metadata-jvm` that supports the project's Kotlin version.
- **Verification:** `:app:kaptReleaseKotlin` and `:app:assembleRelease` succeed; the release APK installs and launches.
- **Related:** [build tooling](architecture/modules/build-tooling.md).

### LIRA-002 Room verifier cannot write its temp files

- **First seen:** 2026-12-12, `:app:kaptReleaseKotlin` after LIRA-001 was fixed.
- **Symptom:**
  ```
  java.nio.file.AccessDeniedException: C:\WINDOWS\sqlite-3.41.2.2-<uuid>-sqlitejdbc.dll.lck
      at org.sqlite.SQLiteJDBCLoader.extractAndLoadLibraryFile
      at androidx.room.verifier.DatabaseVerifier.<clinit>
      at androidx.room.processor.DatabaseProcessor.doProcess
  ```
- **Root cause:** Room's SQL verifier initializes sqlite-jdbc, which unpacks its native library into `java.io.tmpdir` (`org.sqlite.tmpdir` is unset). Kapt ran in a forked Gradle worker (`PROCESS` isolation) on the auto-provisioned JDK 17 toolchain; that worker's environment has no `TEMP`/`TMP`/`USERPROFILE`, so the JVM falls back to `C:\WINDOWS`, which is not writable. Kotlin ignores `kapt.workers.isolation=none` whenever the Kotlin Java toolchain differs from the Gradle JVM, and RNGP forces `jvmToolchain(17)` on every module.
- **Fix (two parts, both required):**
  1. `android/gradle.properties`: `kapt.workers.isolation=none` runs kapt in the Gradle daemon, which has a writable temp directory.
  2. `android/app/build.gradle`: a `kotlin` block pins `jvmToolchain(JavaVersion.current()...)` so the toolchain matches the Gradle JVM, then sets `compilerOptions.jvmTarget` to `JVM_17` to stay aligned with `compileOptions` (Java 17).
- **Rejected fix:** `react.internal.disableJavaVersionAlignment=true`. It makes RNGP skip alignment for *every* module, so library modules fail with `Inconsistent JVM-target compatibility ... (11) and compileKotlin (21)`.
- **Verification:** `:app:kaptReleaseKotlin`, `:app:assembleRelease`, and `:app:assembleDebug` succeed.
- **Related:** [build tooling](architecture/modules/build-tooling.md), [android app](architecture/modules/android-app.md).

## Open

### LIRA-003 No production signing config

- **Symptom:** `assembleRelease` reuses `android/app/debug.keystore`, so the APK is installable but cannot be published or upgraded over a store build.
- **Why it is open:** creating and storing a production keystore is a release decision; no CI or secret storage exists yet ([foundation task](../.agents/tasks/foundation-tooling.md)).
- **Exit criteria:** release signing config from a keystore outside the repository, documented password handling, and a verified `assembleRelease`.
- **Related:** [commit style](commit-style.md), [build tooling](architecture/modules/build-tooling.md).

### LIRA-004 No instrumented tests and arm64-only builds

- **Symptom:** there are no JVM/instrumented test sources, and `reactNativeArchitectures=arm64-v8a` means an `x86_64` emulator cannot install the app. Verification currently needs a physical arm64 device.
- **Why it is open:** the test scaffold and a multi-ABI strategy are not part of the current milestone.
- **Exit criteria:** instrumented smoke test for launch + storage, plus either a documented arm64 device or an `x86_64` build path for emulators.
- **Related:** [android app](architecture/modules/android-app.md), [build tooling](architecture/modules/build-tooling.md).

### LIRA-005 Release shrinking is disabled

- **Symptom:** `enableProguardInReleaseBuilds = false`, so release APKs keep all code and resources (currently ~24 MB) and ship no R8 optimization.
- **Why it is open:** enabling R8 needs keep rules validated against React Native, Hermes, and Room generated code.
- **Exit criteria:** R8 enabled with rules verified on a release build, then a launch smoke test on device.
- **Related:** [build tooling](architecture/modules/build-tooling.md).

## Lessons

- A stale incremental output can hide a broken toolchain: `:app:kaptDebugKotlin` had never run under Kotlin 2.3.21, so "debug builds pass" was misleading. Verify build-config changes with `--rerun-tasks` or a clean variant, not just the cached task.
- Fix one kapt layer at a time: the metadata reader and the temp-directory problem surface in sequence, and the second only appears after the first is resolved.

## Related

- [Documentation map](README.md)
- [Build tooling](architecture/modules/build-tooling.md)
- [Android app](architecture/modules/android-app.md)
- [Agent rules](../.agents/rules/rules.md)
