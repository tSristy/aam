import { Op } from 'sequelize';
import { Volunteer } from '../models/index.js';
import { imageDto, removeStoredImage, storeImage } from '../utils/image-store.js';
import { badRequest, cleanString, escapeLike, normalizeBdMobile, notFound, pageMeta, pagination } from '../utils/http.js';

const STATUSES = ['new', 'contacted', 'active', 'inactive'];

function dto(row) {
  const data = row.toJSON ? row.toJSON() : row;
  const photo = data.photo_path ? imageDto({ id: data.id, file_path: data.photo_path, has_variants: true }) : null;
  return {
    id: data.id,
    name: data.name,
    phone: data.phone,
    nid: data.nid,
    status: data.status,
    notes: data.notes,
    photo_url: photo?.url || null,
    photo_thumb_url: photo?.thumb_url || null,
    created_at: data.created_at,
    updated_at: data.updated_at
  };
}

function validate(body, { partial = false, admin = false } = {}) {
  const errors = {};
  const out = {};
  const has = (key) => body[key] !== undefined;

  if (!partial || has('name')) {
    const name = cleanString(body.name, 120);
    if (!name || name.length < 2) errors.name = 'Name is required.';
    else out.name = name;
  }
  if (!partial || has('phone')) {
    const phone = normalizeBdMobile(body.phone);
    if (!phone) errors.phone = 'Enter a valid 11-digit Bangladeshi mobile number.';
    else out.phone = phone;
  }
  if (!partial || has('nid')) {
    const nid = String(body.nid || '').replace(/\D/g, '');
    // Bangladeshi NIDs are 10, 13 or 17 digits.
    if (![10, 13, 17].includes(nid.length)) errors.nid = 'NID must be 10, 13 or 17 digits.';
    else out.nid = nid;
  }
  if (admin && has('status')) {
    if (!STATUSES.includes(body.status)) errors.status = 'Invalid status.';
    else out.status = body.status;
  }
  if (admin && has('notes')) out.notes = cleanString(body.notes, 2000);

  if (Object.keys(errors).length) throw badRequest('Please correct the highlighted fields.', errors);
  return out;
}

// Public volunteer registration (optional photo).
export async function registerVolunteer(req, res) {
  if (cleanString(req.body.website)) return res.status(201).json({ message: 'Registration received.' });
  const fields = validate(req.body);
  let stored = null;
  if (req.file) stored = await storeImage(req.file.buffer, req.file.originalname);
  try {
    const created = await Volunteer.create({ ...fields, photo_path: stored?.file_path || null });
    res.status(201).json({ message: 'Thank you for registering as a volunteer.', data: { id: created.id } });
  } catch (error) {
    if (stored) await removeStoredImage(stored.file_path);
    throw error;
  }
}

export async function listVolunteers(req, res) {
  const pageInfo = pagination(req.query, { defaultLimit: 20, maxLimit: 100 });
  const where = {};
  const search = cleanString(req.query.search, 120);
  if (search) {
    const like = `%${escapeLike(search)}%`;
    where[Op.or] = [{ name: { [Op.like]: like } }, { phone: { [Op.like]: like } }, { nid: { [Op.like]: like } }];
  }
  if (STATUSES.includes(req.query.status)) where.status = req.query.status;

  const order = String(req.query.order).toLowerCase() === 'asc' ? 'ASC' : 'DESC';
  const sortBy = ['created_at', 'name', 'status'].includes(req.query.sort) ? req.query.sort : 'created_at';

  const { rows, count } = await Volunteer.findAndCountAll({
    where,
    order: [[sortBy, order], ['id', order]],
    limit: pageInfo.limit,
    offset: pageInfo.offset
  });
  res.set('Cache-Control', 'no-store');
  res.json({ data: rows.map(dto), meta: pageMeta(pageInfo, count) });
}

export async function getVolunteer(req, res) {
  const row = await Volunteer.findByPk(req.params.id);
  if (!row) throw notFound('Volunteer record not found.');
  res.set('Cache-Control', 'no-store');
  res.json({ data: dto(row) });
}

export async function updateVolunteer(req, res) {
  const row = await Volunteer.findByPk(req.params.id);
  if (!row) throw notFound('Volunteer record not found.');
  const fields = validate(req.body, { partial: true, admin: true });

  let stored = null;
  if (req.file) stored = await storeImage(req.file.buffer, req.file.originalname);
  const oldPhoto = row.photo_path;
  const removePhoto = req.body.remove_photo === 'true' || req.body.remove_photo === true;

  try {
    if (stored) fields.photo_path = stored.file_path;
    else if (removePhoto) fields.photo_path = null;
    await row.update(fields);
  } catch (error) {
    if (stored) await removeStoredImage(stored.file_path);
    throw error;
  }
  if ((stored || removePhoto) && oldPhoto) await removeStoredImage(oldPhoto);
  res.json({ data: dto(row), message: 'Volunteer record updated.' });
}

export async function deleteVolunteer(req, res) {
  const row = await Volunteer.findByPk(req.params.id);
  if (!row) throw notFound('Volunteer record not found.');
  const photo = row.photo_path;
  await row.destroy();
  if (photo) await removeStoredImage(photo);
  res.json({ message: 'Volunteer record deleted.' });
}
