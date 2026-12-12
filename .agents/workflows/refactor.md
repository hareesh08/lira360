# Workflow: Refactor

## When to use

A behavior-preserving change to structure, naming, or dependencies.

## Steps

1. Establish a green baseline: build and tests pass before editing.
2. State the invariants that must not change: public API, application identity, file formats, and UI behavior.
3. If a file is near or over its limit (350 lines React Native, 180 Kotlin; hard 500 and 250), split it as part of the refactor. Use one public entry point, never `part1` and `part2`.
4. Refactor in small commits. Do not mix feature or bug changes into the same patch.
5. Update imports, paths, and docs together. Keep [the architecture index](../../docs/architecture/index.md) accurate.
6. Run the checkpoint and compare the affected screen or flow before and after.

## Docs to consult and update

- [Agent rules](../rules/rules.md)
- [Architecture index](../../docs/architecture/index.md)
- [Code style](../../docs/code-style.md)
- Owning module page, usually [android-app](../../docs/architecture/modules/android-app.md)

## Verification

```powershell
.\gradlew.bat :app:assembleDebug
.\gradlew.bat :app:testDebugUnitTest
.\gradlew.bat :app:lintDebug
```

Add the JavaScript typecheck, lint, and test commands once the React Native scaffold exists.

## Rollback

Revert the refactor commit or commits. The baseline must remain green.
