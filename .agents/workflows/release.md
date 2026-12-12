# Workflow: Release

## When to use

Producing a distributable build or bumping the app version.

## Steps

1. Freeze scope and confirm there is no release-blocking work.
2. Bump `versionCode` and `versionName` in the single version source. Today that is `app/build.gradle.kts`; update the path after ADR-001.
3. Update the changelog. Create `CHANGELOG.md` at the first release and follow [commit style](../../docs/commit-style.md).
4. Run a clean build, unit tests, lint, and a manual debug smoke test. Confirm release optimization; R8 semantics are `TODO(verify)`. If a database exists, verify `docs/schema.sql` matches the migrations.
5. Produce the artifact. No signing config exists, so release install is blocked. [The foundation task](../tasks/foundation-tooling.md) adds a debug-signed release; use debug for device checks until then.
6. Keep the mapping file and source maps for each release. Do not log tokens or personal data.
7. Tag the version and archive the artifact with a checksum.

## Docs to consult and update

- [Android app](../../docs/architecture/modules/android-app.md)
- [Build tooling](../../docs/architecture/modules/build-tooling.md)
- [Commit style](../../docs/commit-style.md)
- [Agent rules](../rules/rules.md), especially security and privacy

## Verification

```powershell
.\gradlew.bat clean :app:assembleRelease
.\gradlew.bat :app:testDebugUnitTest
.\gradlew.bat :app:lintDebug
```

Manual: install the debug build on a real device and complete one offline task flow. Release install is blocked until signing exists.

## Rollback

Keep the previous tag and artifact. Never reuse a `versionCode`. If a release is bad, restore the previous artifact and ship a new patch version.
