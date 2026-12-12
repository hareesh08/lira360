import type { TextStyle } from 'react-native';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ColorSchemeName = 'light' | 'dark';

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 26,
  xxl: 32,
  pill: 999,
} as const;

export const typography = {
  hero: { fontSize: 40, lineHeight: 44, fontWeight: '800', letterSpacing: -1.6 },
  display: { fontSize: 30, lineHeight: 36, fontWeight: '800', letterSpacing: -0.8 },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '700', letterSpacing: -0.3 },
  heading: { fontSize: 17, lineHeight: 22, fontWeight: '700' },
  body: { fontSize: 14, lineHeight: 20, fontWeight: '500' },
  label: { fontSize: 12, lineHeight: 16, fontWeight: '600' },
  micro: { fontSize: 10, lineHeight: 13, fontWeight: '700', letterSpacing: 1.4, textTransform: 'uppercase' },
  metric: { fontSize: 26, lineHeight: 30, fontWeight: '800', letterSpacing: -0.8 },
} satisfies Record<string, TextStyle>;

export type Palette = {
  bg: string;
  elevated: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  borderStrong: string;
  text: string;
  textMuted: string;
  textFaint: string;
  coral: string;
  coralSoft: string;
  lime: string;
  limeSoft: string;
  sky: string;
  skySoft: string;
  track: string;
  streakBg: string;
  streakText: string;
  onAccent: string;
  overlay: string;
  shadow: string;
};

const dark: Palette = {
  bg: '#08080A',
  elevated: '#131316',
  surface: '#161619',
  surfaceAlt: '#1F1F23',
  border: 'rgba(255,255,255,0.07)',
  borderStrong: 'rgba(255,255,255,0.14)',
  text: '#FFFFFF',
  textMuted: '#9A9AA2',
  textFaint: '#6B6B73',
  coral: '#FF6A3D',
  coralSoft: 'rgba(255,106,61,0.16)',
  lime: '#C6FF4A',
  limeSoft: 'rgba(198,255,74,0.14)',
  sky: '#45C8F5',
  skySoft: 'rgba(69,200,245,0.14)',
  track: '#2A2A2F',
  streakBg: '#3A1710',
  streakText: '#FF8A5C',
  onAccent: '#0A0A0B',
  overlay: 'rgba(6,6,8,0.72)',
  shadow: '#000000',
};

const light: Palette = {
  bg: '#F2F2F5',
  elevated: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceAlt: '#ECECF0',
  border: 'rgba(10,10,12,0.08)',
  borderStrong: 'rgba(10,10,12,0.16)',
  text: '#0B0B0D',
  textMuted: '#61616A',
  textFaint: '#8E8E96',
  coral: '#E8502A',
  coralSoft: 'rgba(232,80,42,0.12)',
  lime: '#6FA800',
  limeSoft: 'rgba(111,168,0,0.14)',
  sky: '#0B84C4',
  skySoft: 'rgba(11,132,196,0.12)',
  track: '#E1E1E7',
  streakBg: '#FFE6DC',
  streakText: '#C2401C',
  onAccent: '#FFFFFF',
  overlay: 'rgba(255,255,255,0.75)',
  shadow: '#1B1B33',
};

export type Theme = {
  scheme: ColorSchemeName;
  colors: Palette;
  spacing: typeof spacing;
  radius: typeof radius;
  type: typeof typography;
};

export function createTheme(scheme: ColorSchemeName): Theme {
  return {
    scheme,
    colors: scheme === 'light' ? light : dark,
    spacing,
    radius,
    type: typography,
  };
}
