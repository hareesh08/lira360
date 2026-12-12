import React, { createContext, useContext, type ReactNode } from 'react';

/**
 * Dev preview stand-in for `react-native-safe-area-context`.
 *
 * The browser frame has no real cutout, so the preview injects insets through
 * `initialMetrics` (chosen in the toolbar) and this shim serves them to the app.
 */

export type EdgeInsets = {
  top: number;
  bottom: number;
  left: number;
  right: number;
};

const ZERO: EdgeInsets = { top: 0, bottom: 0, left: 0, right: 0 };
const InsetsContext = createContext<EdgeInsets>(ZERO);

type ProviderProps = {
  children: ReactNode;
  initialMetrics?: { insets: EdgeInsets } | null;
};

export function SafeAreaProvider({ children, initialMetrics }: ProviderProps) {
  return (
    <InsetsContext.Provider value={initialMetrics?.insets ?? ZERO}>
      {children}
    </InsetsContext.Provider>
  );
}

export function useSafeAreaInsets(): EdgeInsets {
  return useContext(InsetsContext);
}

export function SafeAreaView({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export function useSafeAreaFrame() {
  return { x: 0, y: 0, width: window.innerWidth, height: window.innerHeight };
}
