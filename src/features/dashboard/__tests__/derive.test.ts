import { describe, expect, it } from '@jest/globals';
import {
  average,
  clamp01,
  closedRingCount,
  formatDateParts,
  formatMonthDay,
  formatNumber,
  goalHits,
  greetingFor,
  ringProgress,
  shortNumber,
  todayIndex,
  weekAverage,
  weekGoalHits,
} from '../derive';

describe('ring math', () => {
  it('clamps progress between 0 and 1', () => {
    expect(clamp01(-0.4)).toBe(0);
    expect(clamp01(0.42)).toBeCloseTo(0.42);
    expect(clamp01(1.4)).toBe(1);
  });

  it('computes ring progress and guards zero goals', () => {
    expect(ringProgress({ value: 3, goal: 4 })).toBeCloseTo(0.75);
    expect(ringProgress({ value: 4, goal: 3 })).toBe(1);
    expect(ringProgress({ value: 5, goal: 0 })).toBe(0);
  });

  it('counts closed rings', () => {
    expect(
      closedRingCount([
        { value: 4, goal: 4 },
        { value: 5, goal: 4 },
        { value: 1, goal: 4 },
      ]),
    ).toBe(2);
  });
});

describe('week math', () => {
  const days = [
    { label: 'M', value: 100 },
    { label: 'T', value: 200 },
    { label: 'W', value: 50 },
  ];

  it('averages values', () => {
    expect(average([2, 4, 6])).toBe(4);
    expect(average([])).toBe(0);
    expect(weekAverage(days)).toBeCloseTo(116.67, 1);
  });

  it('counts goal hits', () => {
    expect(goalHits([1, 5, 9], 5)).toBe(2);
    expect(weekGoalHits(days, 100)).toBe(2);
  });
});

describe('formatting', () => {
  it('adds thousands separators', () => {
    expect(formatNumber(8412)).toBe('8,412');
    expect(formatNumber(999)).toBe('999');
    expect(formatNumber(1234567)).toBe('1,234,567');
  });

  it('shortens large numbers', () => {
    expect(shortNumber(10000)).toBe('10k');
    expect(shortNumber(1500)).toBe('1.5k');
    expect(shortNumber(999)).toBe('999');
  });

  it('formats dates without locale support', () => {
    const date = new Date(2026, 10, 29);
    expect(formatDateParts(date)).toEqual({ weekday: 'Sunday', month: 'November', day: 29 });
    expect(formatMonthDay(date)).toBe('Nov 29');
  });

  it('maps weekdays Monday-first', () => {
    expect(todayIndex(new Date(2026, 10, 29))).toBe(6);
    expect(todayIndex(new Date(2026, 10, 30))).toBe(0);
  });

  it('picks a greeting from the hour', () => {
    expect(greetingFor(7)).toBe('Good morning');
    expect(greetingFor(12)).toBe('Good afternoon');
    expect(greetingFor(18)).toBe('Good evening');
    expect(greetingFor(23)).toBe('Good night');
    expect(greetingFor(3)).toBe('Good night');
  });
});
