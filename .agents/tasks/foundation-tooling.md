# Task: Foundation Tooling

Status: Not started
Related: [rules section 11](../rules/rules.md), [commit style](../../docs/commit-style.md), [release workflow](../workflows/release.md)

## Goal

Make the repository enforceable: version control, CI, formatting, tests, size checks, schema drift, and installable release builds.

## Scope in

- Initialize git and commit a baseline.
- Add CI gates: tsc, ESLint, Prettier, Jest, ktlint, detekt, Android Lint, unit tests, release build, file-size check, schema drift.
- Add configs and scripts for those gates.
- Add a debug-signed release config for local verification; production signing stays TODO.
- Update rules, code style, commit style, and release docs when done.

## Scope out

- React Native migration and product features.
- Store publishing and the final production keystore.

## Acceptance criteria

- [ ] Git repository exists with a baseline commit.
- [ ] CI runs every gate in rules section 11.
- [ ] File-size checks fail above 500 lines (React Native) and 250 (Kotlin).
- [ ] Schema drift check runs; placeholder is accepted until a database exists.
- [ ] `assembleRelease` produces an installable, debug-signed APK, or a documented blocker remains.
- [ ] Docs are updated and links resolve.

## Steps

1. `git init`, commit the baseline, create the CI skeleton.
2. Add ESLint, Prettier, Jest, and the 500-line check.
3. Add ktlint, detekt, and the 250-line Kotlin check.
4. Add schema drift against `docs/schema.sql`; allow the placeholder.
5. Add debug signing to the release build type; document production signing as TODO.
6. Run all gates and update [rules](../rules/rules.md), [commit style](../../docs/commit-style.md), and [release](../workflows/release.md).

## Verification

```powershell
.\gradlew.bat :app:assembleDebug
.\gradlew.bat :app:testDebugUnitTest
.\gradlew.bat :app:lintDebug
```

Add JS gates after the React Native scaffold exists. `TODO(verify): exact script names.`

## Rollback

Revert the tooling commits. Remove CI config and scripts together; keep the baseline commit for recovery.
