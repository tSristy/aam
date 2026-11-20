// Public image URLs.
//
// The API returns same-origin paths such as /uploads/server/<file>.webp.
// next.config.mjs proxies /uploads/* to the backend, which avoids images that
// "work on localhost but not online" (internal host names, http images on an
// https site, a reverse proxy that only forwards /api…).
//
// To serve images from a CDN or another domain instead, set
// NEXT_PUBLIC_MEDIA_BASE_URL (for example https://cdn.example.com).
const MEDIA_BASE_URL = (process.env.NEXT_PUBLIC_MEDIA_BASE_URL || '').replace(/\/+$/, '');

export function withMediaBase(path) {
  if (!path) return '';
  if (/^https?:\/\//i.test(path) || path.startsWith('data:') || path.startsWith('blob:')) return path;
  return `${MEDIA_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

function srcsetWithBase(srcset) {
  if (!srcset) return undefined;
  return srcset
    .split(',')
    .map((part) => {
      const [url, size] = part.trim().split(/\s+/);
      return `${withMediaBase(url)} ${size || ''}`.trim();
    })
    .join(', ');
}

/** Normalises an image object from the API ({url, srcset, thumb_url, width, height}). */
export function normalizeImage(img) {
  if (!img) return null;
  return {
    ...img,
    url: withMediaBase(img.url),
    thumb_url: withMediaBase(img.thumb_url || img.url),
    srcset: srcsetWithBase(img.srcset)
  };
}

/** Cover image URL of a post (first image), with a fallback to legacy fields. */
export function mediaUrl(item) {
  if (!item) return '';
  if (item.images?.length) return withMediaBase(item.images[0].url);
  if (item.image_url) return withMediaBase(item.image_url);
  if (item.cover_image) {
    return withMediaBase(`/uploads/${String(item.cover_image).split('/').map(encodeURIComponent).join('/')}`);
  }
  return '';
}

/** Picks a managed site image, or returns the bundled fallback. */
export function siteImage(siteImages, slot, fallback) {
  const img = siteImages?.[slot]?.[0];
  if (img) return normalizeImage(img);
  return fallback ? { url: typeof fallback === 'string' ? fallback : fallback.src, static: fallback } : null;
}

export function siteImageList(siteImages, slot, fallbacks = []) {
  const list = siteImages?.[slot];
  if (list?.length) return list.map(normalizeImage);
  return fallbacks.map((f) => ({ url: typeof f === 'string' ? f : f.src, static: f }));
}

// Next.js gives dynamic route params percent-encoded (Bangla slugs arrive as
// %E0%A6%...). Decode once so we do not encode them a second time when
// calling the API or comparing with the stored slug.
export function safeDecode(value = '') {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
