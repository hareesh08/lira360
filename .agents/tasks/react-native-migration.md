# Task: React Native Migration (ADR-001, ADR-004)

Status: Not started
Owner: unassigned
Related: [ADR-001](../../docs/architecture/decisions/ADR-001.md), [ADR-004](../../docs/architecture/decisions/ADR-004.md), [migrate workflow](../workflows/migrate.md)

## Goal

Replace the Compose starter with a bare React Native project using the New Architecture and Hermes, while preserving `com.hdp.lira360`, launcher behavior, and the offline-first constraints.

## Scope in

- Initialize git and commit the current template and docs as the baseline.
- Move the Android Gradle project under `android/` and adopt `android/{app,core,modules}`.
- Replace the Compose entry with a `ReactActivity` shell and a `MainApplication`.
- Add the React Native scaffold with strict TypeScript, `src/{app,features,shared,specs}`, and the committed JavaScript lockfile.
- Add one smoke-test Turbo Native Module spec and Kotlin implementation to prove the Codegen boundary.
- Verify the Android build, the JavaScript bundle, typecheck, lint, and tests.
- Update documentation paths in the same commit.

## Scope out

- Product features and the design system.
- Additional native modules beyond the smoke test.
- iOS.
- Signing and store release.

## Acceptance criteria

- [ ] `.\gradlew.bat -p android :app:assembleDebug` passes.
- [ ] The debug app launches through Metro and shows a placeholder screen.
- [ ] `namespace` and `applicationId` remain `com.hdp.lira360`.
- [ ] The New Architecture and Hermes are enabled; no legacy bridge modules exist.
- [ ] TypeScript is `strict: true`; no new `.js` or Java source exists.
- [ ] The smoke-test Turbo Module builds through Codegen and is callable from a service wrapper, never directly from UI.
- [ ] File size limits pass: 500 lines for React Native, 250 for Kotlin.
- [ ] `docs/architecture/index.md` and the module pages describe the new tree in the same commit.
- [ ] `AGENTS.md` to `docs/AGENT.md` to `docs/architecture/index.md` still resolves.

## Before starting

- The repository has no git history. Create it and commit the baseline before moving files.
- CI, formatters, and signing are owned by [the foundation task](foundation-tooling.md); they can run in parallel, but release-device verification waits for signing.
- A React Native 0.89.0 template was generated outside the repository at `C:\Users\dhare\AppData\Local\Temp\opencode\rn89`. `TODO(verify): regenerate it with the CLI if it is stale; the rules allow one of the latest three stable minors.`
- Read [ADR-001](../../docs/architecture/decisions/ADR-001.md), [ADR-004](../../docs/architecture/decisions/ADR-004.md), [build tooling](../../docs/architecture/modules/build-tooling.md), and [the migrate workflow](../workflows/migrate.md).

## Steps

1. Initialize git and commit the baseline.
2. Follow the migrate workflow.
3. Move the Gradle project, wrapper, catalog, and app module under `android/`; keep `android/app` as wiring only.
4. Replace `MainActivity` and add `MainApplication`; update the manifest and theme.
5. Add the React Native dependencies, scripts, Metro, Babel, TypeScript, and lockfile.
6. Add `src/specs/Native...ts` and the smoke-test Kotlin module; verify Codegen.
7. Verify the Android build, JavaScript bundle, typecheck, lint, tests, and file size limits.
8. Update the architecture index, module pages, rules edit tree, and ADR implementation status.

## Verification

```powershell
.\gradlew.bat -p android :app:assembleDebug
.\gradlew.bat -p android :app:testDebugUnitTest
```

Add the JavaScript typecheck, lint, and test commands from the generated `package.json` after the scaffold exists. `TODO(verify): record the exact script names and results.` CI gates are defined in [rules section 11](../rules/rules.md).

## Rollback

Revert the migration commits to the baseline tag. The baseline restores the Compose template. Do not delete any user data during migration.

## Open decisions

- React Native version. The reference template is 0.89.0; confirm it is within the latest three stable minors before starting.
- Reconcile AGP 9 built-in Kotlin and the new DSL with the React Native template flags (`android.builtInKotlin=false`, `android.newDsl=false`).
- Remove Compose UI; remove Compose-only dependencies unless a documented reason remains.
- Package manager: npm is available in this environment; confirm before generating the lockfile.
- Codegen output path and generated-source ignore rules.
