import {
  BIO_MAX,
  buildCalendarCells,
  formatMonthTitle,
  normalizeBio,
  shiftMonth,
} from '../calendarUtils';

describe('calendarUtils', () => {
  it('normalizes bio whitespace and caps length at BIO_MAX', () => {
    expect(normalizeBio('  Hello\nworld  ')).toBe('Hello world ');
    const long = 'a'.repeat(BIO_MAX + 25);
    expect(normalizeBio(long)).toHaveLength(BIO_MAX);
  });

  it('formats month titles and shifts months across year boundaries', () => {
    expect(formatMonthTitle(2026, 11)).toBe('December 2026');
    expect(shiftMonth(2026, 0, -1)).toEqual({ year: 2025, monthIndex: 11 });
    expect(shiftMonth(2026, 11, 1)).toEqual({ year: 2027, monthIndex: 0 });
  });

  it('builds a Monday-first grid and marks today + streakDays window', () => {
    const today = new Date(2026, 11, 12); // Dec 12, 2026 (Saturday)
    const cells = buildCalendarCells(2026, 11, today, 5);

    expect(cells.length % 7).toBe(0);

    const todayCell = cells.find(c => c.isoDate === '2026-12-12');
    expect(todayCell?.isToday).toBe(true);
    expect(todayCell?.isStreakDay).toBe(true);

    // 5-day streak ending Dec 12 covers Dec 8..12
    expect(cells.find(c => c.isoDate === '2026-12-08')?.isStreakDay).toBe(true);
    expect(cells.find(c => c.isoDate === '2026-12-07')?.isStreakDay).toBe(false);
    expect(cells.find(c => c.isoDate === '2026-12-13')?.isStreakDay).toBe(false);
  });
});
