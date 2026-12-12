# Workflow: UI Change

## When to use

A visual, layout, motion, or UX copy change without domain behavior changes.

## Steps

1. Read [code style](../../docs/code-style.md), [the rules](../rules/rules.md), and the owning module page. Confirm where the theme and tokens come from.
2. Make the change with theme values and i18n strings. Do not hardcode colors, spacing, or user-facing copy.
3. Check light and dark theme, 200 percent font scale, RTL (the manifest enables RTL), and touch targets of at least 48dp.
4. Verify accessibility labels and roles on interactive elements, safe areas, edge-to-edge behavior, and the back button.
5. Capture before and after screenshots for the task or report.
6. Update the module page if component structure or public types changed. If the file would cross a size limit, split it first.

## Docs to consult and update

- [Code style](../../docs/code-style.md)
- [Agent rules](../rules/rules.md)
- [Android app](../../docs/architecture/modules/android-app.md)
- [Architecture index](../../docs/architecture/index.md) if a new component or module page is needed

## Verification

```powershell
.\gradlew.bat :app:assembleDebug
.\gradlew.bat :app:lintDebug
```

Manual verification on a device or emulator is required. While Compose exists, previews are a supplement, not proof. Compose is frozen to migration-blocking fixes.

## Rollback

Revert the commit. Restore deleted assets only after checking references.
