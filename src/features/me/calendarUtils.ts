export const BIO_MAX = 140;

const FULL_MONTHS = [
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

export type CalendarCell = {
  key: string;
  day: number | null;
  isoDate: string | null;
  isToday: boolean;
  isStreakDay: boolean;
};

/** Normalizes bio text without exceeding BIO_MAX characters. */
export function normalizeBio(raw: string): string {
  return raw.replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').replace(/^\s+/, '').slice(0, BIO_MAX);
}

/** Formats a month/year header, e.g. "December 2026". */
export function formatMonthTitle(year: number, monthIndex: number): string {
  const safeMonth = ((monthIndex % 12) + 12) % 12;
  return `${FULL_MONTHS[safeMonth]} ${year}`;
}

/** Shifts (year, monthIndex) by delta months (-1 for prev, +1 for next). */
export function shiftMonth(
  year: number,
  monthIndex: number,
  delta: number,
): { year: number; monthIndex: number } {
  const shifted = new Date(year, monthIndex + delta, 1);
  return {
    year: shifted.getFullYear(),
    monthIndex: shifted.getMonth(),
  };
}

function toDayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function startOfLocalDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Builds a Monday-first calendar grid for (year, monthIndex),
 * highlighting `today` and the active `streakDays` window ending on `today`.
 */
export function buildCalendarCells(
  year: number,
  monthIndex: number,
  today: Date = new Date(),
  streakDays = 0,
): CalendarCell[] {
  const firstOfMonth = new Date(year, monthIndex, 1);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  // Convert Sunday=0..Saturday=6 into Monday=0..Sunday=6.
  const leadingEmpty = (firstOfMonth.getDay() + 6) % 7;

  const todayStart = startOfLocalDay(today);
  const todayKey = toDayKey(today);
  const safeStreak = Math.max(0, Math.floor(streakDays));
  const streakStart = todayStart - Math.max(0, safeStreak - 1) * MS_PER_DAY;

  const cells: CalendarCell[] = [];

  for (let i = 0; i < leadingEmpty; i += 1) {
    cells.push({
      key: `empty-start-${year}-${monthIndex}-${i}`,
      day: null,
      isoDate: null,
      isToday: false,
      isStreakDay: false,
    });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const cellDate = new Date(year, monthIndex, day);
    const cellTime = cellDate.getTime();
    const isoDate = toDayKey(cellDate);
    const isToday = isoDate === todayKey;
    const isStreakDay =
      safeStreak > 0 && cellTime >= streakStart && cellTime <= todayStart;

    cells.push({
      key: isoDate,
      day,
      isoDate,
      isToday,
      isStreakDay,
    });
  }

  const remainder = cells.length % 7;
  if (remainder !== 0) {
    const trailing = 7 - remainder;
    for (let i = 0; i < trailing; i += 1) {
      cells.push({
        key: `empty-end-${year}-${monthIndex}-${i}`,
        day: null,
        isoDate: null,
        isToday: false,
        isStreakDay: false,
      });
    }
  }

  return cells;
}
