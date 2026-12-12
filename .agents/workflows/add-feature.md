# Workflow: Add Feature

## When to use

A new product capability, screen, domain behavior, or user-visible flow.

## Steps

1. Read [the rules](../rules/rules.md), [the architecture index](../../docs/architecture/index.md), and the owning module page. If the feature touches UI or data, read [ADR-001](../../docs/architecture/decisions/ADR-001.md), [ADR-002](../../docs/architecture/decisions/ADR-002.md), and [ADR-004](../../docs/architecture/decisions/ADR-004.md).
2. Write or update the scoped task in `.agents/tasks/` with goal, scope in and out, acceptance criteria, and a test plan. Split anything larger than about two days.
3. Check the file size limits before writing. If the change would cross 350 lines for React Native or 180 for Kotlin, split the file first; hard limits are 500 and 250.
4. Decide the boundary: UI (React Native after migration), domain and state, persistence, or Kotlin platform work. Follow `src/features/<name>` with `index.ts` as public API; keep platform calls behind service wrappers. Compose is frozen, so no new Compose product UI.
5. Implement the smallest vertical slice. Reuse theme tokens, i18n strings, and shared components. Do not add a runtime dependency without asking.
6. Add tests: unit tests for domain logic, component tests for UI behavior, and an end-to-end test for critical flows. Target 80 percent coverage on domain logic and hooks, and make every async screen handle loading, empty, error, and success.
7. Update docs in the same change: module page (data flow, types, invariants), index (new module or integration), ADR (new decision), code style (new convention), and `docs/schema.sql` if the data model changes.
8. Verify with the commands below. For UI work, check light and dark theme, 200 percent font scale, 48dp touch targets, accessibility labels, and the back button.
9. Commit using [commit style](../../docs/commit-style.md).

## Docs to consult and update

- [Agent rules](../rules/rules.md)
- [Architecture index](../../docs/architecture/index.md)
- [Android app](../../docs/architecture/modules/android-app.md)
- [Code style](../../docs/code-style.md)
- [ADR-001](../../docs/architecture/decisions/ADR-001.md), [ADR-002](../../docs/architecture/decisions/ADR-002.md), [ADR-004](../../docs/architecture/decisions/ADR-004.md)

## Verification

```powershell
.\gradlew.bat :app:assembleDebug
.\gradlew.bat :app:testDebugUnitTest
.\gradlew.bat :app:lintDebug
```

Run `.\gradlew.bat :app:connectedDebugAndroidTest` when a device or emulator is attached. Add the JavaScript typecheck, lint, and test commands once the React Native scaffold exists. CI gates are defined in [rules section 11](../rules/rules.md).

## Rollback

Revert the feature commit or commits. If a database migration was added, use its documented rollback and never delete user data silently.
