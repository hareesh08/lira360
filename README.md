# Lira360

**Lira360** is an Android-first, 100% offline-first **"Jira for life"** — helping you organize life areas (**Spaces**), set short- and long-term **Goals**, track daily **Tasks** and **Habits**, build **Streaks**, and earn **Points** while keeping all personal data strictly on-device.

---

## Tech Stack

* **UI & App Logic:** React Native `0.89.0` (New Architecture + Hermes + `react-native-reanimated`), TypeScript, `react-native-safe-area-context`
* **Android Host & Native Modules:** Kotlin `2.3.21`, Turbo Native Modules + Codegen (`src/specs/`), Room SQLite + `SharedPreferences` JSON key-value cache
* **Build & SDK:** Gradle `9.4.1`, `minSdkVersion 24`, `compileSdkVersion 37`, `targetSdkVersion 37`, `arm64-v8a` default ABI
* **Web Preview (Dev):** Vite + `react-native-web`

---

## Current Features

* **Welcome ("Life Born" & Time-of-Day Themes):** Animated orb boot sequence on first launch and time-aware themes on returning launches.
* **Offline Onboarding & Profile:** Name and optional age persisted locally via `LocalStore` (JSON quick KV read-through with Room SQLite fallback).
* **Today Dashboard:**
  * Workspace switcher (`Personal` default)
  * Segmented focus rings (`HeroCard`)
  * Daily tasks, points, and habits (`MetricRow`)
  * Weekly progress chart (`WeekCard`)
  * Floating icon-only bottom navigation bar (`Home`, `Spaces`, `Goals`, `Me`)
  * Edge-to-edge layout with toggleable notch scrim and Light / Dark / System themes
* **Me Tab:** Profile summary with editable bio, streak card, custom monthly calendar, and a **Settings** modal (Appearance, Notch cover toggle, On-device storage info, Reset local profile).
* **In Progress / Planned:** Dedicated `Spaces` and `Goals` tab views, plus [Background Deadline Alerts & Over-App Popups](docs/plan/background-deadline-alerts.md).

---

## Architecture (1000-Foot View)

```mermaid
flowchart TD
    U["User"] --> MA["MainActivity.kt (ReactActivity)"]
    MA --> APP["src/app/App.tsx"]
    APP --> W["WelcomeScreen + LifeOrb"]
    APP --> R["Root (First-Run Gate)"]
    R --> O["OnboardingFlow (Name & Age)"]
    R --> D["DashboardScreen (Home / Spaces / Goals / Me)"]
    O --> D
    R <-->|"JSI / Codegen Spec"| LS["LocalStoreModule.kt\n(Room SQLite + JSON KV)"]
```

---

## Repository Structure

```text
Lira360/
├── src/
│   ├── app/            # App entry, Root gate, ThemeProvider & design tokens
│   ├── features/
│   │   ├── welcome/    # "Life Born" intro & time-of-day themes
│   │   ├── onboarding/ # Name & age setup + validation rules
│   │   ├── dashboard/  # Today view, rings, metrics, week chart, icon-only TabBar
│   │   └── me/         # Profile, bio, streak, custom calendar, SettingsModal
│   ├── shared/         # Copy, local storage preferences, shared UI primitives
│   └── specs/          # TurboModule TypeScript specs (NativeLocalStore.ts)
├── android/
│   ├── app/            # MainActivity, MainApplication, adaptive/round icons, Gradle
│   └── modules/storage/# Kotlin Room DB + JSON KV TurboModule (Dispatchers.IO)
├── web/                # Vite + react-native-web browser preview
└── docs/               # Architecture docs, ADRs, schema.sql, and feature plans
```

---

## Commands (Windows PowerShell)

### 1. Install Dependencies
```powershell
npm.cmd install
```

### 2. Typecheck, Lint & Unit Tests
```powershell
npx.cmd tsc --noEmit
npm.cmd run lint
npm.cmd test -- --watchAll=false
```

### 3. Browser UI Preview (No Gradle Required)
```powershell
npm.cmd run web
```

### 4. Android Build & Native Checks
```powershell
Push-Location android
.\gradlew.bat :app:assembleDebug
.\gradlew.bat :app:testDebugUnitTest
.\gradlew.bat :app:lintDebug
Pop-Location
```

*(On macOS/Linux, use `npm` / `npx` and `./gradlew`.)*

---

## Documentation

* [Documentation Map](docs/README.md)
* [Architecture Overview](docs/architecture/overview.md)
* [Architecture Index (Modules, Integrations & ADRs)](docs/architecture/index.md)
* [Database Schema Snapshot](docs/schema.sql)
* [Future Plan: Background Deadline Alerts](docs/plan/background-deadline-alerts.md)
