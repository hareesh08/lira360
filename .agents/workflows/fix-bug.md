# Workflow: Fix Bug

## When to use

Existing behavior is wrong, crashes, or violates a documented invariant.

## Steps

1. Reproduce with the smallest path; record expected and actual behavior.
2. Find the owning page from [the architecture index](../../docs/architecture/index.md); if `graphify-out/graph.json` exists, query the graph before grep/rg.
3. Add a failing test when feasible. Prefer a JVM or Jest test; use an instrumented test for platform-specific behavior.
4. Apply the minimal fix. If the fix would cross a file size limit, split the file first. Do not refactor unrelated code or change public behavior beyond the defect.
5. Run the regression test and the full checkpoint.
6. Update docs only if behavior was undocumented or the page was wrong. Reference the defect in the commit body.

## Docs to consult and update

- [Agent rules](../rules/rules.md)
- [Architecture index](../../docs/architecture/index.md)
- The owning module page, usually [android-app](../../docs/architecture/modules/android-app.md)
- [Code style](../../docs/code-style.md)

## Verification

```powershell
.\gradlew.bat :app:testDebugUnitTest
.\gradlew.bat :app:assembleDebug
.\gradlew.bat :app:lintDebug
```

Manual: repeat the original reproduction steps on a device or emulator. For native or release-sensitive fixes, use a debug build on device; release verification requires signing ([foundation task](../tasks/foundation-tooling.md)).

## Rollback

Revert the fix commit. Keep or revert the regression test with the fix; never leave a red test behind.
