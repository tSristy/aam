import { mediaUrl, normalizeImage } from './media';

// Server-only API access (Server Components, metadata, sitemap).
const API_BASE_URL = (
  process.env.API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  'http://localhost:5000/api'
).replace(/\/+$/, '');

function normalizePublicPost(item) {
  if (!item || typeof item !== 'object') return item;
  const images = (item.images || []).map(normalizeImage);
  return { ...item, images, image_url: mediaUrl({ ...item, images }) };
}

async function serverFetch(path, { revalidate = 0, ...options } = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: { Accept: 'application/json', ...(options.headers || {}) },
    ...(revalidate ? { next: { revalidate } } : { cache: 'no-store' })
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || `Backend request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return data;
}

function query(params) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') search.set(k, String(v));
  });
  return search.toString();
}

/** One page of published content: { items, meta }. */
export async function getContentPage({ type = 'news', page = 1, limit = 12, top_news, placement, tag, category } = {}) {
  const result = await serverFetch(`/content?${query({ type, page, limit, top_news, placement, tag, category })}`);
  return {
    items: Array.isArray(result.data) ? result.data.map(normalizePublicPost) : [],
    meta: result.meta || { page: 1, total: result.data?.length || 0, total_pages: 1, limit }
  };
}

/** All published content of a type (paged internally, capped) — sitemap/JSON-LD. */
export async function getPublicContent(type, { max = 1000 } = {}) {
  const all = [];
  let page = 1;
  while (true) {
    const { items, meta } = await getContentPage({ type, page, limit: 100 });
    all.push(...items);
    if (page >= meta.total_pages || all.length >= max) break;
    page += 1;
  }
  return all.slice(0, max);
}

export async function getPublicPost(idOrSlug) {
  const result = await serverFetch(`/content/${encodeURIComponent(idOrSlug)}`);
  return normalizePublicPost(result.data || result);
}

/** { join_program, winter_clothing, flood_relief } or {} if unavailable. */
export async function getEvents() {
  try {
    const result = await serverFetch('/events');
    return result.data || {};
  } catch (error) {
    console.error('Unable to load events:', error.message);
    return {};
  }
}

/** Managed page images by slot, or {} (pages fall back to bundled images). */
export async function getSiteImages() {
  try {
    // Page images change rarely: cache for 60 s to avoid an API call per page view.
    const result = await serverFetch('/site-images', { revalidate: 60 });
    return result.data || {};
  } catch (error) {
    console.error('Unable to load site images:', error.message);
    return {};
  }
}

export async function getDepartments() {
  try {
    const result = await serverFetch('/departments', { revalidate: 300 });
    return result.data || [];
  } catch {
    return [];
  }
}

const EMPTY_SITE = { settings: {}, stats: [], timeline: [], programs: [], people: [], partners: [] };

/**
 * Everything the About / Our Work / programme pages and the footer need,
 * edited in the admin panel under "Website Pages". Cached for 30 s.
 */
export async function getSite() {
  try {
    const { data } = await serverFetch('/site', { revalidate: 30 });
    const withImages = (rows = []) => rows.map((r) => ({ ...r, images: (r.images || []).map(normalizeImage) }));
    return {
      settings: data.settings || {},
      stats: data.stats || [],
      timeline: withImages(data.timeline),
      programs: withImages(data.programs),
      people: withImages(data.people),
      partners: withImages(data.partners)
    };
  } catch (error) {
    console.error('Unable to load site content:', error.message);
    return EMPTY_SITE;
  }
}

export { API_BASE_URL };

/** Topics offered on the Contact form. */
export async function getMessageTopics() {
  try {
    const result = await serverFetch('/message-topics', { revalidate: 300 });
    return result.data || [];
  } catch {
    return [];
  }
}
