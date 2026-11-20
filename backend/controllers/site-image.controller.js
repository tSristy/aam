import { SITE_IMAGE_SLOTS, findSlot } from '../config/siteImageSlots.js';
import { SiteImage, sequelize } from '../models/index.js';
import { imageDto, removeStoredImage, storeImage } from '../utils/image-store.js';
import { badRequest, cleanString, notFound, toStringArray } from '../utils/http.js';

function slotDto(slot, rows) {
  return {
    key: slot.key,
    label: slot.label,
    page: slot.page,
    multiple: slot.multiple,
    images: rows.map((row) => ({ ...imageDto(row), legacy_path: row.legacy_path, original_name: row.original_name }))
  };
}

async function loadSlots() {
  const rows = await SiteImage.findAll({ order: [['slot', 'ASC'], ['sort_order', 'ASC'], ['id', 'ASC']] });
  return SITE_IMAGE_SLOTS.map((slot) => slotDto(slot, rows.filter((r) => r.slot === slot.key)));
}

// Public: { "home.banner": [{url, srcset, ...}], ... } — only slots with images.
export async function listPublicSiteImages(_req, res) {
  const slots = await loadSlots();
  res.set('Cache-Control', 'public, max-age=120, stale-while-revalidate=600');
  res.json({
    data: Object.fromEntries(
      slots.filter((s) => s.images.length).map((s) => [s.key, s.images.map(({ legacy_path, original_name, ...img }) => img)])
    )
  });
}

export async function listAdminSiteImages(_req, res) {
  res.set('Cache-Control', 'no-store');
  res.json({ data: await loadSlots() });
}

/** POST /api/admin/site-images/:slot  (multipart "images") — single slots replace, multiple slots append. */
export async function uploadSiteImages(req, res) {
  const slot = findSlot(req.params.slot);
  if (!slot) throw notFound('Unknown image slot.');
  const files = req.files || [];
  if (!files.length) throw badRequest('Choose at least one image.');
  if (!slot.multiple && files.length > 1) throw badRequest('This slot holds a single image.');

  const stored = [];
  try {
    for (const file of files) stored.push(await storeImage(file.buffer, file.originalname));
  } catch (error) {
    await Promise.all(stored.map((s) => removeStoredImage(s.file_path)));
    throw error;
  }

  const replaced = slot.multiple ? [] : await SiteImage.findAll({ where: { slot: slot.key } });
  try {
    await sequelize.transaction(async (transaction) => {
      if (replaced.length) await SiteImage.destroy({ where: { slot: slot.key }, transaction });
      const start = slot.multiple ? (await SiteImage.max('sort_order', { where: { slot: slot.key }, transaction })) ?? -1 : -1;
      await SiteImage.bulkCreate(
        stored.map((s, i) => ({ ...s, slot: slot.key, sort_order: start + 1 + i, alt_text: cleanString(req.body.alt_text, 255) })),
        { transaction }
      );
    });
  } catch (error) {
    await Promise.all(stored.map((s) => removeStoredImage(s.file_path)));
    throw error;
  }
  await Promise.all(replaced.map((r) => removeStoredImage(r.file_path, r.has_variants)));

  const rows = await SiteImage.findAll({ where: { slot: slot.key }, order: [['sort_order', 'ASC'], ['id', 'ASC']] });
  res.status(201).json({ data: slotDto(slot, rows), message: 'Image saved.' });
}

/** PUT /api/admin/site-images/:slot/order  { order: [id, id, ...] } */
export async function reorderSiteImages(req, res) {
  const slot = findSlot(req.params.slot);
  if (!slot) throw notFound('Unknown image slot.');
  const ids = toStringArray(req.body.order).map(Number).filter(Number.isInteger);
  const rows = await SiteImage.findAll({ where: { slot: slot.key } });
  const known = new Set(rows.map((r) => r.id));
  if (ids.length !== rows.length || !ids.every((id) => known.has(id))) {
    throw badRequest('The order must list every image in the slot exactly once.');
  }
  await sequelize.transaction(async (transaction) => {
    for (let i = 0; i < ids.length; i += 1) {
      await SiteImage.update({ sort_order: i }, { where: { id: ids[i], slot: slot.key }, transaction });
    }
  });
  const fresh = await SiteImage.findAll({ where: { slot: slot.key }, order: [['sort_order', 'ASC']] });
  res.json({ data: slotDto(slot, fresh), message: 'Order saved.' });
}

export async function deleteSiteImage(req, res) {
  const row = await SiteImage.findByPk(req.params.id);
  if (!row) throw notFound('Image not found.');
  await row.destroy();
  await removeStoredImage(row.file_path, row.has_variants);
  res.json({ message: 'Image removed. The page falls back to its built-in image.' });
}
