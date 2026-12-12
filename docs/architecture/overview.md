# Architecture Overview

## What the product is

Lira360 is an Android-first, offline-first "Jira for life": people organize life areas and spaces, set short- and long-term goals, break them into tasks and habits, keep streaks, earn rewards, and share achievement cards. The project has migrated to React Native `0.89.0` (New Architecture + Hermes + `react-native-reanimated`) under `src/` and `android/`, starting with the Welcome ("Life Born") → Dashboard shell.

## Topology (current code)

```mermaid
flowchart TD
    U[User] --> MA[MainActivity : ReactActivity]
    MA --> APP[src/app/App.tsx]
    APP --> B[useWelcomeBootstrap]
    B --> W[WelcomeScreen + LifeOrb]
    B --> R[Root: first-run gate]
    R --> O[OnboardingFlow: name & age]
    R --> D[DashboardScreen: Today / Me tabs]
    O --> D
    R <--> LS["LocalStore Turbo Module<br/>(Room SQLite + JSON KV)"]

    subgraph Android
        MApp[MainApplication : ReactApplication] --> P[:app module]
    end
```

One application process, `android/` Gradle root (`:app`), offline-first persistence via the `LocalStore` Turbo Module (Room SQLite + `SharedPreferences` JSON key-value cache), and offline-only release manifest (debug-only `INTERNET` for Metro). See [ADR-001](decisions/ADR-001.md), [ADR-002](decisions/ADR-002.md), and [ADR-004](decisions/ADR-004.md).

## Architectural principles (current)

1. One deployable module: `:app` is the primary application module declared in `android/settings.gradle`.
2. One UI entry point: the launcher `MainActivity` is a `ReactActivity` hosting `src/app/App.tsx`; `MainApplication` owns the React host (`getDefaultReactHost`) and registers `LocalStorePackage`.
3. Build configuration lives in `android/settings.gradle`, `android/build.gradle`, `android/gradle.properties`, and `android/app/build.gradle`, using `@react-native/gradle-plugin` and `autolinkLibrariesWithApp()`.
4. Builds are wrapper-pinned: Gradle `9.4.1` is configured in `android/gradle/wrapper/gradle-wrapper.properties`, targeting `arm64-v8a` by default (`reactNativeArchitectures=arm64-v8a`).
5. React Native (`0.89.0`, New Architecture, Hermes) owns all product UI under `src/{app,features,shared,specs}`; Kotlin owns the Android host and Turbo Native Modules ([ADR-001](decisions/ADR-001.md), [ADR-004](decisions/ADR-004.md)).
6. The MVP is offline-first: no backend or network code exists; see [ADR-002](decisions/ADR-002.md).
7. The SDK contract is fixed: compile 37, target 37, min 24 (`android/build.gradle`).
8. Docs are a cache of the code: when a page disagrees with source, fix the page in the same change ([rules](../../.agents/rules/rules.md)).
9. The native boundary is spec-first: Turbo Native Modules with typed TypeScript specs (`src/specs/`) and Codegen; legacy bridge modules are forbidden ([ADR-004](decisions/ADR-004.md)).

## Project and target table

| Name | Output | Purpose | Source path |
| --- | --- | --- | --- |
| `:app` | Debug or release APK | Android application | `android/app/` |
| `:app:assembleDebug` | APK | Debug build | `android/app/build.gradle` |
| `:app:testDebugUnitTest` | JVM test report | Local unit tests | `android/app/src/test/` |
| `:app:lintDebug` | Lint report | Android lint | `android/app/build.gradle` |
| Gradle wrapper | Build tool | Pinned Gradle `9.4.1` distribution | `android/gradle/wrapper/` |
| JS / TS checks | Typecheck, lint, Jest | React Native UI & logic verification | `package.json` |
| Web preview | Vite dev server | Browser check of real components via `react-native-web` | `web/`, `vite.config.ts` |

## Startup order

1. Android launches `com.hdp.lira360.MainActivity` (`ReactActivity`) from the manifest intent filter; `MainApplication` initializes SoLoader/React host and registers `LocalStorePackage`.
2. Hermes runs `index.js` -> `src/app/App.tsx`.
3. `WelcomeScreen` plays the first-launch "Life Born" or returning time-of-day intro while `useWelcomeBootstrap` reads `lira360_quick_kv` (`loadQuickLaunchContext`) and hydrates local state.
4. Once `phase === 'ready'`, `Root` (`src/app/Root.tsx`) checks `loadProfile()` (JSON KV read-through -> Room SQLite fallback) and routes to `OnboardingFlow` (no profile), the age-only step (profile without `age`), or `DashboardScreen`.

## Build and test commands

Windows PowerShell:

```powershell
# JS / TS verification (from repository root)
npx.cmd tsc --noEmit
npm.cmd run lint
npm.cmd test -- --watchAll=false

# Browser UI preview (dev only, no Gradle)
npm.cmd run web

# Android native build & checks (from android/)
Push-Location android
.\gradlew.bat :app:assembleDebug
.\gradlew.bat :app:testDebugUnitTest
.\gradlew.bat :app:lintDebug
Pop-Location
```

On macOS or Linux, use `./gradlew` with the same tasks.

Prerequisites: JDK 21, Android SDK platform 37, and `sdk.dir` in `android/local.properties`.

`assembleDebug` and `assembleRelease` both produce installable APKs; release signs with the debug keystore and is not a store build. Kapt/Room build requirements are recorded in [build tooling](modules/build-tooling.md).
