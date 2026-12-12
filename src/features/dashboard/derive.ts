import type { FocusTrack, WeekDay } from './types';

export const WEEK_MODE_ORDER = ['tasks', 'points', 'habits'] as const;

export function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function ringProgress(track: Pick<FocusTrack, 'value' | 'goal'>): number {
  if (track.goal <= 0) {
    return 0;
  }
  return clamp01(track.value / track.goal);
}

export function closedRingCount(rings: readonly Pick<FocusTrack, 'value' | 'goal'>[]): number {
  return rings.filter(ring => ringProgress(ring) >= 1).length;
}

export function average(values: readonly number[]): number {
  if (values.length === 0) {
    return 0;
  }
  return values.reduce((total, value) => total + value, 0) / values.length;
}

export function goalHits(values: readonly number[], goal: number): number {
  return values.filter(value => value >= goal).length;
}

export function formatNumber(value: number): string {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function shortNumber(value: number): string {
  if (value < 1000) {
    return `${Math.round(value)}`;
  }
  const thousands = value / 1000;
  return `${thousands % 1 === 0 ? thousands.toFixed(0) : thousands.toFixed(1)}k`;
}

/** Monday-first index, 0..6. */
export function todayIndex(date: Date): number {
  return (date.getDay() + 6) % 7;
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

export function formatDateParts(date: Date): { weekday: string; month: string; day: number } {
  return {
    weekday: WEEKDAYS[date.getDay()],
    month: MONTHS[date.getMonth()],
    day: date.getDate(),
  };
}

export function formatMonthDay(date: Date): string {
  return `${MONTHS_SHORT[date.getMonth()]} ${date.getDate()}`;
}

export function greetingFor(
  hour: number,
): 'Good morning' | 'Good afternoon' | 'Good evening' | 'Good night' {
  if (hour >= 5 && hour < 12) {
    return 'Good morning';
  }
  if (hour >= 12 && hour < 17) {
    return 'Good afternoon';
  }
  if (hour >= 17 && hour < 22) {
    return 'Good evening';
  }
  return 'Good night';
}

export function weekAverage(days: readonly WeekDay[]): number {
  return average(days.map(day => day.value));
}

export function weekGoalHits(days: readonly WeekDay[], goal: number): number {
  return goalHits(
    days.map(day => day.value),
    goal,
  );
}
