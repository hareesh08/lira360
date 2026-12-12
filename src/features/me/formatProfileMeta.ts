const MONTHS = [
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

/**
 * Formats an ISO timestamp into a concise local date label (e.g. "Dec 12, 2026").
 * Returns null if the input is empty or invalid.
 */
export function formatShortDate(iso?: string | null): string | null {
  if (!iso || typeof iso !== 'string') {
    return null;
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  const month = MONTHS[date.getMonth()];
  const day = date.getDate();
  const year = date.getFullYear();
  return `${month} ${day}, ${year}`;
}

/**
 * Formats an ISO timestamp into a date + local time string (e.g. "Dec 12, 22:45").
 * Returns null if the input is empty or invalid.
 */
export function formatDateTime(iso?: string | null): string | null {
  if (!iso || typeof iso !== 'string') {
    return null;
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  const month = MONTHS[date.getMonth()];
  const day = date.getDate();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${month} ${day}, ${hours}:${minutes}`;
}
