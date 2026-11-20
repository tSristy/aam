import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import sharp from 'sharp';
import { IMAGE_SETTINGS } from './image-optimizer.js';
import {
  RESPONSIVE_WIDTHS,
  SERVER_STORAGE_DIR,
  SERVER_STORAGE_SUBDIR,
  absolutePath,
  relativeUploadUrl,
  variantPath
} from '../config/storage.js';

function safeBaseName(originalName = 'image') {
  const ext = path.extname(originalName);
  return (
    path
      .basename(originalName, ext)
      .normalize('NFKD')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'image'
  );
}

function invalid(message, cause) {
  const error = new Error(message);
  error.code = 'IMAGE_OPTIMIZATION_FAILED';
  if (cause) error.cause = cause;
  return error;
}

async function writeAtomic(target, buffer) {
  const temp = `${target}.tmp`;
  await fs.writeFile(temp, buffer);
  await fs.rename(temp, target);
}

function encoder(pipeline) {
  return pipeline.webp({
    quality: IMAGE_SETTINGS.webpQuality,
    alphaQuality: Math.max(IMAGE_SETTINGS.webpQuality, 90),
    effort: 4,
    smartSubsample: true
  });
}

/**
 * Validates, compresses and stores an image in uploads/server/ as WebP, plus
 * 480w and 960w responsive variants (only when the source is wider).
 * Returns metadata with `file_path` relative to the uploads root.
 */
export async function storeImage(buffer, originalName = 'image') {
  if (!Buffer.isBuffer(buffer) || !buffer.length) throw invalid('Uploaded image is empty or invalid.');

  const options = { failOn: 'error', limitInputPixels: IMAGE_SETTINGS.maxInputPixels };
  let meta;
  try {
    meta = await sharp(buffer, options).metadata();
  } catch (error) {
    throw invalid('The uploaded file is not a valid image.', error);
  }
  if (!meta.width || !meta.height || !['jpeg', 'png', 'webp'].includes(meta.format)) {
    throw invalid('Only JPG, PNG and WEBP images are allowed.');
  }

  await fs.mkdir(SERVER_STORAGE_DIR, { recursive: true });
  const name = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}-${safeBaseName(originalName)}.webp`;
  const filePath = `${SERVER_STORAGE_SUBDIR}/${name}`;
  const written = [];

  try {
    const { data, info } = await encoder(
      sharp(buffer, options)
        .rotate()
        .resize({
          width: IMAGE_SETTINGS.maxWidth,
          height: IMAGE_SETTINGS.maxHeight,
          fit: 'inside',
          withoutEnlargement: true
        })
    ).toBuffer({ resolveWithObject: true });

    const full = absolutePath(filePath);
    await writeAtomic(full, data);
    written.push(full);

    for (const width of RESPONSIVE_WIDTHS) {
      // Always write variants so URLs are predictable; small sources are not enlarged.
      const { data: variant } = await encoder(
        sharp(buffer, options).rotate().resize({ width, withoutEnlargement: true })
      ).toBuffer({ resolveWithObject: true });
      const target = absolutePath(variantPath(filePath, width));
      await writeAtomic(target, variant);
      written.push(target);
    }

    return {
      file_path: filePath,
      original_name: String(originalName).slice(0, 255),
      width: info.width || null,
      height: info.height || null,
      size_bytes: data.length,
      has_variants: true
    };
  } catch (error) {
    await Promise.all(written.map((file) => fs.rm(file, { force: true }).catch(() => {})));
    if (error.code === 'IMAGE_OPTIMIZATION_FAILED') throw error;
    throw invalid('Image could not be processed. Please upload a valid JPG, PNG or WEBP image.', error);
  }
}

/** Removes an image and its variants. Never throws. */
export async function removeStoredImage(filePath, hasVariants = true) {
  if (!filePath) return;
  const targets = [filePath];
  if (hasVariants) RESPONSIVE_WIDTHS.forEach((w) => targets.push(variantPath(filePath, w)));
  await Promise.all(
    targets.map(async (target) => {
      try {
        await fs.rm(absolutePath(target), { force: true });
      } catch (error) {
        console.error(`Failed to remove upload ${target}:`, error.message);
      }
    })
  );
}

/** Public representation of an image row (content_images / site_images). */
export function imageDto(row) {
  if (!row) return null;
  const data = row.toJSON ? row.toJSON() : row;
  const url = relativeUploadUrl(data.file_path);
  const srcset = data.has_variants
    ? [
        ...RESPONSIVE_WIDTHS.filter((w) => !data.width || w < data.width).map(
          (w) => `${relativeUploadUrl(variantPath(data.file_path, w))} ${w}w`
        ),
        `${url} ${data.width || 1920}w`
      ].join(', ')
    : null;

  return {
    id: data.id,
    url,
    thumb_url: data.has_variants ? relativeUploadUrl(variantPath(data.file_path, 480)) : url,
    srcset,
    width: data.width,
    height: data.height,
    sort_order: data.sort_order,
    alt_text: data.alt_text || null
  };
}
