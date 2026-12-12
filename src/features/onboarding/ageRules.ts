export const AGE_MIN = 13;
export const AGE_MAX = 120;

/** Digits only, capped at three characters so the input stays a whole number. */
export function normalizeAge(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 3);
}

/** Parses a normalized age string; null when blank or outside the allowed range. */
export function parseAge(raw: string): number | null {
  const clean = normalizeAge(raw);
  if (clean.length === 0) {
    return null;
  }
  const age = Number(clean);
  return Number.isInteger(age) && age >= AGE_MIN && age <= AGE_MAX ? age : null;
}
