import { describe, expect, it } from '@jest/globals';
import { AGE_MAX, AGE_MIN, normalizeAge, parseAge } from '../ageRules';

describe('age rules', () => {
  it('keeps digits only and caps at three characters', () => {
    expect(normalizeAge('28')).toBe('28');
    expect(normalizeAge(' 2a8 ')).toBe('28');
    expect(normalizeAge('12.5')).toBe('125');
    expect(normalizeAge('1234')).toBe('123');
  });

  it('accepts whole ages inside the allowed band', () => {
    expect(parseAge(String(AGE_MIN))).toBe(AGE_MIN);
    expect(parseAge(String(AGE_MAX))).toBe(AGE_MAX);
    expect(parseAge('28')).toBe(28);
  });

  it('rejects blank, too young, and too old input', () => {
    expect(parseAge('')).toBeNull();
    expect(parseAge(String(AGE_MIN - 1))).toBeNull();
    expect(parseAge(String(AGE_MAX + 1))).toBeNull();
  });
});
