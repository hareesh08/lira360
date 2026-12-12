import { formatDateTime, formatShortDate } from '../formatProfileMeta';

describe('formatProfileMeta', () => {
  it('formats valid ISO dates into short date labels', () => {
    const result = formatShortDate('2026-12-12T10:15:00.000Z');
    expect(result).toMatch(/^[A-Z][a-z]{2} \d{1,2}, \d{4}$/);
  });

  it('returns null for missing or invalid dates', () => {
    expect(formatShortDate('')).toBeNull();
    expect(formatShortDate(null)).toBeNull();
    expect(formatShortDate('not-a-date')).toBeNull();
    expect(formatDateTime('')).toBeNull();
    expect(formatDateTime(undefined)).toBeNull();
    expect(formatDateTime('invalid')).toBeNull();
  });

  it('formats valid ISO dates into date + 24h time', () => {
    const result = formatDateTime('2026-12-12T10:05:00');
    expect(result).toBe('Dec 12, 10:05');
  });
});
