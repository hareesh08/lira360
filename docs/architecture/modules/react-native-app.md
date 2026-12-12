# React Native App

Scope: the React Native sources under `src/` and how they run today. Native shell details live in [android-app](android-app.md); build versions in [build-tooling](build-tooling.md).

## What exists

| Area | Path | Role |
| --- | --- | --- |
| Shell | `src/app/App.tsx` | Welcome intro, then `Root` |
| Gate | `src/app/Root.tsx` | Profile check: onboarding, age prompt, or dashboard |
| Theme | `src/app/theme/` | Palette tokens and `ThemeProvider` |
| Onboarding | `src/features/onboarding/` | First-run flow (`NameStep`, `AgeStep`, `WelcomeStep`) |
| Dashboard | `src/features/dashboard/` | `Today` screen with mock data and bottom tab shell |
| Me | `src/features/me/` | Profile & bio editing, streak, calendar, Settings modal |
| Welcome | `src/features/welcome/` | Animated launch sequence (shell-owned) |
| Specs | `src/specs/NativeLocalStore.ts` | Turbo Native Module spec for Room + JSON KV storage |
| Shared | `src/shared/` | Copy, hooks, storage seam, UI primitives |

There is no navigation library and no network code. Screens are selected by state (`GateState` in `Root` and `tab` in `DashboardScreen`), and persistence runs through [local-storage](../integrations/local-storage.md).

## First-run gate

1. `App` plays the welcome intro while `useWelcomeBootstrap` hydrates.
2. When the intro reaches `ready`, `Root` mounts inside `ThemeProvider`.
3. `Root` calls `loadProfile()` from `src/shared/storage/preferences.ts` (JSON KV read-through -> Room SQLite fallback).
4. No profile: `OnboardingFlow`. Profile missing `age`: `'age'` step. Complete profile: `DashboardScreen`.
5. `OnboardingFlow` completes -> `saveProfile()` -> dashboard. `Root` also exposes `updateProfile` and `resetProfile` to `DashboardScreen` -> `MeScreen`.

`Root` accepts a `fallback` node for the loading frame; the default is a flat themed view.

## Onboarding

- Step registry: `STEPS = ['name', 'age', 'welcome']` in `OnboardingFlow.tsx`. Appending an id and a render branch adds a step; dots, progress copy, and transitions follow.
- Step 1 `NameStep`: normalizes input, requires two visible characters, caps at 24, animated focus underline, disabled CTA state.
- Step 2 `AgeStep`: digits only, capped at three characters, whole years `13..120`; the CTA stays disabled until the age parses. The age is stored once on this device and shown on `Me` -> `ProfileCard`.
- Step 3 `WelcomeStep`: personalized reveal, dot burst, "edit name" escape hatch back to the age step.
- A stored profile without an age (created before the age step) skips the name step: `Root` renders `OnboardingFlow` with `startAtAge` and `initialName`.
- Name and age rules are pure and tested: `nameRules.ts`, `ageRules.ts`.
- Motion respects the OS reduce-motion setting; no animation blocks the step change.

## Dashboard

The `Today` screen (focus-track rings, task/points/habit metrics, weekly chart, workspace switcher) has its own page: [dashboard](dashboard.md). This page covers only the shell, gate, onboarding, and theme plumbing.

## Theme

- `palettes` (`dark`, `light`) and `typography` live in `src/app/theme/tokens.ts`; both palettes are required for a change to pass review.
- `ThemeProvider` holds `mode` (`system | light | dark`), persists it as `lira.theme.v1`, and exposes `useTheme()` (palette, spacing, radius, type) plus `useThemeController()` (`mode`, `setMode`, `toggle`).
- `useColorScheme()` supplies the initial `system` mode; `AppearanceCard` in `Me` -> Settings offers all three modes.
- `ThemeToggle` is the single round header control: it flips explicit light/dark with an animated sun/moon and persists through the same seam.
- Components must not hardcode colours or spacing.

## Data

- All dashboard values are mock: `src/features/dashboard/data/mock.ts`.
- Derivations are pure functions in `derive.ts` (ring progress, averages, goal hits, number formatting, week index, date parts, greetings). Tested in `__tests__/derive.test.ts`.
- The week range and "today" highlight derive from the device date, not hardcoded strings.
- Replacing mocks means swapping the `DashboardData` source; components take plain props.

## Verification

```powershell
node node_modules/typescript/bin/tsc --noEmit
node node_modules/jest/bin/jest.js --silent
node node_modules/eslint/bin/eslint.js src __tests__
```

A Metro bundle proves the import graph compiles:

```powershell
node node_modules/@react-native-community/cli/build/bin.js bundle --platform android --dev true --entry-file index.js --bundle-output <dir>\bundle.js --assets-dest <dir>\assets
```

Device verification is still pending for this screen set. For layout and theme checks without a device, use the [web preview](web-preview.md):

```powershell
npm.cmd run web
# or double-click web\preview.bat (frees port 5173, starts Vite, opens the browser)
```

Open `http://localhost:5173/` and pick `Today`, `Onboarding`, or `Me`; `app.html?screen=today&notch=1` renders the app frame directly.

## Known seams

- `preferences.ts` delegates to `NativeLocalStore` (Room SQLite + `SharedPreferences`) on Android and falls back to an in-memory store in Jest/non-native environments.
- Rings are segmented views; continuous gradient arcs need `react-native-svg` and an ADR-level dependency decision.
- `src/specs/NativeLocalStore.ts` defines the storage Turbo Module spec; additional native modules will be added under `src/specs/`.
- UI strings live in `src/shared/copy/en.ts`; no i18n runtime yet.
