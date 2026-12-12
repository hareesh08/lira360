# Architecture Index

Start with [overview](overview.md). This tree is the only component map. If a page disagrees with code, fix the page.

| Kind | Page | One-line role |
| --- | --- | --- |
| Module | [welcome](modules/welcome.md) | Launch "Life Born" UI-thread animation and parallel space hydration |
| Module | [react-native-app](modules/react-native-app.md) | App shell, first-run gate, onboarding flow, theme system |
| Module | [dashboard](modules/dashboard.md) | `Today` screen: focus-track rings, task/points/habits metrics, weekly chart, workspace switcher (mock data) |
| Module | [me](modules/me.md) | `Me` tab: profile & bio editing, streak & custom calendar, and Settings modal (notch, appearance, storage/reset) |
| Module | [android-app](modules/android-app.md) | Android application shell (`android/app`), `ReactActivity`, `MainApplication` |
| Module | [build-tooling](modules/build-tooling.md) | Gradle wrapper under `android/`, RN plugin resolution, build properties |
| Module | [web-preview](modules/web-preview.md) | Dev-only Vite + react-native-web harness for previewing screens in a browser |
| Integration | [local-storage](integrations/local-storage.md) | `LocalStore` Turbo Module: Room SQLite database + JSON Key-Value quick reference |
| ADR | [ADR-001](decisions/ADR-001.md) | UI in React Native, Android platform work in Kotlin |
| ADR | [ADR-002](decisions/ADR-002.md) | Offline-first MVP with on-device data |
| ADR | [ADR-003](decisions/ADR-003.md) | Android-first; iOS deferred |
| ADR | [ADR-004](decisions/ADR-004.md) | React Native baseline: New Architecture, Hermes, Turbo Native Modules |
