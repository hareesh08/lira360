# Agent Hub

Pointers plus quick facts; detail lives in the linked pages.

## Read first

- [Agent rules](../.agents/rules/rules.md) (MUST/SHOULD contract)
- [Repository entry](../AGENTS.md)
- [Documentation map](README.md)
- [Architecture index](architecture/index.md)
- [Code style](code-style.md)
- [Commit style](commit-style.md)
- [Workflows](../.agents/workflows/)

## Facts easy to get wrong

1. Rules are authoritative. Limits: 500 lines React Native, 250 Kotlin; split at 350/180. [Rules](../.agents/rules/rules.md)
2. Compose is frozen to migration-blocking fixes; React Native is the target. [ADR-001](architecture/decisions/ADR-001.md)
3. Target: New Architecture, Hermes, Turbo Native Modules; no legacy bridge. [ADR-004](architecture/decisions/ADR-004.md)
4. MVP is offline-first; no backend or network. [ADR-002](architecture/decisions/ADR-002.md)
5. Identity `com.hdp.lira360`; SDK 37/37/24; targetSdk rule satisfied. [Android app](architecture/modules/android-app.md)
6. No Gradle version catalog exists yet; dependency and plugin versions are explicit in `android/build.gradle` / `android/app/build.gradle`, SDK levels live in `android/build.gradle`, and the wrapper is pinned in `gradle-wrapper.properties`. [Build tooling](architecture/modules/build-tooling.md)
7. `local.properties` is machine-specific; never commit it. [Rules](../.agents/rules/rules.md)
8. No git or CI yet; Prettier is installed but not enforced; both build types sign with the debug keystore, so there is no production signing. [Build tooling](architecture/modules/build-tooling.md)
9. Jest + `react-test-renderer` cover the TypeScript tree; there are no JUnit or instrumented tests yet. [Rules](../.agents/rules/rules.md)
10. Known defects and their fixes live in [issues-tracker.md](issues-tracker.md); check it before re-diagnosing a build failure. Kapt/Room needs both the `kotlin-metadata-jvm` pin and `kapt.workers.isolation=none`.
11. Target tree `src/{app,features,shared,specs}` + `android/{app,core,modules}`; ADRs in `docs/architecture/decisions/`; SQL snapshot in `docs/schema.sql`. [Rules](../.agents/rules/rules.md)

## Search order

1. [Architecture index](architecture/index.md) -> owning page.
2. Graph first: if `graphify-out/graph.json` exists, query it before grep/rg; else targeted grep.
3. Broader code only after that.
