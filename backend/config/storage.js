import path from 'path';

// All uploaded files live under <backend>/uploads. Files created by the
// current version are stored in uploads/server/ (the managed storage area);
// files uploaded by the previous version stay where they were in uploads/
// so old URLs keep working.
export const UPLOAD_ROOT = path.join(process.cwd(), 'uploads');
export const SERVER_STORAGE_SUBDIR = 'server';
export const SERVER_STORAGE_DIR = path.join(UPLOAD_ROOT, SERVER_STORAGE_SUBDIR);

// Public path prefix the files are served under (same-origin through the
// Next.js rewrite, or directly from the API).
export const PUBLIC_UPLOAD_PREFIX = '/uploads';

// Responsive widths generated for every managed image (plus the full size).
export const RESPONSIVE_WIDTHS = Object.freeze([480, 960]);

export function publicBaseUrl(req) {
  const configured = process.env.PUBLIC_BASE_URL?.trim().replace(/\/+$/, '');
  if (configured) return configured;
  if (!req) return '';
  return `${req.protocol}://${req.get('host')}`;
}

// storedPath is relative to UPLOAD_ROOT, e.g. "server/abc.webp" or a legacy "abc.webp".
export function relativeUploadUrl(storedPath) {
  if (!storedPath) return null;
  return `${PUBLIC_UPLOAD_PREFIX}/${String(storedPath)
    .split('/')
    .map((part) => encodeURIComponent(part))
    .join('/')}`;
}

export function absoluteUploadUrl(req, storedPath) {
  const relative = relativeUploadUrl(storedPath);
  if (!relative) return null;
  return `${publicBaseUrl(req)}${relative}`;
}

export function variantPath(storedPath, width) {
  return String(storedPath).replace(/\.webp$/i, `-${width}w.webp`);
}

export function absolutePath(storedPath) {
  const resolved = path.resolve(UPLOAD_ROOT, String(storedPath));
  // Never allow a stored value to escape the uploads directory.
  if (!resolved.startsWith(UPLOAD_ROOT + path.sep)) {
    throw new Error('Invalid upload path.');
  }
  return resolved;
}
