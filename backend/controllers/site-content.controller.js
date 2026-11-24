import { Op } from 'sequelize';
import { EntityImage, ImpactStat, Partner, Patient, Person, Program, SiteSetting, TimelineEntry, sequelize } from '../models/index.js';
import { PEOPLE_GROUPS, PROGRAM_KEYS } from '../models/SiteContent.js';
import { imageDto, removeStoredImage, storeImage } from '../utils/image-store.js';
import { badRequest, cleanString, notFound, toBoolean, toStringArray } from '../utils/http.js';
import { isValidDateOnly } from '../utils/dates.js';

// ---------------------------------------------------------------------------
// Field parsers. Each returns the clean value or throws a message string.
// Multipart bodies send everything as strings, so booleans/numbers/arrays
// are parsed here.
// ---------------------------------------------------------------------------

const F = {
  string: (max, { required = false } = {}) => (raw) => {
    const value = cleanString(raw, max);
    if (required && !value) throw 'This field is required.';
    return value;
  },
  text: (max) => (raw) => {
    if (raw === undefined || raw === null) return null;
    const value = String(raw).replace(/\r\n/g, '\n').trim().slice(0, max);
    return value || null;
  },
  int: (min, max, { required = false } = {}) => (raw) => {
    if (raw === undefined || raw === null || raw === '') {
      if (required) throw 'This field is required.';
      return null;
    }
    const n = Number(raw);
    if (!Number.isInteger(n) || n < min || n > max) throw `Enter a whole number between ${min} and ${max}.`;
    return n;
  },
  bool: () => (raw) => toBoolean(raw),
  enum: (values, { nullable = true } = {}) => (raw) => {
    if ((raw === undefined || raw === null || raw === '') && nullable) return null;
    if (!values.includes(raw)) throw 'Choose a valid option.';
    return raw;
  },
  list: (maxItems, maxLen) => (raw) => {
    const items = toJsonArray(raw).map((v) => String(v).trim().slice(0, maxLen)).filter(Boolean);
    if (items.length > maxItems) throw `Up to ${maxItems} items.`;
    return items;
  },
  url: () => (raw) => {
    const value = cleanString(raw, 300);
    if (!value) return null;
    if (!/^https?:\/\/[^\s]+$/i.test(value)) throw 'Enter a full link starting with https://';
    return value;
  }
};

function toJsonArray(raw) {
  if (Array.isArray(raw)) return raw;
  if (raw === undefined || raw === null || raw === '') return [];
  const text = String(raw).trim();
  if (text.startsWith('[')) {
    try {
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      /* fall through */
    }
  }
  return text.split('\n');
}

function parseFields(schema, body, { partial = false } = {}) {
  const out = {};
  const errors = {};
  for (const [key, parse] of Object.entries(schema)) {
    if (partial && body[key] === undefined) continue;
    try {
      out[key] = parse(body[key]);
    } catch (message) {
      errors[key] = typeof message === 'string' ? message : 'Invalid value.';
    }
  }
  if (Object.keys(errors).length) throw badRequest('Please correct the highlighted fields.', errors);
  return out;
}

// ---------------------------------------------------------------------------
// Images (entity_images) — same ordering protocol as articles:
// image_order = ["existing:12","new:0",...]
// ---------------------------------------------------------------------------

async function imagesFor(entityType, ids) {
  if (!ids.length) return new Map();
  const rows = await EntityImage.findAll({
    where: { entity_type: entityType, entity_id: ids },
    order: [['sort_order', 'ASC'], ['id', 'ASC']]
  });
  const map = new Map(ids.map((id) => [id, []]));
  rows.forEach((row) => map.get(row.entity_id)?.push(imageDto(row)));
  return map;
}

async function saveImages({ entityType, entityId, body, files, maxImages, transaction, existing }) {
  const existingIds = existing.map((img) => img.id);
  let tokens = toStringArray(body.image_order);
  const sentOrder = body.image_order !== undefined;
  if (!sentOrder) {
    tokens = [...existingIds.map((id) => `existing:${id}`), ...files.map((_, i) => `new:${i}`)];
  }
  const plan = [];
  const seen = new Set();
  for (const token of tokens) {
    const [kind, raw] = String(token).split(':');
    const n = Number(raw);
    if (!Number.isInteger(n) || seen.has(token)) continue;
    if (kind === 'existing' && existingIds.includes(n)) plan.push({ kind, id: n });
    else if (kind === 'new' && n >= 0 && n < files.length) plan.push({ kind, index: n });
    else continue;
    seen.add(token);
  }
  for (let i = 0; i < files.length; i += 1) if (!seen.has(`new:${i}`)) plan.push({ kind: 'new', index: i });
  if (plan.length > maxImages) {
    throw badRequest(maxImages === 1 ? 'Only one image is allowed here.' : `Up to ${maxImages} images are allowed here.`);
  }

  const kept = new Set(plan.filter((p) => p.kind === 'existing').map((p) => p.id));
  const removed = existing.filter((img) => !kept.has(img.id));
  const stored = files.map((f) => f.__stored);

  if (removed.length) {
    await EntityImage.destroy({ where: { id: removed.map((r) => r.id) }, transaction });
  }
  for (let order = 0; order < plan.length; order += 1) {
    const item = plan[order];
    if (item.kind === 'existing') {
      await EntityImage.update({ sort_order: order }, { where: { id: item.id }, transaction });
    } else {
      await EntityImage.create({ ...stored[item.index], entity_type: entityType, entity_id: entityId, sort_order: order }, { transaction });
    }
  }
  return removed;
}

// ---------------------------------------------------------------------------
// Impact numbers: shown value = stored value + automatic patient count.
// ---------------------------------------------------------------------------

async function withDisplayValues(stats) {
  const result = [];
  for (const stat of stats) {
    const data = stat.toJSON ? stat.toJSON() : stat;
    let auto = 0;
    if (data.auto_source === 'patients' && data.auto_since) {
      auto = await Patient.count({ where: { registered_at: { [Op.gte]: data.auto_since } } });
    }
    result.push({ ...data, auto_added: auto, display_value: data.value + auto });
  }
  return result;
}

// ---------------------------------------------------------------------------
// Resource definitions
// ---------------------------------------------------------------------------

const RESOURCES = {
  stats: {
    model: ImpactStat,
    label: 'Impact number',
    order: [['sort_order', 'ASC'], ['id', 'ASC']],
    schema: {
      label: F.string(120, { required: true }),
      value: F.int(0, 100000000, { required: true }),
      suffix: F.string(10),
      is_approx: F.bool(),
      auto_source: F.enum(['none', 'patients'], { nullable: false }),
      program_key: F.enum(PROGRAM_KEYS),
      is_featured: F.bool()
    },
    beforeSave(fields, existing) {
      if (!existing) {
        fields.stat_key = `${(fields.label || 'stat').toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 40)}_${Date.now().toString(36)}`;
      }
      // Turning automatic counting on starts counting from now; the typed
      // value is the total up to this moment.
      if (fields.auto_source === 'patients' && (!existing || existing.auto_source !== 'patients')) fields.auto_since = new Date();
      if (fields.auto_source === 'none') fields.auto_since = null;
    },
    decorate: withDisplayValues
  },
  timeline: {
    model: TimelineEntry,
    label: 'Timeline entry',
    images: { type: 'timeline', max: 6 },
    order: [['year', 'DESC'], ['sort_order', 'ASC'], ['id', 'ASC']],
    schema: {
      year: F.int(1990, 2100, { required: true }),
      title: F.string(200, { required: true }),
      description: F.text(2000),
      numbers: F.string(200),
      location: F.string(200),
      program_key: F.enum(PROGRAM_KEYS),
      is_milestone: F.bool(),
      is_published: F.bool()
    }
  },
  programs: {
    model: Program,
    label: 'Programme',
    images: { type: 'program', max: 12 },
    fixed: true, // the three programmes cannot be created or deleted
    order: [['sort_order', 'ASC'], ['id', 'ASC']],
    schema: {
      name: F.string(120, { required: true }),
      tagline: F.string(220),
      description: F.text(3000),
      start_year: F.int(1990, 2100),
      frequency: F.string(120),
      steps: F.list(8, 120),
      partners_text: F.string(500),
      is_published: F.bool()
    }
  },
  people: {
    model: Person,
    label: 'Person',
    images: { type: 'person', max: 1 },
    order: [['sort_order', 'ASC'], ['id', 'ASC']],
    schema: {
      name: F.string(160, { required: true }),
      role: F.string(160),
      member_group: F.enum(PEOPLE_GROUPS, { nullable: false }),
      bio: F.string(300),
      is_published: F.bool()
    }
  },
  partners: {
    model: Partner,
    label: 'Partner',
    images: { type: 'partner', max: 1 },
    order: [['sort_order', 'ASC'], ['id', 'ASC']],
    schema: {
      name: F.string(160, { required: true }),
      contribution: F.string(200),
      website_url: F.url(),
      is_published: F.bool()
    }
  }
};

function resourceFor(req) {
  const resource = RESOURCES[req.params.resource];
  if (!resource) throw notFound('Unknown section.');
  return resource;
}

async function serialize(resource, rows) {
  const plain = rows.map((r) => (r.toJSON ? r.toJSON() : r));
  let data = resource.decorate ? await resource.decorate(plain) : plain;
  if (resource.images) {
    const images = await imagesFor(resource.images.type, data.map((d) => d.id));
    data = data.map((d) => ({ ...d, images: images.get(d.id) || [] }));
  }
  return data;
}

// ---------------------------------------------------------------------------
// Admin handlers
// ---------------------------------------------------------------------------

export async function listResource(req, res) {
  const resource = resourceFor(req);
  const rows = await resource.model.findAll({ order: resource.order });
  res.set('Cache-Control', 'no-store');
  res.json({ data: await serialize(resource, rows) });
}

async function save(req, res, existing) {
  const resource = resourceFor(req);
  if (!existing && resource.fixed) throw badRequest(`${resource.label}s cannot be added.`);
  const fields = parseFields(resource.schema, req.body, { partial: Boolean(existing) });
  resource.beforeSave?.(fields, existing);

  const files = req.files || [];
  if (files.length && !resource.images) throw badRequest('This section does not take images.');

  // Encode images first; remove them again if anything fails.
  const stored = [];
  try {
    for (const file of files) {
      const s = await storeImage(file.buffer, file.originalname);
      stored.push(s);
      file.__stored = s;
    }
  } catch (error) {
    await Promise.all(stored.map((s) => removeStoredImage(s.file_path)));
    throw error;
  }

  let row = existing;
  let removed = [];
  try {
    await sequelize.transaction(async (transaction) => {
      if (existing) {
        await existing.update(fields, { transaction });
      } else {
        const max = (await resource.model.max('sort_order', { transaction })) ?? -1;
        row = await resource.model.create({ ...fields, sort_order: max + 1 }, { transaction });
      }
      if (resource.images && (files.length || req.body.image_order !== undefined)) {
        const current = existing
          ? await EntityImage.findAll({ where: { entity_type: resource.images.type, entity_id: row.id }, order: [['sort_order', 'ASC']], transaction })
          : [];
        removed = await saveImages({
          entityType: resource.images.type,
          entityId: row.id,
          body: req.body,
          files,
          maxImages: resource.images.max,
          transaction,
          existing: current
        });
      }
    });
  } catch (error) {
    await Promise.all(stored.map((s) => removeStoredImage(s.file_path)));
    throw error;
  }
  await Promise.all(removed.map((img) => removeStoredImage(img.file_path, img.has_variants)));

  const fresh = await resource.model.findByPk(row.id);
  const [data] = await serialize(resource, [fresh]);
  res.status(existing ? 200 : 201).json({ data, message: existing ? 'Saved.' : `${resource.label} added.` });
}

export async function createResource(req, res) {
  return save(req, res, null);
}

export async function updateResource(req, res) {
  const resource = resourceFor(req);
  const existing = await resource.model.findByPk(req.params.id);
  if (!existing) throw notFound(`${resource.label} not found.`);
  return save(req, res, existing);
}

export async function deleteResource(req, res) {
  const resource = resourceFor(req);
  if (resource.fixed) throw badRequest(`${resource.label}s cannot be deleted. Unpublish it instead.`);
  const row = await resource.model.findByPk(req.params.id);
  if (!row) throw notFound(`${resource.label} not found.`);
  const images = resource.images
    ? await EntityImage.findAll({ where: { entity_type: resource.images.type, entity_id: row.id } })
    : [];
  await sequelize.transaction(async (transaction) => {
    if (images.length) await EntityImage.destroy({ where: { id: images.map((i) => i.id) }, transaction });
    await row.destroy({ transaction });
  });
  await Promise.all(images.map((img) => removeStoredImage(img.file_path, img.has_variants)));
  res.json({ message: `${resource.label} deleted.` });
}

/** PUT /api/admin/site/:resource/order  { order: [id, ...] } */
export async function reorderResource(req, res) {
  const resource = resourceFor(req);
  const ids = toStringArray(req.body.order).map(Number).filter(Number.isInteger);
  const rows = await resource.model.findAll({ attributes: ['id'] });
  const known = new Set(rows.map((r) => r.id));
  if (!ids.length || !ids.every((id) => known.has(id))) throw badRequest('Invalid order.');
  await sequelize.transaction(async (transaction) => {
    for (let i = 0; i < ids.length; i += 1) {
      await resource.model.update({ sort_order: i }, { where: { id: ids[i] }, transaction });
    }
  });
  res.json({ message: 'Order saved.' });
}

// ---------------------------------------------------------------------------
// Foundation information (site_settings)
// ---------------------------------------------------------------------------

const str = (max) => (v) => cleanString(v, max) || '';
const txt = (max) => (v) => (v === undefined || v === null ? '' : String(v).replace(/\r\n/g, '\n').trim().slice(0, max));
const obj = (shape) => (v) => {
  const source = v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  return Object.fromEntries(Object.entries(shape).map(([k, parse]) => [k, parse(source[k])]));
};
const arr = (max, parse) => (v) => (Array.isArray(v) ? v : []).slice(0, max).map(parse);
const httpUrl = (v) => {
  const value = cleanString(v, 300) || '';
  if (value && !/^https?:\/\//i.test(value)) throw 'Links must start with https://';
  return value;
};

const SETTINGS_SCHEMA = {
  founded_year: (v) => {
    const n = Number(v);
    if (!Number.isInteger(n) || n < 1900 || n > 2100) throw 'Enter a valid year.';
    return n;
  },
  story: (v) => arr(8, txt(1500))(v).filter(Boolean),
  founder: obj({ name: str(160), years: str(60), bio: txt(2000) }),
  mission: txt(500),
  vision: txt(500),
  values: (v) => arr(6, str(40))(v).filter(Boolean),
  registration: (v) => {
    const out = obj({ number: str(200), authority: str(300), date: str(10) })(v);
    if (out.date && !isValidDateOnly(out.date)) throw 'Enter the registration date as a valid date.';
    return out;
  },
  areas_served: (v) =>
    arr(12, obj({ district: str(80), places: (p) => arr(30, str(120))(p).filter(Boolean) }))(v).filter((a) => a.district),
  offices: (v) => arr(4, obj({ label: str(80), address: str(300), map_url: httpUrl }))(v).filter((o) => o.address),
  phone: str(40),
  email: (v) => {
    const value = cleanString(v, 160) || '';
    if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) throw 'Enter a valid email address.';
    return value;
  },
  social: obj({ facebook: httpUrl, youtube: httpUrl, linkedin: httpUrl }),
  book: obj({ title: str(160), isbn: str(40), author: str(160), description: txt(600) }),
  future_vision: txt(1000)
};

async function readSettings() {
  const rows = await SiteSetting.findAll();
  return Object.fromEntries(rows.map((r) => [r.setting_key, r.value]));
}

export async function getSettings(_req, res) {
  res.set('Cache-Control', 'no-store');
  res.json({ data: await readSettings() });
}

/** PUT /api/admin/site/settings  { key: value, ... } (only known keys; partial updates allowed) */
export async function updateSettings(req, res) {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const errors = {};
  const clean = {};
  for (const [key, value] of Object.entries(body)) {
    const parse = SETTINGS_SCHEMA[key];
    if (!parse) continue;
    try {
      clean[key] = parse(value);
    } catch (message) {
      errors[key] = typeof message === 'string' ? message : 'Invalid value.';
    }
  }
  if (Object.keys(errors).length) throw badRequest('Please correct the highlighted fields.', errors);
  if (!Object.keys(clean).length) throw badRequest('Nothing to save.');
  await sequelize.transaction(async (transaction) => {
    for (const [key, value] of Object.entries(clean)) {
      await SiteSetting.upsert({ setting_key: key, value }, { transaction });
    }
  });
  res.json({ data: await readSettings(), message: 'Foundation information saved.' });
}

// ---------------------------------------------------------------------------
// Public: everything the About / Our Work / programme pages need, in one call
// (a few dozen rows at most).
// ---------------------------------------------------------------------------

export async function getPublicSite(_req, res) {
  const published = { is_published: true };
  const [settings, stats, timeline, programs, people, partners] = await Promise.all([
    readSettings(),
    ImpactStat.findAll({ order: RESOURCES.stats.order }),
    TimelineEntry.findAll({ where: published, order: RESOURCES.timeline.order }),
    Program.findAll({ where: published, order: RESOURCES.programs.order }),
    Person.findAll({ where: published, order: RESOURCES.people.order }),
    Partner.findAll({ where: published, order: RESOURCES.partners.order })
  ]);

  const strip = (rows) => rows.map(({ created_at, updated_at, sort_order, is_published, ...rest }) => rest);
  res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
  res.json({
    data: {
      settings,
      stats: (await serialize(RESOURCES.stats, stats)).map(({ auto_since, auto_source, auto_added, value, created_at, updated_at, sort_order, ...s }) => s),
      timeline: strip(await serialize(RESOURCES.timeline, timeline)),
      programs: strip(await serialize(RESOURCES.programs, programs)),
      people: strip(await serialize(RESOURCES.people, people)),
      partners: strip(await serialize(RESOURCES.partners, partners))
    }
  });
}
