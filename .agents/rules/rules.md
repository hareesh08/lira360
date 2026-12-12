# Rules: React Native UI + Kotlin Android layer

**MUST** blocks a merge. **SHOULD** needs a reason in the PR.

## 0. Contract

### Read first
- Source over docs; fix docs in the same change.
- No invented APIs, commands, or versions; use `TODO(verify)`.
- SQL task: read `docs/schema.sql` first.
- Pre-migration: current tree is `app/` (Compose, frozen). Target tree is below. Target rules apply after ADR-001 and ADR-004.

### Loop
1. Pick `.agents/workflows/<task>.md`.
2. Read `docs/architecture/index.md`.
3. Open the owning page. If `graphify-out/graph.json` exists, query the graph before grep/rg; then grep only for exact strings or lines.
4. Split files before limits; make the smallest change.
5. Run the checkpoint; update docs in the same change.

### Edit tree
May edit: `app/src/**`, `app/build.gradle.kts`, root Gradle files, `gradle/libs.versions.toml`, `gradle.properties`, wrapper properties, `docs/**`, `.agents/**`, `.gitignore`.
After migration: `src/**`, `android/{app,core,modules}/**`, `package.json`, JS lockfile, Metro/TS configs.

Never edit: `build/**`, `.gradle/**`, `.idea/**`, `local.properties`, `graphify-out/**`, wrapper jar/scripts, `*.iml`, `node_modules/**`, `.cxx/**`, generated `PackageList`/codegen, keys, `.env`, tokens.

### Invariants
1. `namespace`/`applicationId` = `com.hdp.lira360`.
2. `MainActivity` is the only exported launcher.
3. Module dependency/plugin versions live in the catalog; wrapper in wrapper properties; foojay in `settings.gradle.kts`.
4. Wrapper version/SHA pinned; no ad hoc upgrades.
5. SDK 37/37/24; Java 11.
6. Central repos; `FAIL_ON_PROJECT_REPOS`.
7. `local.properties` is machine-specific.
8. Tests in `app/src/test` and `app/src/androidTest`; size limits apply.
9. Offline MVP; no network/account code without an ADR.
10. Native boundary is Turbo Modules + typed specs; no legacy bridge.
11. Docs index/ADRs current; SQL uses `docs/schema.sql`.
12. Compose is frozen: migration-blocking fixes only; no new Compose product UI.

### Search order
1. `docs/architecture/index.md` -> owning page.
2. Graph before grep/rg (**MUST**): when `graphify-out/graph.json` exists, run `graphify query "<question>"` first; use `graphify path` and `graphify explain` for relationships. No graph: invoke the `graphify` skill on `.` once.
3. `rg`/grep only for exact strings, config keys, and line edits; still read the file you edit.
4. Rebuild with the `graphify` skill `--update` after structural changes, not per query.

### Checkpoint
- [ ] Within file limits.
- [ ] `.\gradlew.bat :app:assembleDebug` passes, or the exact failure is documented.
- [ ] `:app:testDebugUnitTest`; instrumented tests when a device is attached.
- [ ] `:app:lintDebug`.
- [ ] `docs/schema.sql` updated if the schema changed.
- [ ] Docs/index updated; links resolve.
- [ ] No generated files, secrets, or `local.properties` edits.
- [ ] Report commands and `TODO(verify)` items.

CI gates in section 11 are not configured; run locally. See [the tooling task](../tasks/foundation-tooling.md).

## 1. Stack baseline (target)
- React Native stable (latest 3 minors), New Architecture, Hermes.
- TypeScript `strict`; no new `.js`; Kotlin native only; no new Java.
- `targetSdk` 36+; `minSdk` 24.
- Versions pinned; JS lockfile and catalog committed.

Current: React Native 0.89.0 (New Architecture, Hermes), targetSdk 37, `android/` Gradle root.

## 2. File limits (MUST)

| Code | Split at | Hard |
| --- | --- | --- |
| React Native `.ts`/`.tsx` | 350 | **500** |
| Kotlin `.kt` | 180 | **250** |

Tests count. Generated files are exempt. Split by responsibility, never `part1`/`part2`. Functions at most 50 lines, 4 parameters, 3 nesting levels.

## 3. Structure (target)

```
src/{app,features,shared,specs}
android/{app,core,modules}
docs/architecture/decisions/
```

- No cross-feature internals; use `index.ts` or move to `shared`.
- No cycles.
- `bridge -> domain <- data`; domain imports no React Native code.
- Current tree is `app/`; do not create empty target folders.

## 4. React Native rules
- Function components and hooks only; one exported component per file.
- Screens compose; logic in hooks; I/O in services; UI never calls native directly.
- Local state first; global state only when shared. Server data in a query/cache library only when a server exists.
- Every async screen handles loading, empty, error, and success.
- TypeScript: no `any`, `@ts-ignore`, or non-null `!` without a comment; validate boundaries; use discriminated unions.
- Virtualized lists with stable keys; animations off the JS thread; clean up subscriptions; memoize only for measured problems.
- Theme tokens and i18n; 48dp targets; labels and roles; safe areas, edge-to-edge, font scaling, dark mode, back button.

## 5. Kotlin and bridge (MUST)
- Turbo Native Modules + typed TS spec + Codegen; no legacy bridge.
- Spec first. Module validates, delegates, maps. Promise resolves or rejects once. Stable `E_*` codes; no stack traces. File URIs, not base64.

```ts
// src/specs/NativeDeviceInfo.ts
export interface Spec extends TurboModule { getBatteryLevel(): Promise<number>; }
export default TurboModuleRegistry.getEnforcing<Spec>('DeviceInfo');
```

- Coroutines and `Flow`; no `GlobalScope`, `runBlocking`, or raw `Thread`; module scope with `SupervisorJob` cancelled in `invalidate()`; inject dispatchers; rethrow `CancellationException`.
- `val`, immutable collections, `data class`, `sealed interface`; no `!!`, empty `catch`, or mutable global singletons; constructor injection; default `internal`.
- No `Activity` refs; permissions on demand including permanent denial; WorkManager for deferrable work; typed foreground service with notification; unregister callbacks; explicit `android:exported` with input validation; immutable `PendingIntent`; API-level checks.

## 6. Memory and threads
- Dispatchers: UI `Main.immediate`; disk/DB/network `IO`; CPU `Default`; limited parallelism for single resources.
- Turbo calls return fast; sync only for trivial reads; `suspend` functions are main-safe.
- Immutable data, one owner; `StateFlow.update` or atomics; `Mutex` (non-reentrant) for multi-step updates; no suspend under locks; `computeIfAbsent`; idempotent start/stop.
- Bound queues, caches, parallelism, retries; no `Channel.UNLIMITED`; choose backpressure; stream or page large data; `ensureActive()`; batch/throttle events; WorkManager unique work; backoff and timeouts.
- No static `Activity`/`View`/React context; `use {}`; downsample images; bounded caches trimmed in `onTrimMemory`; no hot-loop allocations; React Native cleanup; no `largeHeap`; 16KB pages.
- Budgets: cold start under 2s; frame under 16ms; zero leaks; low ANR rate.
- Verify: StrictMode/LeakCanary; profilers; Macrobenchmark/Baseline Profiles; stress rotation, background, process death.

## 7. Security (MUST)
- No secrets; the APK is decompilable.
- Tokens use Android Keystore; no plain AsyncStorage.
- HTTPS only; cleartext disabled.
- R8 enabled and release tested.
- No tokens, personal data, or full payloads in logs.
- Minimum permissions; review merged manifest.
- Audit dependencies: maintenance, license, New Architecture support.

## 8. Privacy
- Minimum collection; accurate Data safety form.
- Disclose sensitive collection.
- Restricted permissions need written approval.
- Account and data deletion if accounts exist.

## 9. Errors
- Typed Kotlin errors; normalized TypeScript errors.
- Error boundaries at app and feature level.
- Crash/ANR reporting only with an ADR and consent; upload mappings and source maps when enabled.

## 10. Testing
- Jest + React Native Testing Library; JUnit + coroutine utilities; fakes over heavy mocks.
- Critical flows: Maestro or Detox.
- 80% coverage on domain logic and hooks; every bug fix adds a test.

## 11. Git, CI, review
- Short-lived branches; Conventional Commits; no direct `main` pushes.
- PR under 400 changed lines; one approval.
- CI gates: tsc, ESLint, Prettier, Jest, ktlint, detekt, Android Lint, unit tests, release build, file size, schema drift.
- Current gap: no git, CI, or tooling; see [the tooling task](../tasks/foundation-tooling.md).

## 12. AI rules
1. Read this file and nearby code.
2. Split before limits.
3. Follow patterns; no dependency without asking.
4. Do not weaken lint, types, or tests to pass CI.
5. No placeholder code presented as done.
6. Run typecheck, lint, and tests; report gaps.
7. Update docs and `docs/schema.sql` in the same change.
8. Query the graph before grep/rg when `graphify-out/graph.json` exists.
9. **Learn-alongside explanations:** Explain the **facts, coding reasons (why)**, and **how the logic handles it** side-by-side while coding; use **Mermaid flow diagrams / 1000-foot diagrams** to illustrate architecture and control flow.
10. **Mandatory module docs (MUST):** Every new feature or module (`src/features/<name>`, `android/<module>`) MUST have a matching `docs/architecture/modules/<name>.md` page and an updated row in `docs/architecture/index.md` in the same change.
11. **Pre-reply audit gate (MUST):** Before sending a final response, audit every item in Section 13 (Definition of done) and explicitly report any unchecked item or gap.

## 13. Definition of done
- [ ] Within limits; typed; errors handled.
- [ ] Tests added and passing.
- [ ] Permissions, security, privacy reviewed.
- [ ] Accessibility checked.
- [ ] `docs/schema.sql` updated if the schema changed.
- [ ] Module docs (`docs/architecture/modules/<name>.md`) created/updated and `docs/architecture/index.md` links resolve.
- [ ] Build and tests run; gaps reported.
- [ ] Device verification: debug now; release only after signing exists.

## 14. Schema snapshot
- SQL requires `docs/schema.sql` with the full current DDL; not history, seed, or user data.
- Update it with every schema or migration change; migrations are the source of truth.
- No database: placeholder only; no invented tables.
- CI MUST check drift once a database exists.

## 15. Fixed decisions
1. **Scope freeze:** Compose is frozen to migration-blocking fixes; React Native UI is the target.
2. **Tooling:** [the foundation task](../tasks/foundation-tooling.md) adds git, CI, formatters, tests, size/schema checks, and signing.
3. **Release verification:** debug build on device now; release install and verification blocked until signing exists.
4. **Versions:** catalog for module dependencies/plugins; wrapper properties, foojay in settings, and SDK levels are documented exceptions.
5. **Schema, CI, crash:** schema drift is a CI MUST once a database exists; crash reporting needs an ADR and consent.
6. **Docs:** this file is the canonical contract; other docs link to it and must not duplicate whole sections.

## Related
- [Agent hub](../../docs/AGENT.md)
- [Architecture index](../../docs/architecture/index.md)
- [Code style](../../docs/code-style.md)
- [Commit style](../../docs/commit-style.md)
- [Graphify skill](../../.opencode/skills/graphify/SKILL.md)
