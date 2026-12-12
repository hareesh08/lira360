# Architecture Overview

## What the product is

Lira360 is an Android-first, offline-first "Jira for life": people organize life areas and spaces, set short- and long-term goals, break them into tasks and habits, keep streaks, earn rewards, and share achievement cards. The repository currently contains only the Android Studio Compose starter; the React Native UI and product features are not implemented yet.

## Topology (current code)

```mermaid
flowchart TD
    U[User] --> A[MainActivity]
    A --> E[enableEdgeToEdge]
    A --> C[setContent]
    C --> T[Lira360Theme]
    T --> S[Scaffold]
    S --> G[Greeting]
    R[res resources] --> A
    A --> F[Android framework]

    subgraph Build
        W[Gradle wrapper 9.6.0] --> P[AGP 9.4.1 and Compose plugin 2.2.10]
        P --> M[:app module]
        V[libs.versions.toml] --> P
    end
```

One application process, one Gradle module, no persistence, and no network layer. The target UI/platform split is recorded in [ADR-001](decisions/ADR-001.md) and [ADR-004](decisions/ADR-004.md) but is not implemented.

## Architectural principles (current)

1. One deployable module: `:app` is the only source module declared in `settings.gradle.kts`.
2. One UI entry point: the launcher `MainActivity` sets Compose content in `onCreate`; there is no Application subclass.
3. Module dependency and plugin versions live in `gradle/libs.versions.toml`; the wrapper and foojay resolver are pinned in their own files. Build scripts use aliases.
4. Builds are wrapper-pinned: Gradle 9.6.0 and its SHA-256 are fixed in `gradle/wrapper/gradle-wrapper.properties`.
5. Compose is transitional: the approved target is React Native UI (New Architecture, Hermes) plus a Kotlin platform layer ([ADR-001](decisions/ADR-001.md), [ADR-004](decisions/ADR-004.md)). The target tree is `src/{app,features,shared,specs}` plus `android/{app,core,modules}`. Compose is frozen: only migration-blocking fixes; do not add new Compose product UI.
6. The MVP is offline-first: no backend or network code exists; see [ADR-002](decisions/ADR-002.md).
7. The SDK contract is fixed: compile 37, target 37, min 24, Java 11 source/target (`app/build.gradle.kts`). This satisfies the rules' targetSdk 36 or higher baseline.
8. Docs are a cache of the code: when a page disagrees with source, fix the page in the same change ([rules](../../.agents/rules/rules.md)).
9. The native boundary is spec-first: Turbo Native Modules with typed TypeScript specs and Codegen; legacy bridge modules are forbidden ([ADR-004](decisions/ADR-004.md)).

## Project and target table

| Name | Output | Purpose | Source path |
| --- | --- | --- | --- |
| `:app` | Debug or release APK | Android application | `app/` |
| `:app:assembleDebug` | APK | Debug build | `app/build.gradle.kts` |
| `:app:testDebugUnitTest` | JVM test report | Local unit tests | `app/src/test/` |
| `:app:connectedDebugAndroidTest` | Instrumented report | Device or emulator tests | `app/src/androidTest/` |
| `:app:lintDebug` | Lint report | Android lint | `app/build.gradle.kts` |
| Gradle wrapper | Build tool | Pinned Gradle distribution | `gradle/wrapper/` |

## Startup order

1. Android launches `com.hdp.lira360.MainActivity` from the manifest intent filter.
2. `MainActivity.onCreate` calls `enableEdgeToEdge()` and `setContent`.
3. `Lira360Theme` wraps `Scaffold`, which hosts `Greeting`.
4. No Application subclass, dependency-injection container, database, or network initialization exists.

## Build and test commands

Windows PowerShell from the repository root:

```powershell
.\gradlew.bat :app:assembleDebug
.\gradlew.bat :app:testDebugUnitTest
.\gradlew.bat :app:connectedDebugAndroidTest
.\gradlew.bat :app:lintDebug
```

On macOS or Linux, use `./gradlew` with the same tasks.

Prerequisites: JDK 21 (detected in this environment), Android SDK platform 37, and `sdk.dir` in `local.properties`. The wrapper downloads Gradle 9.6.0 on first use.

`TODO(verify): record the first successful build date and any warnings.` Two build attempts were interrupted before completion; no successful build is recorded yet. See [build tooling](modules/build-tooling.md) for version policy.
