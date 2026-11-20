import fs from 'fs/promises';
import path from 'path';
import { UPLOAD_ROOT } from '../config/storage.js';
import { storeImage } from '../utils/image-store.js';
import { generateExcerpt, looksLikeHtml, plainTextToHtml } from '../utils/html.js';

// Moves existing posts onto the new structure without losing anything:
//  - top_headline posts become Top News
//  - published_at is filled from created_at (ordering by publication date)
//  - the single legacy tag is copied into content_tags
//  - a body-less post keeps its old short description as its body
//  - excerpts are regenerated from the body
//  - each legacy cover image is copied into uploads/server/ (with responsive
//    variants) and registered in content_images. The ORIGINAL file is left in
//    uploads/ so previously shared URLs keep working; legacy_path records it.
export default {
  name: '003-backfill-content',
  phase: 'data',
  async up({ sequelize, log }) {
    const [posts] = await sequelize.query(
      'SELECT id, display_section, tag, excerpt, content, cover_image, created_at FROM content_posts'
    );

    for (const post of posts) {
      let content = post.content;
      if (!content && post.excerpt) content = plainTextToHtml(post.excerpt);
      else if (content && !looksLikeHtml(content)) content = plainTextToHtml(content);

      await sequelize.query(
        `UPDATE content_posts
            SET is_top_news = IF(display_section = 'top_headline', 1, is_top_news),
                published_at = COALESCE(published_at, created_at),
                content = ?,
                excerpt = ?
          WHERE id = ?`,
        { replacements: [content || null, generateExcerpt(content) || post.excerpt || null, post.id] }
      );

      if (post.tag) {
        await sequelize.query('INSERT IGNORE INTO content_tags (post_id, name) VALUES (?, ?)', {
          replacements: [post.id, String(post.tag).slice(0, 80)]
        });
      }

      if (!post.cover_image) continue;
      const [[existing]] = await sequelize.query('SELECT COUNT(*) AS n FROM content_images WHERE post_id = ?', {
        replacements: [post.id]
      });
      if (Number(existing.n) > 0) continue;

      const legacyFile = String(post.cover_image);
      const source = path.resolve(UPLOAD_ROOT, legacyFile);
      if (!source.startsWith(UPLOAD_ROOT + path.sep)) continue;

      let buffer;
      try {
        buffer = await fs.readFile(source);
      } catch {
        log(`  [missing] post #${post.id}: uploads/${legacyFile} not found — left unchanged`);
        continue;
      }

      try {
        const stored = await storeImage(buffer, legacyFile);
        await sequelize.query(
          `INSERT INTO content_images
             (post_id, file_path, original_name, legacy_path, width, height, size_bytes, has_variants, sort_order, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, 1, 0, NOW(), NOW())`,
          {
            replacements: [post.id, stored.file_path, legacyFile, `uploads/${legacyFile}`, stored.width, stored.height, stored.size_bytes]
          }
        );
        await sequelize.query('UPDATE content_posts SET cover_image = ? WHERE id = ?', {
          replacements: [stored.file_path, post.id]
        });
        log(`  [image] post #${post.id}: uploads/${legacyFile} -> uploads/${stored.file_path}`);
      } catch (error) {
        log(`  [failed] post #${post.id}: ${error.message} — left unchanged`);
      }
    }
  }
};
