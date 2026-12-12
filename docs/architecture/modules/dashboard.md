# Dashboard Feature (`src/features/dashboard`)

## Purpose

Owns the `Today` landing screen: one segmented ring per planning horizon (long-term
goal, short-term goal, today's tasks), the daily task/points/habits summary, the
weekly chart, and the workspace switcher. It follows the product loop from
[the overview](../overview.md) — spaces -> goals -> tasks/habits -> streak -> points — and
carries no fitness vocabulary. Dashboard metrics are mock-only; the only persisted
state is the chosen workspace id. A first-run user reaches it through
[onboarding](react-native-app.md), not directly.

## Location

- Screen: `src/features/dashboard/DashboardScreen.tsx`
- Components: `src/features/dashboard/components/`
- Mock feed: `src/features/dashboard/data/mock.ts`
- Pure math: `src/features/dashboard/derive.ts`
- Tokens: `src/app/theme/` via `useTheme()`

## Data flow

```mermaid
flowchart TD
    R["Root (profile loaded)"] --> D["DashboardScreen(name, profile, workspaces, onUpdateProfile, onResetProfile)"]
    D -->|"tab = 0 (Today)"| H["Header: Today eyebrow, workspace switcher, date, greeting, name, streak, theme toggle"]
    D -->|"tab = 0 (Today)"| S["WorkspaceSwitcher: active workspace + dropdown menu"]
    D -->|"tab = 0 (Today)"| A["HeroCard: focus tracks (long-term, short-term, tasks in mock)"]
    D -->|"tab = 0 (Today)"| M["MetricRow: tasks closed, points earned, habits kept"]
    D -->|"tab = 0 (Today)"| W["WeekCard: Tasks / Points / Habits"]
    D -->|"tab = 3 (Me)"| ME["MeScreen: profile, bio, streak, calendar, SettingsModal"]
    D --> T["TabBar (icon-only: Home / Spaces / Goals / Me)"]
    MOCK["data/mock.ts"] --> A
    MOCK --> M
    MOCK --> W
    MOCK --> ME
    MOCK --> S
    KV["lira.workspace.v1"] --> S
```

## Key entries

- `DashboardScreen({ name, profile, workspaces, onUpdateProfile, onResetProfile })`: switches between `Today` (`tab === 0`) and `MeScreen` (`tab === 3`), handles Android `BackHandler` to return from non-0 tabs to `Today`, persists the notch-cover scrim preference via `loadNotchEnabled()` / `saveNotchEnabled()`, and restores/persists the active workspace via `loadActiveWorkspaceId()` / `saveActiveWorkspaceId()` (default `personal`, `MOCK_WORKSPACES`). `TabBar` owns tabs `0..3` (`Today`, `Spaces`, `Goals`, `Me`).
- `Header({ name, greeting, dateLabel, streakDays, workspaces, activeWorkspaceId, onSelectWorkspace })`: one column — `Today` eyebrow with the round streak and theme controls opposite, then the workspace switcher, the date, the time-of-day greeting, and the name as the screen title. There is no avatar; the streak badge sits next to the theme toggle.
- `WorkspaceSwitcher({ workspaces, activeId, onSelect })`: plain-text trigger (`<name> ▾`, 48dp target with hit slop) that opens a dropdown `Modal` anchored under the trigger via `measureInWindow`; the menu lists every workspace with its accent dot and a check on the active one. One choice per tap; picking the active workspace just closes the menu. The list is data-driven, so a new workspace needs no component change.
- `HeroCard({ tracks })`: segmented focus rings drawn with plain views (`ActivityRings`); each legend row reads `<value> / <goal> <unit>`; the caption counts closed rings.
- `MetricRow`: tasks closed against the day plan (mini bars), points earned (view-drawn sparkline), habits kept (check-in strip plus the last check-in time).
- `TabBar({ active, onChange, bottom, left, right })`: floating icon-only pill bar (`Home`, `Spaces`, `Goals`, `Me`) rendered via `TabIcon` (`NavIcons.tsx`) and `AnimatedPressable`, preserving `accessibilityRole="tab"` and `accessibilityLabel` for each tab.
- `WeekCard`: animated mode pill, goal line, per-bar reveal, tooltip on today's bar; modes are `tasks`, `points`, `habits`.
- `derive.ts`: `clamp01`, `ringProgress`, `closedRingCount`, `average`, `goalHits`, `formatNumber`, `shortNumber`, `todayIndex`, `formatDateParts`, `formatMonthDay`, `greetingFor`, `weekAverage`, `weekGoalHits`, and `WEEK_MODE_ORDER`; pure functions with no React Native imports.

## Edge-to-edge and the notch

The screen draws behind the system bars, so every inset is consumed:

1. Scroll content is padded by `insets.top` plus `insets.left`/`insets.right`, and by
   `insets.bottom` plus the tab-bar height at the end.
2. When `notchEnabled` is true (default, toggleable in `Me` -> `Settings`), a `colors.bg` scrim of height `insets.top` sits above the scroll view, so content sliding under the status bar never collides with the clock or the cutout.
3. `TabBar` offsets itself by `insets.bottom`, `insets.left`, and `insets.right`, so it
   clears the gesture bar and any side cutout in landscape.
4. `SafeAreaProvider` lives in `Root`; screens call `useSafeAreaInsets` and never
   hardcode status-bar heights.

## Invariants

1. Mock-only metrics: rings, counters, and the week chart come from `data/mock.ts`
   and never touch the network. The screen itself only persists the notch-cover
   toggle (`lira.notchEnabled.v1`) and the selected workspace id
   (`lira.workspace.v1`).
2. Both palettes must work; no hardcoded colours outside `tokens.ts`.
3. Motion respects the OS reduce-motion setting for entrances, ring reveal, and bar reveal.
4. The week range and "today" column derive from the device date; the mock file holds no calendar strings.
5. Component props are plain data; swapping mocks does not change component code.
6. Domain vocabulary is spaces, goals, tasks, habits, points, and streaks. Fitness metrics
   (steps, heart rate, sleep, calories, move/exercise/stand rings) are out of scope.
7. Insets are honoured on every edge that can carry a notch, cutout, or gesture bar.
8. Workspaces are planning scopes, not accounts: the switcher changes which scope the
   dashboard is showing, and `Personal` is the default.

## Tests

- `src/features/dashboard/__tests__/derive.test.ts`: ring math, averages, goal hits, formatting, week index, greetings.
- `src/features/dashboard/__tests__/DashboardScreen.test.tsx`: edge-to-edge insets — notch padding, status-bar scrim, tab-bar offsets.
- `src/features/dashboard/__tests__/TabBar.test.tsx`: 4 icon-only tabs (`Home`, `Spaces`, `Goals`, `Me`), zero text labels, active state & `onChange` callback.
- `src/features/dashboard/__tests__/WorkspaceSwitcher.test.tsx`: active workspace label, menu open/close, and selection callback.
- `src/shared/storage/__tests__/preferences.test.ts`: workspace id round-trip next to the profile cache-aside tests.
- `__tests__/App.test.tsx`: welcome -> onboarding -> dashboard renders.

## Known gaps

- `Spaces` (tab `1`) and `Goals` (tab `2`) still render the `Today` body (`Me` tab `3` is implemented in [me](me.md)).
- Rings are segmented views, not arcs; continuous gradient rings need `react-native-svg`.
- Points are a mock counter; no rewards ledger, achievement cards, or goal model yet.
- Live data and pull-to-refresh are not implemented ([ADR-002](../decisions/ADR-002.md)).

## Related

- [Architecture index](../index.md)
- [Shell and onboarding](react-native-app.md)
- [Welcome module](welcome.md)
- [ADR-002](../decisions/ADR-002.md)
