import { Router } from 'express';
import {
  changePassword,
  listAdmins,
  login,
  logout,
  me,
  resetAdminPassword,
  setAdminActive
} from '../controllers/auth.controller.js';
import { PERMISSIONS } from '../config/permissions.js';
import { requireAdmin, requirePermission } from '../middleware/auth.js';
import { rateLimit } from '../middleware/rate-limit.js';
import { asyncHandler } from '../utils/async-handler.js';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.LOGIN_RATE_LIMIT || 10),
  keyPrefix: 'login',
  message: 'Too many sign-in attempts. Please wait 15 minutes and try again.'
});

router.post('/login', loginLimiter, asyncHandler(login));
router.get('/me', asyncHandler(requireAdmin), asyncHandler(me));
router.post('/logout', asyncHandler(requireAdmin), asyncHandler(logout));
router.post(
  '/change-password',
  asyncHandler(requireAdmin),
  requirePermission(PERMISSIONS.ACCOUNT_PASSWORD),
  asyncHandler(changePassword)
);

// Administrator accounts (Super Admin only).
router.get('/admins', asyncHandler(requireAdmin), requirePermission(PERMISSIONS.ADMINS_MANAGE), asyncHandler(listAdmins));
router.put(
  '/admins/:id/password',
  asyncHandler(requireAdmin),
  requirePermission(PERMISSIONS.ADMINS_MANAGE),
  asyncHandler(resetAdminPassword)
);
router.put(
  '/admins/:id/active',
  asyncHandler(requireAdmin),
  requirePermission(PERMISSIONS.ADMINS_MANAGE),
  asyncHandler(setAdminActive)
);

export default router;
