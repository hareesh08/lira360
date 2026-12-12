import { describe, expect, it } from '@jest/globals';
import { NAME_MAX, displayName, isValidName, normalizeName } from '../nameRules';

describe('normalizeName', () => {
  it('collapses inner whitespace and strips leading spaces', () => {
    expect(normalizeName('  Maya   Rose ')).toBe('Maya Rose ');
  });

  it('caps the length', () => {
    expect(normalizeName('a'.repeat(40))).toHaveLength(NAME_MAX);
  });
});

describe('isValidName', () => {
  it('requires two visible characters', () => {
    expect(isValidName('Al')).toBe(true);
    expect(isValidName(' A ')).toBe(false);
    expect(isValidName('')).toBe(false);
    expect(isValidName('   ')).toBe(false);
  });
});

describe('displayName', () => {
  it('trims and capitalizes the first letter', () => {
    expect(displayName('  maya ')).toBe('Maya');
    expect(displayName('JORDAN')).toBe('JORDAN');
    expect(displayName('')).toBe('');
  });
});
