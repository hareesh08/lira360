export type TimeOfDaySlot =
  | 'early_morning'
  | 'morning'
  | 'afternoon'
  | 'evening'
  | 'night'
  | 'midnight';

export interface WelcomeTheme {
  slot: TimeOfDaySlot;
  label: string;
  greetingPrefix: string;
  subtitle: string;
  bg: string;
  orbCore: string;
  orbHalo: string;
  textPrimary: string;
  textSecondary: string;
  badgeBg: string;
  badgeText: string;
  isLightSurface: boolean;
}

const TIME_THEMES: Record<TimeOfDaySlot, WelcomeTheme> = {
  early_morning: {
    slot: 'early_morning',
    label: 'Early Morning',
    greetingPrefix: 'Rise gently',
    subtitle: 'First light before the noise begins.',
    bg: '#131629',
    orbCore: '#F4A261',
    orbHalo: 'rgba(244, 162, 97, 0.24)',
    textPrimary: '#F7F3EB',
    textSecondary: '#B8BDD6',
    badgeBg: 'rgba(244, 162, 97, 0.16)',
    badgeText: '#F8BC87',
    isLightSurface: false,
  },
  morning: {
    slot: 'morning',
    label: 'Morning',
    greetingPrefix: 'Good morning',
    subtitle: 'Clear slate, steady focus.',
    bg: '#F4F6FA',
    orbCore: '#0EA5E9',
    orbHalo: 'rgba(14, 165, 233, 0.20)',
    textPrimary: '#0F172A',
    textSecondary: '#475569',
    badgeBg: 'rgba(14, 165, 233, 0.12)',
    badgeText: '#0369A1',
    isLightSurface: true,
  },
  afternoon: {
    slot: 'afternoon',
    label: 'Afternoon',
    greetingPrefix: 'Good afternoon',
    subtitle: 'Keep your momentum balanced.',
    bg: '#EFF5F0',
    orbCore: '#16A34A',
    orbHalo: 'rgba(22, 163, 74, 0.20)',
    textPrimary: '#0D1F14',
    textSecondary: '#3E5C49',
    badgeBg: 'rgba(22, 163, 74, 0.12)',
    badgeText: '#15803D',
    isLightSurface: true,
  },
  evening: {
    slot: 'evening',
    label: 'Evening',
    greetingPrefix: 'Good evening',
    subtitle: 'Wind down and close the day cleanly.',
    bg: '#1D1418',
    orbCore: '#FF6A3D',
    orbHalo: 'rgba(255, 106, 61, 0.24)',
    textPrimary: '#FFF5F0',
    textSecondary: '#C8B0A8',
    badgeBg: 'rgba(255, 106, 61, 0.16)',
    badgeText: '#FF9470',
    isLightSurface: false,
  },
  night: {
    slot: 'night',
    label: 'Night',
    greetingPrefix: 'Good night',
    subtitle: 'Quiet space for reflection and tomorrow.',
    bg: '#090D16',
    orbCore: '#38BDF8',
    orbHalo: 'rgba(56, 189, 248, 0.20)',
    textPrimary: '#F1F5F9',
    textSecondary: '#94A3B8',
    badgeBg: 'rgba(56, 189, 248, 0.14)',
    badgeText: '#7DD3FC',
    isLightSurface: false,
  },
  midnight: {
    slot: 'midnight',
    label: 'Midnight',
    greetingPrefix: 'Still awake',
    subtitle: 'Low-glare calm for late hours.',
    bg: '#050508',
    orbCore: '#A78BFA',
    orbHalo: 'rgba(167, 139, 250, 0.20)',
    textPrimary: '#E5E7EB',
    textSecondary: '#7C8296',
    badgeBg: 'rgba(167, 139, 250, 0.14)',
    badgeText: '#C4B5FD',
    isLightSurface: false,
  },
};

/**
 * Maps local hour (0..23) to one of 6 daily welcome windows.
 */
export function resolveTimeOfDaySlot(date: Date = new Date()): TimeOfDaySlot {
  const hour = date.getHours();
  if (hour >= 4 && hour <= 6) {
    return 'early_morning';
  }
  if (hour >= 7 && hour <= 11) {
    return 'morning';
  }
  if (hour >= 12 && hour <= 16) {
    return 'afternoon';
  }
  if (hour >= 17 && hour <= 20) {
    return 'evening';
  }
  if (hour >= 21 && hour <= 23) {
    return 'night';
  }
  return 'midnight';
}

export function getTimeWelcomeTheme(slot: TimeOfDaySlot): WelcomeTheme {
  return TIME_THEMES[slot];
}

export function formatWelcomeGreeting(theme: WelcomeTheme, userName?: string | null): string {
  const trimmed = userName?.trim();
  return trimmed ? `${theme.greetingPrefix}, ${trimmed}` : theme.greetingPrefix;
}
