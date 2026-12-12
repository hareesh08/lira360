# Welcome Feature (`src/features/welcome`)

## Purpose

Owns the app launch "Life Born" visual beat and parallel offline space hydration before handing off to the [dashboard](dashboard.md). Does not own persistent storage or navigation routing.

## Location

- Screen: `src/features/welcome/WelcomeScreen.tsx`
- Animated orb: `src/features/welcome/components/LifeOrb.tsx`
- Time-of-day themes: `src/features/welcome/timeTheme.ts`
- Bootstrap state machine: `src/features/welcome/hooks/useWelcomeBootstrap.ts`
- Welcome palette: `src/shared/theme/colors.ts` (launch-only colours, separate from the app palette in `src/app/theme/tokens.ts`)

## Data flow

```mermaid
flowchart LR
    U[Mount] --> B["useWelcomeBootstrap (JS Thread)"]
    B -->|"phase: spawning / breathing"| W["WelcomeScreen + LifeOrb (UI Thread Worklets)"]
    B -->|"Promise.all: min beat + hydrateLocalSpace"| G{"Both complete?"}
    G -- "Yes (AbortController guarded)" --> T["phase: transitioning (Orb morphs out)"]
    T -->|"phase: ready"| D["Root: onboarding or dashboard"]
```

## Key entries

- `BootstrapPhase`: `'spawning' | 'breathing' | 'transitioning' | 'ready'`
- `TimeOfDaySlot`: `'early_morning' | 'morning' | 'afternoon' | 'evening' | 'night' | 'midnight'` (mapped by `resolveTimeOfDaySlot`)
- `WelcomeTheme`: time-of-day background, orb core/halo, text, badge, and status bar contrast for returning launches
- `DashboardSummary`: space name plus reserved counts (`goalsCount`, `habitsCount`, `tasksCount`, `rewardsCount`); the mock hydration currently returns `0` for the counts
- `LifeOrb`: Reanimated worklet animations (`useSharedValue`, `useAnimatedStyle`, `withSpring`, `withRepeat`, `withTiming`) with configurable `coreColor` and `haloColor`
- `useWelcomeBootstrap`: reads JSON KV quick-reference (`loadQuickLaunchContext`) immediately for `isFirstLaunch` & `userName`, checks `AccessibilityInfo.isReduceMotionEnabled()`, records `lira.lastLaunchAt.v1` on returning launches, runs `Promise.all` with `AbortController` cleanup, and guards transition with `hasTransitioned` ref

## Invariants

1. All Welcome animations mutate only transform (`scale`) and `opacity` on the UI thread via Reanimated worklets.
2. `useWelcomeBootstrap` cleans up all timers and async continuations on unmount via `AbortController`.
3. Reduced-motion users bypass spring/ripple loops and transition via short opacity fades.

## Failure modes

- If `hydrateLocalSpace` throws, `useWelcomeBootstrap` catches the rejection and transitions to `'ready'`; `Root` then loads the stored profile and shows onboarding on first run, so the user is never stuck on the splash screen.

## Tests

- `__tests__/App.test.tsx`: verifies `welcome-screen` mounts first, then first-run onboarding, then `dashboard-screen` after onboarding completes.
- `src/features/welcome/__tests__/timeTheme.test.ts`: verifies all 24 hours map to the 6 `TimeOfDaySlot` windows and personalized greeting formatting.

## Related

- [Architecture index](../index.md)
- [Dashboard module](dashboard.md)
- [ADR-001](../decisions/ADR-001.md)
- [ADR-004](../decisions/ADR-004.md)
