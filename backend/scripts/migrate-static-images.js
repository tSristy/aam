// Moves the content photos that were bundled in the frontend
// (frontend/src/img/Embaded/*) into backend storage (uploads/server/) and
// registers them as managed site images (table site_images).
//
//   npm run images:migrate-static              → migrate slots that are still empty
//   npm run images:migrate-static -- --force   → replace slots that already have images
//   FRONTEND_IMG_DIR=/path/to/frontend/src/img npm run images:migrate-static
//
// Idempotent and non-destructive: the frontend files are NOT deleted, and the
// website falls back to them until the slot has an image. A JSON report with
// the original → new mapping is written to reports/.
import 'dotenv/config';
import fs from 'fs/promises';
import path from 'path';
import { SITE_IMAGE_SLOTS } from '../config/siteImageSlots.js';
import { relativeUploadUrl } from '../config/storage.js';
import { SiteImage, initDatabase, sequelize } from '../models/index.js';
import { removeStoredImage, storeImage } from '../utils/image-store.js';

const force = process.argv.includes('--force');
const imgDir = path.resolve(process.env.FRONTEND_IMG_DIR || path.join(process.cwd(), '..', 'frontend', 'src', 'img'));

async function main() {
  await initDatabase();
  console.log(`Reading frontend images from ${imgDir}\n`);

  const report = [];
  for (const slot of SITE_IMAGE_SLOTS) {
    const existing = await SiteImage.findAll({ where: { slot: slot.key } });
    if (existing.length && !force) {
      console.log(`[skip] ${slot.key}: already has ${existing.length} image(s)`);
      continue;
    }

    const created = [];
    for (let i = 0; i < slot.legacy.length; i += 1) {
      const relative = slot.legacy[i];
      const source = path.join(imgDir, relative);
      let buffer;
      try {
        buffer = await fs.readFile(source);
      } catch {
        console.warn(`[missing] ${slot.key}: ${relative}`);
        continue;
      }
      const stored = await storeImage(buffer, path.basename(relative));
      created.push({ ...stored, legacy_path: `frontend/src/img/${relative}`, sort_order: i, originalBytes: buffer.length });
    }
    if (!created.length) continue;

    await sequelize.transaction(async (transaction) => {
      if (existing.length) await SiteImage.destroy({ where: { slot: slot.key }, transaction });
      await SiteImage.bulkCreate(
        created.map(({ originalBytes, ...row }) => ({ ...row, slot: slot.key })),
        { transaction }
      );
    });
    await Promise.all(existing.map((row) => removeStoredImage(row.file_path, row.has_variants)));

    for (const row of created) {
      report.push({
        image_filename: path.basename(row.legacy_path),
        current_location: row.legacy_path,
        display_location: `${slot.page} — ${slot.label}`,
        slot: slot.key,
        image_type: slot.key.includes('banner') ? 'banner' : slot.multiple ? 'gallery' : 'content',
        new_location: `backend/uploads/${row.file_path}`,
        new_url: relativeUploadUrl(row.file_path),
        original_bytes: row.originalBytes,
        optimized_bytes: row.size_bytes
      });
      console.log(
        `[ok] ${slot.key}: ${row.legacy_path} (${(row.originalBytes / 1048576).toFixed(1)} MB) -> uploads/${row.file_path} (${Math.round(row.size_bytes / 1024)} KB)`
      );
    }
  }

  if (report.length) {
    const dir = path.join(process.cwd(), 'reports');
    await fs.mkdir(dir, { recursive: true });
    const file = path.join(dir, `image-migration-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
    await fs.writeFile(file, JSON.stringify(report, null, 2));
    console.log(`\nMigrated ${report.length} image(s). Mapping written to ${file}`);
  } else {
    console.log('\nNothing to migrate.');
  }
}

main()
  .catch((error) => {
    console.error('Static image migration failed:', error);
    process.exitCode = 1;
  })
  .finally(() => sequelize.close().catch(() => {}));
