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
6. Module versions are catalogued; wrapper, foojay, and SDK levels are exceptions. [Build tooling](architecture/modules/build-tooling.md)
7. `local.properties` is machine-specific; never commit it. [Rules](../.agents/rules/rules.md)
8. No git, CI, formatters, or signing yet. [Foundation task](../.agents/tasks/foundation-tooling.md)
9. JUnit covers current Kotlin; Jest/RNTL and E2E arrive with the scaffold. [Rules](../.agents/rules/rules.md)
10. Target tree `src/{app,features,shared,specs}` + `android/{app,core,modules}`; ADRs in `docs/architecture/decisions/`; SQL snapshot in `docs/schema.sql`. [Rules](../.agents/rules/rules.md)

## Search order

1. [Architecture index](architecture/index.md) -> owning page.
2. Graph first: if `graphify-out/graph.json` exists, query it before grep/rg; else targeted grep.
3. Broader code only after that.
