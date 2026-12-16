// Helpers that turn admin-managed site content (GET /api/site) into what the
// public pages display. Plain module: safe in server and client components.
import { formatDate } from './format';

export const PROGRAM_LINKS = {
  healthcare: '/our-work/healthcare',
  eye_operations: '/our-work/free-eye-operations',
  relief_welfare: '/our-work/relief-and-welfare',
};

export const PROGRAM_LABELS = {
  healthcare: 'Healthcare',
  eye_operations: 'Free Eye Operations',
  relief_welfare: 'Relief & Welfare',
};

export function programHref(program) {
  if (!program) return '/our-work';
  return program.slug ? `/our-work/${encodeURIComponent(program.slug)}` : PROGRAM_LINKS[program.program_key] || '/our-work';
}

export function formatNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n.toLocaleString('en-US') : String(value ?? '');
}

/** "35,000+" (suffix is set in the admin panel). */
export function statValue(stat) {
  if (!stat) return '';
  return `${formatNumber(stat.display_value ?? stat.value ?? 0)}${stat.suffix || ''}`;
}

export function findStat(stats = [], key) {
  return stats.find((s) => s.stat_key === key) || null;
}

/** The headline number for a programme (featured first). */
export function programStat(stats = [], programKey) {
  const own = stats.filter((s) => s.program_key === programKey);
  return own.find((s) => s.is_featured) || own[0] || null;
}

export function featuredStats(stats = []) {
  return stats.filter((s) => s.is_featured);
}

export function yearsOfService(settings = {}, now = new Date()) {
  const founded = Number(settings.founded_year) || 2005;
  return Math.max(now.getUTCFullYear() - founded, 1);
}

export function areaCounts(settings = {}) {
  const areas = Array.isArray(settings.areas_served) ? settings.areas_served : [];
  return {
    districts: areas.length,
    places: areas.reduce((n, d) => n + (Array.isArray(d.places) ? d.places.length : 0), 0),
  };
}

/** Event date as "Friday, 4 December 2026". */
export function longEventDate(value) {
  if (!value) return '';
  return formatDate(value, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

/** Publication date of a post as "20 November 2026" (Dhaka time). */
export function postDate(item) {
  return formatDate(item?.published_at || item?.created_at);
}

/** Year label for a moment: its own year, the moment date, or publication. */
export function postYear(item) {
  if (!item) return '';
  if (item.year) return String(item.year);
  const value = item.moment_date || item.published_at || item.created_at;
  return value ? String(new Date(value).getUTCFullYear()) : '';
}

/** First programme placement of a post, as a label. */
export function postProgramLabel(item) {
  const key = (item?.placements || []).find((p) => PROGRAM_LABELS[p]);
  return key ? PROGRAM_LABELS[key] : '';
}

export function postCategory(item) {
  return postProgramLabel(item) || item?.category || (item?.type === 'moment' ? 'Moment' : 'News');
}

export function newsHref(item) {
  return `/news-articles/${encodeURIComponent(item.slug || item.id)}`;
}

export function momentHref(item) {
  return `/moments/${encodeURIComponent(item.slug || item.id)}`;
}

// Team directory groups, worked out from each person's role.
const EXECUTIVE_OFFICE = /^(president|vice[- ]president|general secretary|joint secretary|treasurer)$/i;

export function teamGroup(person) {
  if (person.member_group === 'founder') return 'Founders';
  if (person.member_group === 'advisor') return 'Advisors';
  if (person.member_group === 'volunteer') return 'Volunteers';
  const role = String(person.role || '').trim();
  if (EXECUTIVE_OFFICE.test(role)) return 'Executive Office';
  if (/secretary/i.test(role)) return 'Secretaries';
  return 'Executive Members';
}

export const TEAM_GROUP_ORDER = ['Founders', 'Executive Office', 'Secretaries', 'Executive Members', 'Advisors', 'Volunteers'];

export function initials(name = '') {
  const cleaned = name
    .replace(/\(.*?\)/g, ' ')
    .replace(/\b(Advocate|Brigadier|Colonel|Professor|Prof\.|Dr\.|Engr\.|Md\.|Mst\.|Retd\.)\s*/gi, '')
    .replace(/\b[A-Z]\.\s*/g, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (!parts.length) return 'AA';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/** "Bangla (English)" registration numbers split in two lines. */
export function splitRegistration(number = '') {
  const m = String(number).match(/^(.*?)\s*\((.+)\)\s*$/);
  return m ? { primary: m[2], secondary: m[1] } : { primary: number, secondary: '' };
}

/** Splits "Department of Social Services (সমাজসেবা অধিদপ্তর), District ..." similarly. */
export function splitAuthority(text = '') {
  const m = String(text).match(/^(.*?)\s*\(([^)]+)\)(.*)$/);
  return m ? { primary: `${m[1]}${m[3]}`.replace(/\s+,/g, ',').trim(), secondary: m[2] } : { primary: text, secondary: '' };
}

/** True when a "YYYY-MM-DD" event date is before today in Bangladesh. */
export function isPastEventDate(value, now = new Date()) {
  if (!value) return false;
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(now);
  return value < today;
}

/** Event date text, marking dates that have already gone by. */
export function eventDateText(event, { prefix = '' } = {}) {
  const date = longEventDate(event?.effective_date);
  if (!date) return 'Date to be announced';
  return isPastEventDate(event.effective_date) ? 'Next date to be announced' : `${prefix}${date}`;
}

/** "Last held on Friday, 4 December 2026" once a date has passed, else ''. */
export function lastHeldText(event) {
  if (!event?.effective_date || !isPastEventDate(event.effective_date)) return '';
  return `Last held on ${longEventDate(event.effective_date)}`;
}

/** Programme key of a post (its first programme placement), if any. */
export function postProgramKey(item) {
  return (item?.placements || []).find((p) => PROGRAM_LABELS[p]) || '';
}

// Each programme has one of the logo's colours (see styles/site.css).
// Full class names so Tailwind can find them.
export const PROGRAM_TONES = {
  healthcare: { text: 'text-leaf', bg: 'bg-leaf', soft: 'bg-leaf-soft', border: 'border-leaf' },
  eye_operations: { text: 'text-sky', bg: 'bg-sky', soft: 'bg-sky-soft', border: 'border-sky' },
  relief_welfare: { text: 'text-clay', bg: 'bg-clay', soft: 'bg-clay-soft', border: 'border-clay' },
};
const DEFAULT_TONE = { text: 'text-blue-700', bg: 'bg-blue-700', soft: 'bg-blue-50', border: 'border-blue-700' };

export function programTone(key) {
  return PROGRAM_TONES[key] || DEFAULT_TONE;
}
