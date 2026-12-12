# Web Preview (`web/`, `vite.config.ts`)

## Purpose

Dev-only browser harness that renders the real React Native components through
`react-native-web`. It exists so layout, copy, theming, and safe-area behaviour can be
checked without Gradle, Metro, or a device. Nothing here ships in the Android build.

## Location

- Vite config: `vite.config.ts` (project root, `root: web/`)
- Preview frame: `web/index.html` (phone shell, screen switcher, notch toggle)
- App iframe: `web/app.html` (root element + in-page error surface)
- Entry: `web/main.tsx` (picks a screen from the query string)
- Aliases: `web/reactNative.ts` (react-native-web + native module stub), `web/safeArea.tsx`
- Frame script: `web/frame.ts`
- One-click launcher: `web/preview.bat`
- Script: `npm.cmd run web` (`vite`)

## Data flow

```mermaid
flowchart TD
    L["preview.bat"] -->|"kill port -> npm.cmd run web -- --port 5173 --strictPort"| V["Vite dev server"]
    V --> I["web/index.html: 412x892 phone frame"]
    I -->|"iframe ?screen=...&notch=..."| A["web/app.html"]
    A --> M["web/main.tsx"]
    M -->|"react-native -> web/reactNative.ts"| C["src/app, src/features"]
    M -->|"react-native-safe-area-context -> web/safeArea.tsx"| S["Injected insets"]
    C --> D["DashboardScreen / MeScreen / OnboardingFlow"]
    C --> T["ThemeProvider (light/dark/system)"]
```

## Key entries

- `web/main.tsx`: reads `screen` (`today` default, `onboarding`, `me`) and `notch`
  (`1` adds `{ top: 44, bottom: 24 }`); renders a fixed preview profile (`Maya`, 28)
  and `MOCK_DASHBOARD`.
- `web/index.html`: phone frame with `Today` / `Onboarding` / `Me` buttons and a
  `notch + insets` checkbox; it swaps the iframe query string in `web/frame.ts`.
- `web/app.html`: surfaces boot/render failures in a `<pre>` instead of a black screen
  and warns when `#root` is still empty after 4 seconds.
- `web/preview.bat`: frees the port (kills the listening PID), starts
  `npm.cmd run web -- --port <port> --strictPort`, polls the TCP port, then opens
  `http://localhost:<port>/`. Default port 5173; pass another port as the first argument.
- `vite.config.ts`: aliases `react-native` and `react-native-safe-area-context`, enables
  the automatic JSX loader, defines `__DEV__`, and dedupes React packages.

## Invariants

1. The harness never touches `android/`, `package.json` dependencies at runtime, or the
   Android manifest; it is a separate Vite entry.
2. Components are imported from `src/` unchanged; preview-only shims stay in `web/`.
3. `web/main.tsx` must not persist anything: no `LocalStore` calls, no profile writes.
4. Both palettes are previewable; the frame follows the OS colour scheme and the app's
   own theme toggle.
5. Preview data is mock/hardcoded; replacing it never changes component code.

## Known gaps

- No automated test or CI step covers the preview; it is a manual tool.
- `react-native-web` cannot reproduce every Android behaviour (native shadows, status
  bar, hardware back).
- `reactNative.ts` stubs the Turbo Native Module, so storage-backed flows fall back to
  the in-memory store.

## Related

- [Architecture index](../index.md)
- [React Native app](react-native-app.md)
- [Dashboard](dashboard.md)
- [Me](me.md)
