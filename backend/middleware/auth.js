import jwt from 'jsonwebtoken';
import { hasPermission, permissionsFor } from '../config/permissions.js';
import { Admin } from '../models/Admin.js';

export const TOKEN_TTL = process.env.JWT_EXPIRES_IN || '12h';

export function signToken(admin) {
  return jwt.sign(
    { sub: admin.id, role: admin.role, tv: admin.token_version || 0 },
    process.env.JWT_SECRET,
    { expiresIn: TOKEN_TTL }
  );
}

export function adminDto(admin) {
  return {
    id: admin.id,
    name: admin.name,
    username: admin.username || null,
    email: admin.email || null,
    role: admin.role,
    permissions: permissionsFor(admin.role)
  };
}

/**
 * Verifies the Bearer token AND re-loads the admin from the database on every
 * request, so a deleted/disabled account, a role change or a password change
 * (token_version bump) takes effect immediately instead of when the token expires.
 */
export async function requireAdmin(req, res, next) {
  if (!process.env.JWT_SECRET) {
    return res.status(500).json({ message: 'Server authentication is not configured.' });
  }

  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : null;
  if (!token) return res.status(401).json({ message: 'Authentication required.' });

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return res.status(401).json({ message: 'Your session has expired. Please sign in again.' });
  }

  try {
    // Tokens issued by the previous version carried { id } instead of { sub }.
    const adminId = payload.sub ?? payload.id;
    const admin = adminId ? await Admin.findByPk(adminId) : null;
    if (!admin || !admin.is_active || (payload.tv ?? 0) !== (admin.token_version || 0)) {
      return res.status(401).json({ message: 'Your session is no longer valid. Please sign in again.' });
    }
    req.admin = adminDto(admin);
    req.adminRecord = admin;
    return next();
  } catch (error) {
    return next(error);
  }
}

/** Requires every listed permission. Use after requireAdmin. */
export function requirePermission(...permissions) {
  return (req, res, next) => {
    const role = req.admin?.role;
    if (!role) return res.status(401).json({ message: 'Authentication required.' });
    if (!permissions.every((permission) => hasPermission(role, permission))) {
      return res.status(403).json({ message: 'You do not have permission to perform this action.' });
    }
    return next();
  };
}

export function can(req, permission) {
  return hasPermission(req.admin?.role, permission);
}
