import { Router } from 'express';
import { PERMISSIONS as P } from '../config/permissions.js';
import {
  createResource,
  deleteResource,
  getPublicSite,
  getSettings,
  listResource,
  reorderResource,
  updateResource,
  updateSettings
} from '../controllers/site-content.controller.js';
import { requireAdmin, requirePermission as perm } from '../middleware/auth.js';
import { uploadImages } from '../middleware/upload.js';
import { asyncHandler as h } from '../utils/async-handler.js';

const router = Router();
const superOnly = [h(requireAdmin), perm(P.SITE_CONTENT_MANAGE)];

// Public: About / Our Work / programme pages.
router.get('/site', h(getPublicSite));

// Super Admin: foundation information.
router.get('/admin/site/settings', ...superOnly, h(getSettings));
router.put('/admin/site/settings', ...superOnly, h(updateSettings));

// Super Admin: stats | timeline | programs | people | partners.
router.get('/admin/site/:resource', ...superOnly, h(listResource));
router.put('/admin/site/:resource/order', ...superOnly, h(reorderResource));
router.post('/admin/site/:resource', ...superOnly, uploadImages.array('images'), h(createResource));
router.put('/admin/site/:resource/:id', ...superOnly, uploadImages.array('images'), h(updateResource));
router.delete('/admin/site/:resource/:id', ...superOnly, h(deleteResource));

export default router;
