# Code Style

## Authority

- MUST/SHOULD rules: [agent rules](../.agents/rules/rules.md). This page covers naming, layout, current Compose, and XML/Gradle only.
- Current Compose is frozen to migration-blocking fixes. Target stack is React Native + TypeScript ([ADR-001](architecture/decisions/ADR-001.md), [ADR-004](architecture/decisions/ADR-004.md)).
- No new `.js` or Java source. Formatters and CI are pending; see [the foundation task](../.agents/tasks/foundation-tooling.md).

## Layout

Current:

- UI: `src/{app,features,shared,specs}` (React Native 0.89, TypeScript); theme: `src/app/theme/`.
- Android host: `android/app/src/main/java/com/hdp/lira360/`; storage sources: `android/modules/storage/src/main/java/com/hdp/lira360/storage/`.
- Manifest: `android/app/src/main/AndroidManifest.xml`; resources: `android/app/src/main/res/`.
- Tests: co-located `__tests__` (`*.test.ts` / `*.test.tsx`) for Jest; no JVM or instrumented test sources yet.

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
- Current build scripts are Groovy (`android/*.gradle`) from the React Native template. Kotlin DSL plus a version catalog is the target convention (rules section 1); migrate in a dedicated build change.
- No module `repositories {}`.
- Keep `gradle.properties` flags intentional; verify any configuration-cache change.

## Checks

```powershell
node node_modules/typescript/bin/tsc --noEmit
node node_modules/eslint/bin/eslint.js src __tests__ --quiet
node node_modules/jest/bin/jest.js --silent
Push-Location android; .\gradlew.bat :app:lintDebug; Pop-Location
Push-Location android; .\gradlew.bat :app:testDebugUnitTest; Pop-Location
```

Limits and DoD live in [the rules](../.agents/rules/rules.md). Do not reformat unrelated files.

## Related

- [Agent rules](../.agents/rules/rules.md)
- [Architecture index](architecture/index.md)
- [Android app](architecture/modules/android-app.md)
- [Commit style](commit-style.md)
