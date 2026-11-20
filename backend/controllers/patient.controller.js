import { Op } from 'sequelize';
import { DEPARTMENTS, isValidDepartment } from '../config/departments.js';
import { Patient } from '../models/index.js';
import { APP_TIMEZONE } from '../utils/dates.js';
import { badRequest, cleanString, escapeLike, normalizeBdMobile, notFound, pageMeta, pagination } from '../utils/http.js';

export function formatPatientId(id) {
  return `P-${String(id).padStart(6, '0')}`;
}

function dto(row) {
  const data = row.toJSON ? row.toJSON() : row;
  return {
    id: data.id,
    patient_id: formatPatientId(data.id),
    name: data.name,
    mobile: data.mobile,
    address: data.address,
    age: data.age,
    department: data.department,
    registered_at: data.registered_at,
    source: data.source,
    created_at: data.created_at,
    updated_at: data.updated_at
  };
}

/** Validates name, mobile, address, age, department. Returns clean values. */
function validate(body, { partial = false } = {}) {
  const errors = {};
  const out = {};
  const has = (key) => body[key] !== undefined;

  if (!partial || has('name')) {
    const name = cleanString(body.name, 120);
    if (!name || name.length < 2) errors.name = 'Patient name is required.';
    else out.name = name;
  }
  if (!partial || has('mobile')) {
    const mobile = normalizeBdMobile(body.mobile);
    if (!mobile) errors.mobile = 'Enter a valid 11-digit Bangladeshi mobile number (01XXXXXXXXX).';
    else out.mobile = mobile;
  }
  if (!partial || has('address')) {
    const address = cleanString(body.address, 500);
    if (!address || address.length < 3) errors.address = 'Address is required.';
    else out.address = address;
  }
  if (!partial || has('age')) {
    const age = Number(body.age);
    if (!Number.isInteger(age) || age < 0 || age > 130) errors.age = 'Enter a valid age (0–130).';
    else out.age = age;
  }
  if (!partial || has('department')) {
    const department = cleanString(body.department, 120);
    if (!department || !isValidDepartment(department)) errors.department = 'Choose a department from the list.';
    else out.department = department;
  }

  if (Object.keys(errors).length) throw badRequest('Please correct the highlighted fields.', errors);
  return out;
}

export async function listDepartments(_req, res) {
  res.set('Cache-Control', 'public, max-age=300');
  res.json({ data: DEPARTMENTS, timezone: APP_TIMEZONE });
}

// Public appointment form. ALWAYS inserts a new row — never looks up or
// updates an existing patient with the same mobile number.
export async function registerPatient(req, res) {
  // Honeypot field: real users never see or fill it.
  if (cleanString(req.body.website)) return res.status(201).json({ message: 'Appointment registered.' });

  const fields = validate(req.body);
  // registered_at is set here on the server; any client-supplied value is ignored.
  const created = await Patient.create({ ...fields, registered_at: new Date(), source: 'website' });

  res.status(201).json({
    message: 'Your appointment has been registered.',
    data: { patient_id: formatPatientId(created.id), registered_at: created.registered_at, department: created.department }
  });
}

export async function listPatients(req, res) {
  const pageInfo = pagination(req.query, { defaultLimit: 20, maxLimit: 100 });
  const where = {};

  const search = cleanString(req.query.search, 120);
  if (search) {
    const like = `%${escapeLike(search)}%`;
    const digits = search.replace(/\D/g, '');
    const or = [{ name: { [Op.like]: like } }];
    if (digits.length >= 3) {
      // Match "+8801712…" or "01712…" against the stored 01XXXXXXXXX format.
      const local = digits.startsWith('880') ? digits.slice(2) : digits;
      or.push({ mobile: { [Op.like]: `%${escapeLike(local)}%` } });
    }
    const idMatch = search.match(/^p-?0*(\d+)$/i);
    if (idMatch) or.push({ id: Number(idMatch[1]) });
    where[Op.or] = or;
  }

  const department = cleanString(req.query.department, 120);
  if (department) where.department = department;

  const order = String(req.query.order).toLowerCase() === 'asc' ? 'ASC' : 'DESC';
  const sortable = { registered_at: 'registered_at', name: 'name', id: 'id', age: 'age' };
  const sortBy = sortable[req.query.sort] || 'registered_at';

  const { rows, count } = await Patient.findAndCountAll({
    where,
    order: [[sortBy, order], ['id', order]],
    limit: pageInfo.limit,
    offset: pageInfo.offset
  });

  res.set('Cache-Control', 'no-store');
  res.json({ data: rows.map(dto), meta: pageMeta(pageInfo, count) });
}

export async function getPatient(req, res) {
  const row = await Patient.findByPk(req.params.id);
  if (!row) throw notFound('Patient record not found.');
  const visits = await Patient.count({ where: { mobile: row.mobile } });
  res.set('Cache-Control', 'no-store');
  res.json({ data: { ...dto(row), visits_with_same_mobile: visits } });
}

export async function createPatient(req, res) {
  const fields = validate(req.body);
  const created = await Patient.create({ ...fields, registered_at: new Date(), source: 'admin', created_by: req.admin.id });
  res.status(201).json({ data: dto(created), message: 'Patient record created.' });
}

export async function updatePatient(req, res) {
  const row = await Patient.findByPk(req.params.id);
  if (!row) throw notFound('Patient record not found.');
  // registered_at is intentionally not editable.
  const fields = validate(req.body, { partial: true });
  await row.update(fields);
  res.json({ data: dto(row), message: 'Patient record updated.' });
}

export async function deletePatient(req, res) {
  const row = await Patient.findByPk(req.params.id);
  if (!row) throw notFound('Patient record not found.');
  await row.destroy();
  res.json({ message: `Patient record ${formatPatientId(row.id)} deleted.` });
}
