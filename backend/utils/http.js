// Small request helpers shared by controllers.

export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    if (details) this.details = details;
  }
}

export function badRequest(message, details) {
  return new HttpError(400, message, details);
}

export function notFound(message = 'Not found.') {
  return new HttpError(404, message);
}

export function forbidden(message = 'You do not have permission to perform this action.') {
  return new HttpError(403, message);
}

export function pagination(query, { defaultLimit = 20, maxLimit = 100 } = {}) {
  const page = Math.max(Number.parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(Number.parseInt(query.limit, 10) || defaultLimit, 1), maxLimit);
  return { page, limit, offset: (page - 1) * limit };
}

export function pageMeta({ page, limit }, total) {
  return { page, limit, total, total_pages: Math.max(Math.ceil(total / limit), 1) };
}

export function cleanString(value, max) {
  if (value === undefined || value === null) return null;
  const trimmed = String(value).replace(/\s+/g, ' ').trim();
  if (!trimmed) return null;
  return max ? trimmed.slice(0, max) : trimmed;
}

export function toBoolean(value) {
  return value === true || value === 'true' || value === '1' || value === 1 || value === 'on';
}

/** Accepts a JSON array string, an array, a comma list or repeated form fields. */
export function toStringArray(value) {
  if (value === undefined || value === null || value === '') return [];
  if (Array.isArray(value)) return value.flatMap(toStringArray);
  const text = String(value).trim();
  if (text.startsWith('[')) {
    try {
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed)) return parsed.map((v) => String(v).trim()).filter(Boolean);
    } catch {
      /* fall through */
    }
  }
  return text
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);
}

/** Bangladeshi mobile numbers, with or without +88 / 88 prefix → 01XXXXXXXXX. */
export function normalizeBdMobile(value) {
  const digits = String(value || '').replace(/\D/g, '');
  const local = digits.startsWith('880') ? digits.slice(2) : digits.startsWith('88') && digits.length === 13 ? digits.slice(2) : digits;
  return /^01[3-9]\d{8}$/.test(local) ? local : null;
}

export function escapeLike(value) {
  return String(value).replace(/[\\%_]/g, (c) => `\\${c}`);
}
