// The foundation operates in Bangladesh. Calendar dates such as "first Friday
// of the month" are calculated in this zone, regardless of the server's own
// timezone. Timestamps are stored in UTC and formatted for display in this zone.
export const APP_TIMEZONE = process.env.APP_TIMEZONE || 'Asia/Dhaka';

/** Today's calendar date in APP_TIMEZONE as { year, month (1-12), day }. */
export function todayInZone(now = new Date(), timeZone = APP_TIMEZONE) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(now);
  const get = (type) => Number(parts.find((p) => p.type === type).value);
  return { year: get('year'), month: get('month'), day: get('day') };
}

function pad(n) {
  return String(n).padStart(2, '0');
}

/** First Friday of the given month, as YYYY-MM-DD. */
export function firstFridayOf(year, month) {
  // Pure calendar arithmetic in UTC: independent of the server timezone.
  const firstDay = new Date(Date.UTC(year, month - 1, 1)).getUTCDay(); // 0 = Sunday
  const day = 1 + ((5 - firstDay + 7) % 7);
  return `${year}-${pad(month)}-${pad(day)}`;
}

export function firstFridayOfCurrentMonth(now = new Date()) {
  const { year, month } = todayInZone(now);
  return firstFridayOf(year, month);
}

export function isValidDateOnly(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

/** Offset of the zone from UTC in minutes at the given instant (e.g. +360 for Dhaka). */
export function zoneOffsetMinutes(date = new Date(), timeZone = APP_TIMEZONE) {
  const name = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'longOffset' })
    .formatToParts(date)
    .find((p) => p.type === 'timeZoneName')?.value || 'GMT';
  const match = name.match(/GMT([+-])(\d{2}):?(\d{2})?/);
  if (!match) return 0;
  const minutes = Number(match[2]) * 60 + Number(match[3] || 0);
  return match[1] === '-' ? -minutes : minutes;
}

/** The UTC instant at which "today" began in APP_TIMEZONE. */
export function startOfTodayInZone(now = new Date()) {
  const { year, month, day } = todayInZone(now);
  const utcMidnight = Date.UTC(year, month - 1, day);
  return new Date(utcMidnight - zoneOffsetMinutes(new Date(utcMidnight)) * 60000);
}
