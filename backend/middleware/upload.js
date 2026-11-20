import multer from 'multer';
import { optimizeImageBuffer } from '../utils/image-optimizer.js';

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_UPLOAD_MB = Number.parseInt(process.env.IMAGE_UPLOAD_MAX_MB || '15', 10) || 15;
const MAX_UPLOAD_BYTES = Math.min(Math.max(MAX_UPLOAD_MB, 1), 30) * 1024 * 1024;
export const MAX_IMAGES_PER_REQUEST = Math.min(
  Math.max(Number.parseInt(process.env.IMAGE_MAX_FILES || '20', 10) || 20, 1),
  50
);

export const INVALID_TYPE_MESSAGE = 'Only JPG, PNG and WEBP images are allowed.';

const fileFilter = (_req, file, cb) => {
  // The mimetype is client-supplied; the real content is verified again by
  // sharp when the image is decoded (utils/image-store.js).
  if (!ALLOWED_IMAGE_TYPES.has(file.mimetype)) {
    return cb(new Error(INVALID_TYPE_MESSAGE));
  }
  cb(null, true);
};

// Files are kept in memory only long enough to be validated and re-encoded,
// so an unprocessed original is never written to a public folder.
export const uploadImage = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1, fields: 60 }
});

export const uploadImages = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: { fileSize: MAX_UPLOAD_BYTES, files: MAX_IMAGES_PER_REQUEST, fields: 60 }
});

// Kept for the optimize-existing-images script and backwards compatibility.
export async function optimizeUploadedImage(req, _res, next) {
  if (!req.file) return next();
  try {
    const originalSize = req.file.size;
    const optimized = await optimizeImageBuffer(req.file.buffer, req.file.originalname);
    req.file = {
      ...req.file,
      buffer: undefined,
      filename: optimized.filename,
      path: optimized.path,
      mimetype: 'image/webp',
      size: optimized.size,
      optimized: true,
      original_size: originalSize,
      width: optimized.width,
      height: optimized.height
    };
    return next();
  } catch (error) {
    return next(error);
  }
}
