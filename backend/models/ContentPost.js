import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';
import { Admin } from './Admin.js';

// Articles and moments can be shown on these programme pages.
export const PLACEMENTS = Object.freeze(['healthcare', 'eye_operations', 'relief_welfare']);

export const ContentPost = sequelize.define(
  'ContentPost',
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    type: {
      type: DataTypes.ENUM('moment', 'news'),
      allowNull: false
    },
    // Legacy placement field. No longer edited; kept so existing data is not
    // lost. Migration 002 copied "top_headline" posts into is_top_news.
    display_section: {
      type: DataTypes.ENUM('default', 'top_headline', 'side_headline', 'feed_story'),
      allowNull: false,
      defaultValue: 'default'
    },
    is_top_news: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    is_featured: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    category: {
      type: DataTypes.STRING(120),
      allowNull: true
    },
    location: {
      type: DataTypes.STRING(160),
      allowNull: true
    },
    // Display year (derived from moment_date for new moments; free text for legacy rows).
    year: {
      type: DataTypes.STRING(40),
      allowNull: true
    },
    moment_date: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    source: {
      type: DataTypes.STRING(140),
      allowNull: true
    },
    // Legacy single tag. Tags now live in content_tags; this mirrors the first tag.
    tag: {
      type: DataTypes.STRING(80),
      allowNull: true
    },
    title: {
      type: DataTypes.STRING(220),
      allowNull: false
    },
    slug: {
      type: DataTypes.STRING(260),
      allowNull: false,
      unique: true
    },
    // Generated automatically from `content` (see utils/excerpt.js).
    excerpt: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    // Sanitized HTML.
    content: {
      type: DataTypes.TEXT('long'),
      allowNull: true
    },
    // Mirrors the first image in content_images (kept for SEO/legacy readers).
    cover_image: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('draft', 'published'),
      allowNull: false,
      defaultValue: 'published'
    },
    published_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    created_by: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true
    }
  },
  {
    tableName: 'content_posts',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      { fields: ['type', 'status', 'created_at'] },
      { fields: ['type', 'display_section', 'status'] },
      { fields: ['type', 'is_featured', 'status'] },
      { fields: ['slug'], unique: true }
    ]
  }
);

export const ContentImage = sequelize.define(
  'ContentImage',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    post_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    // Path relative to backend/uploads, e.g. "server/1700-ab12-photo.webp".
    file_path: { type: DataTypes.STRING(500), allowNull: false },
    original_name: { type: DataTypes.STRING(255), allowNull: true },
    // Where the file lived before migration (old upload path), if migrated.
    legacy_path: { type: DataTypes.STRING(500), allowNull: true },
    width: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    height: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    size_bytes: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    has_variants: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    sort_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    alt_text: { type: DataTypes.STRING(255), allowNull: true }
  },
  {
    tableName: 'content_images',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [{ fields: ['post_id', 'sort_order'] }]
  }
);

export const ContentTag = sequelize.define(
  'ContentTag',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    post_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    name: { type: DataTypes.STRING(80), allowNull: false }
  },
  {
    tableName: 'content_tags',
    timestamps: false,
    indexes: [
      { fields: ['post_id', 'name'], unique: true },
      { fields: ['name'] }
    ]
  }
);

export const ContentPlacement = sequelize.define(
  'ContentPlacement',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    post_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    placement: { type: DataTypes.ENUM(...PLACEMENTS), allowNull: false }
  },
  {
    tableName: 'content_placements',
    timestamps: false,
    indexes: [
      { fields: ['post_id', 'placement'], unique: true },
      { fields: ['placement'] }
    ]
  }
);

Admin.hasMany(ContentPost, { foreignKey: 'created_by', as: 'posts', onDelete: 'SET NULL' });
ContentPost.belongsTo(Admin, { foreignKey: 'created_by', as: 'admin' });

ContentPost.hasMany(ContentImage, { foreignKey: 'post_id', as: 'images', onDelete: 'CASCADE', hooks: true });
ContentImage.belongsTo(ContentPost, { foreignKey: 'post_id', as: 'post', onDelete: 'CASCADE' });

ContentPost.hasMany(ContentTag, { foreignKey: 'post_id', as: 'tags', onDelete: 'CASCADE', hooks: true });
ContentTag.belongsTo(ContentPost, { foreignKey: 'post_id', onDelete: 'CASCADE' });

ContentPost.hasMany(ContentPlacement, { foreignKey: 'post_id', as: 'placements', onDelete: 'CASCADE', hooks: true });
ContentPlacement.belongsTo(ContentPost, { foreignKey: 'post_id', onDelete: 'CASCADE' });
