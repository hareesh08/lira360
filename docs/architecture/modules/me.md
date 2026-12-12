# Module: Me

## Purpose

The **Me** tab (`src/features/me`) lets the user view and edit their on-device identity and bio, see the age collected during onboarding, inspect streak momentum from the Dashboard fire-icon data, and browse a custom monthly calendar. App-level preferences (Notch cover on/off, Appearance, On-device storage status, and Reset local profile) live inside the **Settings** modal opened from the Me header gear icon.

## Public API

Exported via `src/features/me/index.ts`:
- `MeScreen({ profile, dashboardData, notchEnabled, onToggleNotch, onUpdateProfile, onResetProfile })`: Main screen rendered when the `Me` tab (index `3`) is active in `DashboardScreen`.
- `buildCalendarCells`, `formatMonthTitle`, `shiftMonth`, `normalizeBio`, `BIO_MAX` (140): Calendar grid and bio helpers in `src/features/me/calendarUtils.ts`.
- `formatShortDate`, `formatDateTime`: Safe ISO date formatting helpers in `src/features/me/formatProfileMeta.ts`.

## Components

- `ProfileCard`: avatar initial, name, "started" date, editable name/bio, and the **Age** row (`testID="me-age"`, `<n> years old` or `Not set` for legacy profiles). Saving merges `{ name, bio }` into the stored profile; `age` is not editable here.
- `StreakCard`: `streakDays` plus today's tasks/habits/points from `DashboardData`.
- `CalendarCard`: Monday-first month grid with previous/next month and today/streak highlighting.
- `SettingsModal`: notch cover `On`/`Off` radio group, `AppearanceCard`, `StorageCard` (last launch, on-device status, two-step reset).

## Data Flow

1. `Root` (`src/app/Root.tsx`) holds the active `UserProfile` (`name`, `age`, `completedAt`, `bio`) in `GateState` and passes `profile`, `onUpdateProfile`, and `onResetProfile` to `DashboardScreen` -> `MeScreen`.
2. **Profile, bio & age:** `ProfileCard` validates `name` with `nameRules.ts` and `bio` with `normalizeBio()`, updates `GateState`, and persists via `saveProfile()` (Room DB + JSON KV `lira.profile.v1` / `lira.bio.v1`). Age comes from onboarding (`ageRules.ts`) and is displayed read-only.
3. **Streak & Custom Calendar:** `StreakCard` displays `streakDays`, `tasks`, `habits`, and `points` from `DashboardData` (`MOCK_DASHBOARD`). `CalendarCard` builds a Monday-first month grid highlighting `today` and the active `streakDays` window.
4. **Settings Modal (`SettingsModal`):** Opened via the `⚙` icon in `MeScreen`; contains:
   - **Notch cover On/Off:** `loadNotchEnabled()` / `saveNotchEnabled()` (`lira.notchEnabled.v1`), controlling the top status-bar/cutout scrim in `DashboardScreen`.
   - **Appearance (`AppearanceCard`):** Switches `mode` (`system | light | dark`) via `useThemeController()`.
   - **On-device storage & Reset (`StorageCard`):** Shows `lastLaunchAt` via `loadQuickLaunchContext()` and requires two-step inline confirmation before invoking `clearProfile()`. Reset clears the profile keys but leaves theme, notch, and workspace preferences intact.

## Invariants

- All touch targets in `MeScreen` and `SettingsModal` maintain `minHeight: 48` (or `48x48`) and explicit `accessibilityRole` / `accessibilityLabel`.
- Pressing Android hardware back while on `Me` returns to the `Today` tab (`tab = 0`).
- Name validation rules are shared with onboarding (`nameRules.ts`) rather than duplicated.
- Bio text is single-line, whitespace-collapsed, and capped at `BIO_MAX` (140) before saving.
- The age row is read-only and tolerates `null` (profiles saved before the age step).

## Tests

- `src/features/me/__tests__/MeScreen.test.tsx`: main screen composition, name/bio editing, and Settings modal contents (notch, appearance, storage, two-step reset).
- `src/features/me/__tests__/calendarUtils.test.ts`: bio normalization/cap, month titles, month shifts, Monday-first grid and streak window.
- `src/features/me/__tests__/formatProfileMeta.test.ts`: valid/invalid ISO dates, short date and date-time formatting.

## Related

- [Architecture index](../index.md)
- [Dashboard](dashboard.md)
- [React Native app](react-native-app.md)
- [Local storage](../integrations/local-storage.md)
