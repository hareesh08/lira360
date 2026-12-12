# Android App (`:app`)

## Purpose

Owns the Android application entry point, manifest, resources, and the current Compose UI. It does not own Gradle policy or versions ([build tooling](build-tooling.md)), product data (none exists), or the planned React Native UI ([ADR-001](../decisions/ADR-001.md)). After ADR-001, this module moves under `android/app` and becomes wiring only ([ADR-004](../decisions/ADR-004.md)).

## Location

- Module build: `app/build.gradle.kts`
- Entry activity: `app/src/main/java/com/hdp/lira360/MainActivity.kt`
- Theme: `app/src/main/java/com/hdp/lira360/ui/theme/Theme.kt`, `Color.kt`, `Type.kt`
- Manifest: `app/src/main/AndroidManifest.xml`
- Resources: `app/src/main/res/` (`values/strings.xml`, `values/themes.xml`, launcher mipmaps and drawables)
- JVM tests: `app/src/test/java/com/hdp/lira360/ExampleUnitTest.kt`
- Instrumented tests: `app/src/androidTest/java/com/hdp/lira360/ExampleInstrumentedTest.kt`

## Data flow

Launcher intent to `MainActivity`. In `onCreate`, `enableEdgeToEdge()` runs, then `setContent { Lira360Theme { Scaffold { Greeting } } }` renders static content. There is no data source, repository, or persistence.

## Key types

- `MainActivity : ComponentActivity`
- `Greeting(name, modifier)` composable with a preview
- `Lira360Theme(darkTheme, dynamicColor, content)`
- `DarkColorScheme` and `LightColorScheme` in `Theme.kt`
- `Typography` in `Type.kt`
- `Purple80`, `PurpleGrey80`, `Pink80`, `Purple40`, `PurpleGrey40`, `Pink40` in `Color.kt`
- `Theme.Lira360` style in `res/values/themes.xml`
- `app_name` string in `res/values/strings.xml`

## Invariants

1. `namespace` and `applicationId` are `com.hdp.lira360` (`app/build.gradle.kts`), and the instrumented test asserts the package name.
2. `MainActivity` is the only exported launcher activity and the only intent filter in the manifest.
3. The app label resolves to `@string/app_name`; the manifest theme resolves to `@style/Theme.Lira360`.
4. Compose is enabled (`buildFeatures.compose = true`); Java source and target are 11.
5. SDK levels are compile 37, target 37, min 24 (`app/build.gradle.kts`).
6. Source packages stay under `com.hdp.lira360`; JVM tests live in `app/src/test`, instrumented tests in `app/src/androidTest`.
7. Release builds set `optimization { enable = true }` for `androidx.**`, `kotlin.**`, and `kotlinx.**` (`buildTypes.release.optimization`); confirm R8/minify semantics with a release build.

## Failure modes

- Missing Android platform 37 or a required build-tools version causes configuration or compile failure; install it with the SDK Manager.
- An AGP, Kotlin, or Compose version mismatch causes plugin resolution or compile errors; change module versions in the catalog and wrapper/foojay in their files ([build tooling](build-tooling.md)).
- A missing `local.properties` or `sdk.dir` causes an SDK location error; regenerate it from Android Studio and do not commit it.
- No signing config exists; `assembleRelease` is unsigned and cannot be installed. Use debug for device checks until [the foundation task](../../../.agents/tasks/foundation-tooling.md) adds signing.
- Compose is frozen: only migration-blocking fixes; no new product features here.

## Tests

- `.\gradlew.bat :app:testDebugUnitTest` runs `ExampleUnitTest` (a trivial assertion).
- `.\gradlew.bat :app:connectedDebugAndroidTest` requires a device or emulator and asserts the package name `com.hdp.lira360`.
- `.\gradlew.bat :app:lintDebug` runs Android lint with no custom baseline.
- `TODO(verify): replace the template tests when the first real code lands.`

## Related

- [Architecture index](../index.md)
- [Build tooling](build-tooling.md)
- [ADR-001](../decisions/ADR-001.md)
- [ADR-003](../decisions/ADR-003.md)
- [Code style](../../code-style.md)
