// Display helpers. Timestamps are stored in UTC by the API and always shown
// in Bangladesh time, whatever the viewer's device timezone is.
export const APP_TIMEZONE = 'Asia/Dhaka';

export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: APP_TIMEZONE,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  }).format(date);
}

export function formatDate(value, opts = {}) {
  if (!value) return '';
  // "YYYY-MM-DD" calendar dates are not timestamps: format without shifting.
  const dateOnly = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
  const date = dateOnly ? new Date(`${value}T00:00:00Z`) : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: dateOnly ? 'UTC' : APP_TIMEZONE,
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    ...opts
  }).format(date);
}

export function formatShortDate(value) {
  return formatDate(value, { day: 'numeric', month: 'short', year: 'numeric' });
}

export function weekday(value) {
  return formatDate(value, { weekday: 'long', day: undefined, month: undefined, year: undefined });
}

export const PLACEMENT_OPTIONS = [
  { value: 'healthcare', label: 'Healthcare', slug: 'healthcare', description: 'Show on the Healthcare programme page.' },
  { value: 'eye_operations', label: 'Free Eye Operations', slug: 'free-eye-operations', description: 'Show on the Free Eye Operations programme page.' },
  { value: 'relief_welfare', label: 'Relief & Welfare', slug: 'relief-and-welfare', description: 'Show on the Relief & Welfare programme page (food, clothing, blankets).' }
];
