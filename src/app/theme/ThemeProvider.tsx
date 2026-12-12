import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useColorScheme } from 'react-native';
import { loadThemeMode, saveThemeMode } from '../../shared/storage/preferences';
import { createTheme, type ColorSchemeName, type Theme, type ThemeMode } from './tokens';

type ThemeValue = {
  theme: Theme;
  scheme: ColorSchemeName;
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  toggle: () => void;
};

const ThemeContext = createContext<ThemeValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('system');

  useEffect(() => {
    let alive = true;
    loadThemeMode().then(saved => {
      if (alive && saved) {
        setModeState(saved);
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  const scheme: ColorSchemeName =
    mode === 'system' ? (system === 'light' ? 'light' : 'dark') : mode;

  const theme = useMemo(() => createTheme(scheme), [scheme]);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    void saveThemeMode(next);
  }, []);

  const toggle = useCallback(() => {
    setMode(scheme === 'light' ? 'dark' : 'light');
  }, [scheme, setMode]);

  const value = useMemo<ThemeValue>(
    () => ({ theme, scheme, mode, setMode, toggle }),
    [theme, scheme, mode, setMode, toggle],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return context.theme;
}

export function useThemeController(): ThemeValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useThemeController must be used inside ThemeProvider');
  }
  return context;
}
