# Architecture Index

Start with [overview](overview.md). This tree is the only component map. If a page disagrees with code, fix the page.

| Kind | Page | One-line role |
| --- | --- | --- |
| Module | [android-app](modules/android-app.md) | Android application shell, manifest, resources, current Compose UI |
| Module | [build-tooling](modules/build-tooling.md) | Gradle wrapper, plugin resolution, version catalog, build properties |
| Integration | None | No cross-boundary seam exists in the current code; the planned RN-to-Kotlin boundary is in ADR-001 and ADR-004 |
| ADR | [ADR-001](decisions/ADR-001.md) | UI in React Native, Android platform work in Kotlin |
| ADR | [ADR-002](decisions/ADR-002.md) | Offline-first MVP with on-device data |
| ADR | [ADR-003](decisions/ADR-003.md) | Android-first; iOS deferred |
| ADR | [ADR-004](decisions/ADR-004.md) | React Native baseline: New Architecture, Hermes, Turbo Native Modules |
