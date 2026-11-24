import { Op } from 'sequelize';
import { PERMISSIONS } from '../config/permissions.js';
import { can } from '../middleware/auth.js';
import {
  ContentImage,
  ContentPlacement,
  ContentPost,
  ContentTag,
  PLACEMENTS,
  sequelize
} from '../models/index.js';
import { isValidDateOnly } from '../utils/dates.js';
import { generateExcerpt, renderableHtml, sanitizeRichText } from '../utils/html.js';
import { imageDto, removeStoredImage, storeImage } from '../utils/image-store.js';
import {
  HttpError,
  badRequest,
  cleanString,
  escapeLike,
  notFound,
  pageMeta,
  pagination,
  toBoolean,
  toStringArray
} from '../utils/http.js';
import { slugify } from '../utils/slugify.js';

const TYPES = ['news', 'moment'];
const MAX_TAGS = 10;

// ---------- helpers ----------

function permissionForType(type) {
  return type === 'moment' ? PERMISSIONS.MOMENTS_MANAGE : PERMISSIONS.ARTICLES_MANAGE;
}

function assertCanManage(req, type) {
  if (!can(req, permissionForType(type))) {
    throw new HttpError(403, 'You do not have permission to manage this content.');
  }
}

async function uniqueSlug(title, idToIgnore = null, transaction) {
  const base = (slugify(title) || `post-${Date.now()}`).slice(0, 240);
  let candidate = base;
  let counter = 1;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const where = idToIgnore ? { slug: candidate, id: { [Op.ne]: idToIgnore } } : { slug: candidate };
    const exists = await ContentPost.findOne({ where, attributes: ['id'], transaction });
    if (!exists) return candidate;
    candidate = `${base}-${counter++}`;
  }
}

/** Loads images, tags and placements for many posts in 3 queries. */
async function loadRelations(posts) {
  const ids = posts.map((p) => p.id);
  if (!ids.length) return new Map();
  const [images, tags, placements] = await Promise.all([
    ContentImage.findAll({ where: { post_id: ids }, order: [['sort_order', 'ASC'], ['id', 'ASC']] }),
    ContentTag.findAll({ where: { post_id: ids }, order: [['id', 'ASC']] }),
    ContentPlacement.findAll({ where: { post_id: ids } })
  ]);
  const map = new Map(ids.map((id) => [id, { images: [], tags: [], placements: [] }]));
  images.forEach((row) => map.get(row.post_id).images.push(imageDto(row)));
  tags.forEach((row) => map.get(row.post_id).tags.push(row.name));
  placements.forEach((row) => map.get(row.post_id).placements.push(row.placement));
  return map;
}

function displayYear(data) {
  if (data.moment_date) return String(data.moment_date).slice(0, 4);
  return data.year || null;
}

function postDto(post, relations, { withContent = false } = {}) {
  const data = post.toJSON ? post.toJSON() : post;
  const rel = relations?.get(data.id) || { images: [], tags: [], placements: [] };
  const cover = rel.images[0] || null;
  const dto = {
    id: data.id,
    type: data.type,
    slug: data.slug,
    title: data.title,
    excerpt: data.excerpt,
    category: data.category,
    source: data.source,
    tags: rel.tags,
    // Legacy single-tag readers.
    tag: rel.tags[0] || data.tag || null,
    placements: rel.placements,
    is_top_news: Boolean(data.is_top_news),
    location: data.location,
    moment_date: data.moment_date,
    year: displayYear(data),
    status: data.status,
    images: rel.images,
    image_url: cover?.url || null,
    image_srcset: cover?.srcset || null,
    published_at: data.published_at || data.created_at,
    created_at: data.created_at,
    updated_at: data.updated_at
  };
  if (withContent) dto.content = renderableHtml(data.content);
  return dto;
}

function orderFor(type) {
  if (type === 'moment') {
    return [[sequelize.literal('COALESCE(`moment_date`, `published_at`, `created_at`)'), 'DESC'], ['id', 'DESC']];
  }
  return [[sequelize.literal('COALESCE(`published_at`, `created_at`)'), 'DESC'], ['id', 'DESC']];
}

function filterWhere(query, { admin = false } = {}) {
  const where = {};
  const and = [];
  if (TYPES.includes(query.type)) where.type = query.type;
  if (!admin) where.status = 'published';
  else if (['draft', 'published'].includes(query.status)) where.status = query.status;

  if (query.top_news !== undefined && query.top_news !== '') where.is_top_news = toBoolean(query.top_news);

  if (PLACEMENTS.includes(query.placement)) {
    and.push(
      sequelize.literal(
        `\`ContentPost\`.\`id\` IN (SELECT post_id FROM content_placements WHERE placement = ${sequelize.escape(query.placement)})`
      )
    );
  }
  const tag = cleanString(query.tag, 80);
  if (tag) {
    and.push(
      sequelize.literal(`\`ContentPost\`.\`id\` IN (SELECT post_id FROM content_tags WHERE name = ${sequelize.escape(tag)})`)
    );
  }
  const category = cleanString(query.category, 120);
  if (category) where.category = category;

  const search = admin ? cleanString(query.search, 120) : null;
  if (search) {
    const like = `%${escapeLike(search)}%`;
    where[Op.or] = [{ title: { [Op.like]: like } }, { location: { [Op.like]: like } }, { category: { [Op.like]: like } }];
  }
  if (and.length) where[Op.and] = and;
  return where;
}

async function listPosts(req, res, { admin }) {
  const pageInfo = pagination(req.query, { defaultLimit: admin ? 20 : 12, maxLimit: 100 });
  const where = filterWhere(req.query, { admin });
  const type = where.type || 'news';

  const { rows, count } = await ContentPost.findAndCountAll({
    where,
    attributes: { exclude: ['content'] },
    order: orderFor(type),
    limit: pageInfo.limit,
    offset: pageInfo.offset
  });
  const relations = await loadRelations(rows);

  res.set('Cache-Control', admin ? 'no-store' : 'public, max-age=60, stale-while-revalidate=300');
  res.json({ data: rows.map((row) => postDto(row, relations)), meta: pageMeta(pageInfo, count) });
}

// ---------- public ----------

export async function listPublicContent(req, res) {
  return listPosts(req, res, { admin: false });
}

export async function getPublicContent(req, res) {
  const { idOrSlug } = req.params;
  const numericId = /^\d+$/.test(idOrSlug) ? Number(idOrSlug) : null;
  const or = [{ slug: idOrSlug }];
  if (numericId) or.unshift({ id: numericId });

  const row = await ContentPost.findOne({ where: { status: 'published', [Op.or]: or } });
  if (!row) return res.status(404).json({ message: 'Post not found.' });

  const relations = await loadRelations([row]);
  res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
  res.json({ data: postDto(row, relations, { withContent: true }) });
}

// ---------- admin ----------

export async function listAdminContent(req, res) {
  const type = TYPES.includes(req.query.type) ? req.query.type : null;
  if (!type) throw badRequest('Query parameter "type" must be news or moment.');
  assertCanManage(req, type);
  return listPosts(req, res, { admin: true });
}

export async function getAdminContent(req, res) {
  const row = await ContentPost.findByPk(req.params.id);
  if (!row) throw notFound('Post not found.');
  assertCanManage(req, row.type);
  const relations = await loadRelations([row]);
  const dto = postDto(row, relations);
  dto.content = row.content ? renderableHtml(row.content) : '';
  res.set('Cache-Control', 'no-store');
  res.json({ data: dto });
}

/** Validates the body for a given type. Returns clean column values + relations. */
function readFields(body, type, existing = null) {
  const errors = {};
  const fields = {};
  const status = ['draft', 'published'].includes(body.status) ? body.status : existing?.status || 'published';
  fields.status = status;

  if (type === 'news') {
    const title = cleanString(body.title, 220);
    if (!title) errors.title = 'Article title is required.';
    fields.title = title;
    fields.category = cleanString(body.category, 120);
    fields.source = cleanString(body.source, 140);
    const content = sanitizeRichText(body.content);
    if (!content) errors.content = 'Article body is required.';
    fields.content = content;
    fields.excerpt = generateExcerpt(content);
    fields.is_top_news = toBoolean(body.is_top_news);
  } else {
    const location = cleanString(body.location, 160);
    if (!location) errors.location = 'Location is required.';
    fields.location = location;

    const momentDate = cleanString(body.moment_date, 10);
    if (!momentDate || !isValidDateOnly(momentDate)) errors.moment_date = 'Choose the date of the moment.';
    fields.moment_date = momentDate;
    fields.year = momentDate ? momentDate.slice(0, 4) : null;
    fields.category = cleanString(body.category, 120);
    // Moments have no description. The title is optional and defaults to "Location · Year".
    fields.title = cleanString(body.title, 220) || [location, fields.year].filter(Boolean).join(' · ') || 'Moment';
    fields.excerpt = null;
    fields.content = null;
  }

  const tags = type === 'news'
    ? [...new Set(toStringArray(body.tags).map((t) => t.slice(0, 80)))].slice(0, MAX_TAGS)
    : [];
  // Articles and moments can both be shown on programme pages.
  const placements = [...new Set(toStringArray(body.placements))];
  const invalidPlacement = placements.find((p) => !PLACEMENTS.includes(p));
  if (invalidPlacement) errors.placements = `Unknown placement "${invalidPlacement}".`;

  if (Object.keys(errors).length) throw badRequest('Please correct the highlighted fields.', errors);
  fields.tag = tags[0] || null;
  return { fields, tags, placements };
}

/**
 * image_order: JSON array describing the final ordered image list, e.g.
 *   ["existing:12", "new:0", "existing:7"]
 * Existing images not listed are removed. When omitted, existing images keep
 * their order and new uploads are appended.
 */
function planImages(body, existingImages, newCount) {
  const existingIds = existingImages.map((img) => img.id);
  let tokens = toStringArray(body.image_order);
  if (!tokens.length) {
    tokens = [...existingIds.map((id) => `existing:${id}`), ...Array.from({ length: newCount }, (_, i) => `new:${i}`)];
  }
  const plan = [];
  const seen = new Set();
  for (const token of tokens) {
    const [kind, raw] = String(token).split(':');
    const n = Number(raw);
    if (!Number.isInteger(n) || seen.has(token)) continue;
    if (kind === 'existing' && existingIds.includes(n)) plan.push({ kind, id: n });
    else if (kind === 'new' && n >= 0 && n < newCount) plan.push({ kind, index: n });
    else continue;
    seen.add(token);
  }
  // New uploads that were not referenced are appended rather than dropped.
  for (let i = 0; i < newCount; i += 1) if (!seen.has(`new:${i}`)) plan.push({ kind: 'new', index: i });
  const keptIds = new Set(plan.filter((p) => p.kind === 'existing').map((p) => p.id));
  const removed = existingImages.filter((img) => !keptIds.has(img.id));
  return { plan, removed };
}

async function savePost(req, res, existing) {
  const type = existing ? existing.type : req.body.type;
  if (!TYPES.includes(type)) throw badRequest('Type must be news or moment.');
  assertCanManage(req, type);

  const { fields, tags, placements } = readFields(req.body, type, existing);
  const files = req.files || [];
  const existingImages = existing
    ? await ContentImage.findAll({ where: { post_id: existing.id }, order: [['sort_order', 'ASC'], ['id', 'ASC']] })
    : [];
  const { plan, removed } = planImages(req.body, existingImages, files.length);

  if (type === 'moment' && plan.length === 0) {
    throw badRequest('Please correct the highlighted fields.', { images: 'Add at least one image to the moment.' });
  }

  // Encode uploads before opening the transaction; clean them up on failure.
  const stored = [];
  try {
    for (const file of files) stored.push(await storeImage(file.buffer, file.originalname));
  } catch (error) {
    await Promise.all(stored.map((s) => removeStoredImage(s.file_path)));
    throw error;
  }

  let post;
  try {
    await sequelize.transaction(async (transaction) => {
      if (existing) {
        const becomingPublished = existing.status !== 'published' && fields.status === 'published';
        await existing.update(
          {
            ...fields,
            // Published URLs stay stable when a title changes (SEO).
            slug: existing.slug,
            published_at: existing.published_at || (becomingPublished || fields.status === 'published' ? new Date() : null)
          },
          { transaction }
        );
        post = existing;
      } else {
        post = await ContentPost.create(
          {
            ...fields,
            type,
            slug: await uniqueSlug(fields.title, null, transaction),
            published_at: fields.status === 'published' ? new Date() : null,
            created_by: req.admin.id
          },
          { transaction }
        );
      }

      if (removed.length) {
        await ContentImage.destroy({ where: { id: removed.map((r) => r.id), post_id: post.id }, transaction });
      }

      let coverPath = null;
      for (let order = 0; order < plan.length; order += 1) {
        const item = plan[order];
        if (item.kind === 'existing') {
          await ContentImage.update({ sort_order: order }, { where: { id: item.id, post_id: post.id }, transaction });
          if (order === 0) coverPath = existingImages.find((img) => img.id === item.id)?.file_path;
        } else {
          const s = stored[item.index];
          await ContentImage.create({ ...s, post_id: post.id, sort_order: order }, { transaction });
          if (order === 0) coverPath = s.file_path;
        }
      }
      await post.update({ cover_image: coverPath }, { transaction });

      await ContentTag.destroy({ where: { post_id: post.id }, transaction });
      if (tags.length) await ContentTag.bulkCreate(tags.map((name) => ({ post_id: post.id, name })), { transaction });

      await ContentPlacement.destroy({ where: { post_id: post.id }, transaction });
      if (placements.length) {
        await ContentPlacement.bulkCreate(placements.map((placement) => ({ post_id: post.id, placement })), { transaction });
      }
    });
  } catch (error) {
    await Promise.all(stored.map((s) => removeStoredImage(s.file_path)));
    throw error;
  }

  // Delete removed files only after the database commit succeeded.
  await Promise.all(removed.map((img) => removeStoredImage(img.file_path, img.has_variants)));

  const fresh = await ContentPost.findByPk(post.id);
  const relations = await loadRelations([fresh]);
  const dto = postDto(fresh, relations);
  dto.content = fresh.content || '';
  res.status(existing ? 200 : 201).json({ data: dto, message: existing ? 'Saved.' : 'Created.' });
}

export async function createContent(req, res) {
  return savePost(req, res, null);
}

export async function updateContent(req, res) {
  const existing = await ContentPost.findByPk(req.params.id);
  if (!existing) throw notFound('Post not found.');
  return savePost(req, res, existing);
}

export async function deleteContent(req, res) {
  const existing = await ContentPost.findByPk(req.params.id);
  if (!existing) throw notFound('Post not found.');
  assertCanManage(req, existing.type);

  const images = await ContentImage.findAll({ where: { post_id: existing.id } });
  await sequelize.transaction(async (transaction) => {
    await ContentImage.destroy({ where: { post_id: existing.id }, transaction });
    await ContentTag.destroy({ where: { post_id: existing.id }, transaction });
    await ContentPlacement.destroy({ where: { post_id: existing.id }, transaction });
    await existing.destroy({ transaction });
  });
  await Promise.all(images.map((img) => removeStoredImage(img.file_path, img.has_variants)));
  res.json({ message: 'Post deleted successfully.' });
}
