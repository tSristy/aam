import bcrypt from 'bcryptjs';
import { Op } from 'sequelize';
import { ROLES } from '../config/permissions.js';
import { adminDto, signToken } from '../middleware/auth.js';
import { Admin } from '../models/index.js';
import { badRequest, notFound } from '../utils/http.js';

export const MIN_PASSWORD_LENGTH = 8;

// Constant-time-ish failure path: compare against a dummy hash when the
// account does not exist so response time does not reveal valid usernames.
let dummyHash = null;
function getDummyHash() {
  if (!dummyHash) dummyHash = bcrypt.hashSync('not-a-real-password', 12);
  return dummyHash;
}

export async function findAdminByIdentifier(identifier) {
  const value = String(identifier || '').trim().toLowerCase();
  if (!value) return null;
  return Admin.findOne({ where: { [Op.or]: [{ username: value }, { email: value }] } });
}

export async function login(req, res) {
  // `identifier` is the new field; `email` is accepted for older clients.
  const identifier = req.body.identifier ?? req.body.username ?? req.body.email;
  const { password } = req.body;

  if (!identifier || !password || typeof password !== 'string') {
    throw badRequest('Username/email and password are required.');
  }

  const admin = await findAdminByIdentifier(identifier);
  const ok = await bcrypt.compare(password, admin?.password_hash || getDummyHash());

  if (!admin || !ok || !admin.is_active) {
    return res.status(401).json({ message: 'Invalid login credentials.' });
  }

  await admin.update({ last_login_at: new Date() });
  res.set('Cache-Control', 'no-store');
  return res.json({ token: signToken(admin), admin: adminDto(admin) });
}

export async function me(req, res) {
  res.set('Cache-Control', 'no-store');
  res.json({ admin: req.admin });
}

// Tokens are stateless; the client discards its token. This endpoint exists so
// the client has a single logout call to make and for audit logging.
export async function logout(_req, res) {
  res.json({ message: 'Signed out.' });
}

export async function changePassword(req, res) {
  const { current_password: currentPassword, new_password: newPassword } = req.body;
  if (!currentPassword || !newPassword) throw badRequest('Current and new password are required.');
  if (String(newPassword).length < MIN_PASSWORD_LENGTH) {
    throw badRequest(`New password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
  }
  if (String(newPassword).length > 128) throw badRequest('New password is too long.');

  const admin = req.adminRecord;
  if (!(await bcrypt.compare(String(currentPassword), admin.password_hash))) {
    throw badRequest('Current password is incorrect.');
  }
  if (await bcrypt.compare(String(newPassword), admin.password_hash)) {
    throw badRequest('New password must be different from the current password.');
  }

  await admin.update({
    password_hash: await bcrypt.hash(String(newPassword), 12),
    // Revokes every other session; a fresh token is returned for this one.
    token_version: (admin.token_version || 0) + 1
  });

  res.json({ message: 'Password updated.', token: signToken(admin), admin: adminDto(admin) });
}

// ---- Administrator accounts (Super Admin only) ----

export async function listAdmins(_req, res) {
  const rows = await Admin.findAll({ order: [['role', 'DESC'], ['id', 'ASC']] });
  res.set('Cache-Control', 'no-store');
  res.json({
    data: rows.map((a) => ({
      ...adminDto(a),
      is_active: a.is_active,
      last_login_at: a.last_login_at,
      created_at: a.created_at
    }))
  });
}

export async function resetAdminPassword(req, res) {
  const target = await Admin.findByPk(req.params.id);
  if (!target) throw notFound('Administrator not found.');
  if (target.role === ROLES.SUPER_ADMIN && target.id !== req.admin.id) {
    throw badRequest('Another Super Admin password cannot be reset from here.');
  }
  const newPassword = String(req.body.new_password || '');
  if (newPassword.length < MIN_PASSWORD_LENGTH) {
    throw badRequest(`New password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
  }
  await target.update({
    password_hash: await bcrypt.hash(newPassword, 12),
    token_version: (target.token_version || 0) + 1
  });
  res.json({ message: `Password reset for ${target.name}. Their active sessions were signed out.` });
}

export async function setAdminActive(req, res) {
  const target = await Admin.findByPk(req.params.id);
  if (!target) throw notFound('Administrator not found.');
  if (target.role === ROLES.SUPER_ADMIN) throw badRequest('Super Admin accounts cannot be disabled.');
  const active = Boolean(req.body.is_active);
  await target.update({ is_active: active, token_version: (target.token_version || 0) + (active ? 0 : 1) });
  res.json({ message: active ? 'Account enabled.' : 'Account disabled and signed out.' });
}
