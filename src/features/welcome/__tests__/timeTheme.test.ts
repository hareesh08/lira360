import {
  formatWelcomeGreeting,
  getTimeWelcomeTheme,
  resolveTimeOfDaySlot,
  type TimeOfDaySlot,
} from '../timeTheme';

function atHour(hour: number): Date {
  return new Date(2026, 11, 12, hour, 15, 0, 0);
}

describe('resolveTimeOfDaySlot', () => {
  it.each<[number, TimeOfDaySlot]>([
    [0, 'midnight'],
    [3, 'midnight'],
    [4, 'early_morning'],
    [6, 'early_morning'],
    [7, 'morning'],
    [11, 'morning'],
    [12, 'afternoon'],
    [16, 'afternoon'],
    [17, 'evening'],
    [20, 'evening'],
    [21, 'night'],
    [23, 'night'],
  ])('maps hour %i to %s', (hour, expected) => {
    expect(resolveTimeOfDaySlot(atHour(hour))).toBe(expected);
  });
});

describe('getTimeWelcomeTheme & formatWelcomeGreeting', () => {
  const slots: TimeOfDaySlot[] = [
    'early_morning',
    'morning',
    'afternoon',
    'evening',
    'night',
    'midnight',
  ];

  it('returns distinct theme metadata for all 6 slots', () => {
    const bgs = new Set(slots.map(slot => getTimeWelcomeTheme(slot).bg));
    expect(bgs.size).toBe(6);
  });

  it('personalizes greeting when userName is stored', () => {
    const morning = getTimeWelcomeTheme('morning');
    expect(formatWelcomeGreeting(morning, '  Aarav  ')).toBe('Good morning, Aarav');
    expect(formatWelcomeGreeting(morning, '')).toBe('Good morning');
  });
});
