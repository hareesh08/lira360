# Workflow: Dependency Upgrade

## When to use

Upgrading Gradle, AGP, Kotlin, Compose, React Native, or a library.

## Steps

1. Read [build tooling](../../docs/architecture/modules/build-tooling.md). Record current versions from `gradle/libs.versions.toml` and the wrapper properties.
2. Check compatibility between Gradle, AGP, Kotlin, Compose, and React Native from official release notes. Do not guess versions.
3. Check maintenance status, license, and New Architecture support before adding or replacing a library ([rules section 7](../rules/rules.md)). Do not add a dependency without asking.
4. Upgrade one axis per commit. Regenerate the wrapper with the wrapper task when Gradle changes, and commit the JavaScript lockfile with dependency changes.
5. Run the full checkpoint and the CI-equivalent checks in [rules section 11](../rules/rules.md). Fix deprecations instead of suppressing them.
6. Update the module page, [code style](../../docs/code-style.md) if conventions change, and add an ADR for a major toolchain decision.

## Docs to consult and update

- [Build tooling](../../docs/architecture/modules/build-tooling.md)
- [Android app](../../docs/architecture/modules/android-app.md)
- [Architecture index](../../docs/architecture/index.md)
- [Agent rules](../rules/rules.md)

## Verification

```powershell
.\gradlew.bat :app:assembleDebug
.\gradlew.bat :app:testDebugUnitTest
.\gradlew.bat :app:lintDebug
```

After the React Native scaffold exists, also run typecheck, ESLint, Prettier, and Jest.

## Rollback

Revert the version pin commit. If the wrapper changed, revert the wrapper properties and jar together, or run the wrapper task for the previous version.
