# Build Tooling

## Purpose

Owns Gradle policy: wrapper, plugin resolution, version catalog, JVM arguments, configuration cache. Not application behavior or UI. The `:app` build consumes this policy ([android-app](android-app.md)).

## Location

- `settings.gradle.kts`: plugin management, dependency resolution, foojay resolver, modules.
- `build.gradle.kts`: root plugin aliases.
- `gradle/libs.versions.toml`: catalog.
- `gradle.properties`: JVM args, configuration cache, Kotlin style.
- `gradle/wrapper/gradle-wrapper.properties`: Gradle 9.6.0 and SHA-256.
- `local.properties`: machine-specific SDK path, gitignored.
- `app/build.gradle.kts`: module configuration.

## Data flow

Wrapper -> Gradle 9.6.0 -> settings plugin resolution -> root plugin aliases -> `:app` plugins -> catalog versions.

## Key entries

- AGP `9.4.1`; Compose compiler plugin `2.2.10`; Compose BOM `2026.02.01`.
- Gradle `9.6.0`; JDK 21 build JVM; Java 11 source/target.
- Configuration cache on; `kotlin.code.style=official`.
- Kotlin uses AGP 9 built-in support; `org.jetbrains.kotlin.android` is not applied currently.
- Repositories: Google, Maven Central, Plugin Portal; `FAIL_ON_PROJECT_REPOS`.

## Invariants

1. Module dependency/plugin versions come from the catalog. Exceptions: wrapper version in wrapper properties, foojay in `settings.gradle.kts`, SDK levels in `app/build.gradle.kts`.
2. Wrapper version and SHA are pinned; never hand-edit the wrapper jar.
3. No module `repositories {}`.
4. `local.properties` is never committed.
5. Add modules in `settings.gradle.kts`.
6. Keep configuration cache enabled unless diagnosed otherwise.

## Failure modes

- Gradle/AGP mismatch: change wrapper and AGP together.
- Missing platform 37 or build-tools: install via SDK Manager.
- First build needs network for dependencies.
- Configuration-cache issue: retry with `--no-configuration-cache`.
- Missing `local.properties`: set `sdk.dir`.
- RN migration must reconcile built-in Kotlin and new DSL with the RN template flags (`android.builtInKotlin=false`, `android.newDsl=false`).

Target baseline: rules section 1, [ADR-004](../decisions/ADR-004.md). CI is not configured; see [the tooling task](../../../.agents/tasks/foundation-tooling.md).

## Tests

```powershell
.\gradlew.bat :app:assembleDebug
.\gradlew.bat :app:lintDebug
.\gradlew.bat help
```

`TODO(verify): exact build-tools version resolved by AGP 9.4.1.`

## Related

- [Architecture index](../index.md)
- [Android app](android-app.md)
- [ADR-001](../decisions/ADR-001.md)
- [ADR-004](../decisions/ADR-004.md)
- [Agent rules](../../../.agents/rules/rules.md)
