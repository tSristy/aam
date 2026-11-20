import { DataTypes } from 'sequelize';
import { columnExists, tableExists } from './helpers.js';

// Adds Top News, moment date and publication date columns. Additive only:
// display_section, tag, excerpt and cover_image are kept.
export default {
  name: '002-content-post-columns',
  phase: 'schema',
  async up({ qi }) {
    if (!(await tableExists(qi, 'content_posts'))) return;

    if (!(await columnExists(qi, 'content_posts', 'is_top_news'))) {
      await qi.addColumn('content_posts', 'is_top_news', { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false });
    }
    if (!(await columnExists(qi, 'content_posts', 'moment_date'))) {
      await qi.addColumn('content_posts', 'moment_date', { type: DataTypes.DATEONLY, allowNull: true });
    }
    if (!(await columnExists(qi, 'content_posts', 'published_at'))) {
      await qi.addColumn('content_posts', 'published_at', { type: DataTypes.DATE, allowNull: true });
    }
    await qi.addIndex('content_posts', ['type', 'status', 'published_at'], { name: 'content_posts_type_status_published_at' }).catch(() => {});
    await qi.addIndex('content_posts', ['type', 'is_top_news', 'status'], { name: 'content_posts_type_is_top_news_status' }).catch(() => {});
  }
};
