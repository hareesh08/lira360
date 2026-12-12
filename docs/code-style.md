# Code Style

## Authority

- MUST/SHOULD rules: [agent rules](../.agents/rules/rules.md). This page covers naming, layout, current Compose, and XML/Gradle only.
- Current Compose is frozen to migration-blocking fixes. Target stack is React Native + TypeScript ([ADR-001](architecture/decisions/ADR-001.md), [ADR-004](architecture/decisions/ADR-004.md)).
- No new `.js` or Java source. Formatters and CI are pending; see [the foundation task](../.agents/tasks/foundation-tooling.md).

## Layout

Current:

- UI: `app/src/main/java/com/hdp/lira360/`; theme: `ui/theme`.
- Manifest: `app/src/main/AndroidManifest.xml`; resources: `app/src/main/res/`.
- Tests: `app/src/test` (JVM), `app/src/androidTest` (device).

Target (rules section 3):

- `src/{app,features,shared,specs}`.
- `android/{app,core,modules}`.
- ADRs in `docs/architecture/decisions/`.

## Naming

| Item | Convention |
| --- | --- |
| Kotlin class/object/interface | `PascalCase` |
| Composable / preview | `PascalCase` / `XxxPreview` |
| Function, property | `camelCase` |
| Constant | `UPPER_SNAKE_CASE` |
| Package | lowercase, no underscores |
| Resource file/id | `snake_case` |
| Test class / method | `<Type>Test` / backtick sentence |
| Gradle alias | `kebab-case` |
| TS component | `PascalCase.tsx` |
| TS hook / store | `useThing.ts` / `thingStore.ts` |
| Other TS file | `kebab-case.ts` |
| Turbo spec | `Native<Capability>.ts` |
| Kotlin native files | `<Capability>{Module,Repository,DataSource,Mapper,Error}.kt` |
| Error code | `E_SCREAMING_SNAKE_CASE` |

## Compose (frozen)

- Official Kotlin style, four spaces, trailing commas.
- Stateless composables; hoist state; apply `Modifier` once.
- No business logic or framework calls beyond UI.
- Strings from `stringResource`; colors from the theme; previews for reusable components.
- Only migration-blocking changes; no new product UI.

## XML and Gradle

- User strings in `res/values/strings.xml`; theme names `Theme.<App>`; styles `PascalCase`.
- Launcher assets in `mipmap-*`; do not rename without updating the manifest.
- Kotlin DSL only; use catalog aliases; no module `repositories {}`.
- Keep `gradle.properties` flags intentional; verify any configuration-cache change.

## Checks

```powershell
.\gradlew.bat :app:lintDebug
.\gradlew.bat :app:testDebugUnitTest
```

Limits and DoD live in [the rules](../.agents/rules/rules.md). Do not reformat unrelated files.

## Related

- [Agent rules](../.agents/rules/rules.md)
- [Architecture index](architecture/index.md)
- [Android app](architecture/modules/android-app.md)
- [Commit style](commit-style.md)
