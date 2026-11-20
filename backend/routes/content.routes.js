import { Router } from 'express';
import {
  createContent,
  deleteContent,
  getAdminContent,
  getPublicContent,
  listAdminContent,
  listPublicContent,
  updateContent
} from '../controllers/content.controller.js';
import { requireAdmin } from '../middleware/auth.js';
import { uploadImages } from '../middleware/upload.js';
import { PERMISSIONS } from '../config/permissions.js';
import { asyncHandler } from '../utils/async-handler.js';

const router = Router();
const auth = asyncHandler(requireAdmin);
// Coarse gate: the caller must manage at least one content type. The
// controller then checks the specific type (articles vs moments).
const anyContent = (req, res, next) => {
  const perms = req.admin?.permissions || [];
  if (perms.includes(PERMISSIONS.ARTICLES_MANAGE) || perms.includes(PERMISSIONS.MOMENTS_MANAGE)) return next();
  return res.status(403).json({ message: 'You do not have permission to manage content.' });
};

router.get('/content', asyncHandler(listPublicContent));
router.get('/content/:idOrSlug', asyncHandler(getPublicContent));

router.get('/admin/content', auth, anyContent, asyncHandler(listAdminContent));
router.get('/admin/content/:id', auth, anyContent, asyncHandler(getAdminContent));
// The permission gate runs BEFORE multer, so unauthorised uploads are never read.
router.post('/admin/content', auth, anyContent, uploadImages.array('images'), asyncHandler(createContent));
router.put('/admin/content/:id', auth, anyContent, uploadImages.array('images'), asyncHandler(updateContent));
router.delete('/admin/content/:id', auth, anyContent, asyncHandler(deleteContent));

export default router;
