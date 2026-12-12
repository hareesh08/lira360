export const NAME_MIN = 2;
export const NAME_MAX = 24;

/** Collapses whitespace and caps length without trimming the trailing space. */
export function normalizeName(raw: string): string {
  return raw.replace(/\s+/g, ' ').replace(/^\s+/, '').slice(0, NAME_MAX);
}

export function isValidName(raw: string): boolean {
  return normalizeName(raw).trim().length >= NAME_MIN;
}

/** Trims and capitalizes the first character for display. */
export function displayName(raw: string): string {
  const clean = normalizeName(raw).trim();
  if (clean.length === 0) {
    return '';
  }
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}
