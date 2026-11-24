import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';

// Content for the About, Our Work and programme pages. Everything here is
// edited by a Super Admin from the admin panel.

export const PROGRAM_KEYS = Object.freeze(['healthcare', 'eye_operations', 'relief_welfare']);
export const PEOPLE_GROUPS = Object.freeze(['founder', 'advisor', 'executive', 'volunteer']);
export const IMAGE_ENTITY_TYPES = Object.freeze(['timeline', 'program', 'person', 'partner']);

// MariaDB stores JSON as LONGTEXT and returns it as a string; MySQL returns
// parsed values. This getter makes both behave the same.
function jsonGetter(field) {
  return function get() {
    const raw = this.getDataValue(field);
    if (typeof raw !== 'string') return raw;
    try {
      return JSON.parse(raw);
    } catch {
      return raw;
    }
  };
}

const base = (tableName, indexes = []) => ({
  tableName,
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes
});

/**
 * A headline number ("35,000 patients treated").
 * Shown value = value + (auto_source = 'patients'
 *   ? patient records registered on/after auto_since : 0)
 * so online appointments are added on top of the historical total.
 */
export const ImpactStat = sequelize.define(
  'ImpactStat',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    stat_key: { type: DataTypes.STRING(60), allowNull: false, unique: true },
    label: { type: DataTypes.STRING(120), allowNull: false },
    value: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
    suffix: { type: DataTypes.STRING(10), allowNull: true },
    is_approx: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    auto_source: { type: DataTypes.ENUM('none', 'patients'), allowNull: false, defaultValue: 'none' },
    auto_since: { type: DataTypes.DATE, allowNull: true },
    program_key: { type: DataTypes.ENUM(...PROGRAM_KEYS), allowNull: true },
    // Shown in the big numbers row on Our Work (others only on programme pages).
    is_featured: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    sort_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 }
  },
  base('impact_stats', [{ fields: ['sort_order'] }])
);

export const TimelineEntry = sequelize.define(
  'TimelineEntry',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    year: { type: DataTypes.SMALLINT.UNSIGNED, allowNull: false },
    title: { type: DataTypes.STRING(200), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    numbers: { type: DataTypes.STRING(200), allowNull: true },
    location: { type: DataTypes.STRING(200), allowNull: true },
    program_key: { type: DataTypes.ENUM(...PROGRAM_KEYS), allowNull: true },
    // Milestones also appear on the About page.
    is_milestone: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    is_published: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    sort_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 }
  },
  base('timeline_entries', [{ fields: ['year'] }, { fields: ['program_key'] }])
);

export const Program = sequelize.define(
  'Program',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    program_key: { type: DataTypes.ENUM(...PROGRAM_KEYS), allowNull: false, unique: true },
    slug: { type: DataTypes.STRING(80), allowNull: false, unique: true },
    name: { type: DataTypes.STRING(120), allowNull: false },
    tagline: { type: DataTypes.STRING(220), allowNull: true },
    description: { type: DataTypes.TEXT, allowNull: true },
    start_year: { type: DataTypes.SMALLINT.UNSIGNED, allowNull: true },
    frequency: { type: DataTypes.STRING(120), allowNull: true },
    // JSON array of short step labels.
    steps: { type: DataTypes.JSON, allowNull: true, get: jsonGetter('steps') },
    partners_text: { type: DataTypes.STRING(500), allowNull: true },
    is_published: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    sort_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 }
  },
  base('programs')
);

export const Person = sequelize.define(
  'Person',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(160), allowNull: false },
    role: { type: DataTypes.STRING(160), allowNull: true },
    member_group: { type: DataTypes.ENUM(...PEOPLE_GROUPS), allowNull: false, defaultValue: 'executive' },
    bio: { type: DataTypes.STRING(300), allowNull: true },
    is_published: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    sort_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 }
  },
  base('people', [{ fields: ['member_group', 'sort_order'] }])
);

export const Partner = sequelize.define(
  'Partner',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(160), allowNull: false },
    contribution: { type: DataTypes.STRING(200), allowNull: true },
    website_url: { type: DataTypes.STRING(300), allowNull: true },
    is_published: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    sort_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 }
  },
  base('partners')
);

/** Key–value store for foundation-wide information (mission, contact, …). */
export const SiteSetting = sequelize.define(
  'SiteSetting',
  {
    setting_key: { type: DataTypes.STRING(60), primaryKey: true },
    value: { type: DataTypes.JSON, allowNull: true, get: jsonGetter('value') }
  },
  base('site_settings')
);

/** Images attached to timeline entries, programmes, people and partners. */
export const EntityImage = sequelize.define(
  'EntityImage',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    entity_type: { type: DataTypes.ENUM(...IMAGE_ENTITY_TYPES), allowNull: false },
    entity_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    file_path: { type: DataTypes.STRING(500), allowNull: false },
    original_name: { type: DataTypes.STRING(255), allowNull: true },
    width: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    height: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    size_bytes: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    has_variants: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    sort_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 }
  },
  base('entity_images', [{ fields: ['entity_type', 'entity_id', 'sort_order'] }])
);
