import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';
import { Admin } from './Admin.js';

// One row per appointment submission. A person who visits several times gets
// several rows: mobile number, name etc. are deliberately NOT unique and rows
// are never merged or upserted. The auto-increment id is the Patient ID.
export const Patient = sequelize.define(
  'Patient',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(120), allowNull: false },
    mobile: { type: DataTypes.STRING(20), allowNull: false },
    address: { type: DataTypes.STRING(500), allowNull: false },
    age: { type: DataTypes.SMALLINT.UNSIGNED, allowNull: false },
    department: { type: DataTypes.STRING(120), allowNull: false },
    // Set by the server when the row is created (UTC). Never taken from the client.
    registered_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    source: { type: DataTypes.ENUM('website', 'admin'), allowNull: false, defaultValue: 'website' },
    created_by: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true }
  },
  {
    tableName: 'patients',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      { fields: ['mobile'] },
      { fields: ['name'] },
      { fields: ['department', 'registered_at'] },
      { fields: ['registered_at'] }
    ]
  }
);

export const Volunteer = sequelize.define(
  'Volunteer',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(120), allowNull: false },
    phone: { type: DataTypes.STRING(20), allowNull: false },
    nid: { type: DataTypes.STRING(20), allowNull: false },
    // Relative to backend/uploads (server/…).
    photo_path: { type: DataTypes.STRING(500), allowNull: true },
    status: {
      type: DataTypes.ENUM('new', 'contacted', 'active', 'inactive'),
      allowNull: false,
      defaultValue: 'new'
    },
    notes: { type: DataTypes.TEXT, allowNull: true }
  },
  {
    tableName: 'volunteers',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [{ fields: ['phone'] }, { fields: ['name'] }, { fields: ['status'] }, { fields: ['created_at'] }]
  }
);

export const EVENT_KEYS = Object.freeze(['join_program', 'winter_clothing', 'flood_relief']);

export const Event = sequelize.define(
  'Event',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    event_key: { type: DataTypes.ENUM(...EVENT_KEYS), allowNull: false, unique: true },
    title: { type: DataTypes.STRING(200), allowNull: false },
    // Only meaningful when date_mode = 'manual'.
    event_date: { type: DataTypes.DATEONLY, allowNull: true },
    // 'auto'  = first Friday of the current month (join_program only),
    // 'manual'= event_date was set by an administrator and always wins,
    // 'none'  = no date announced yet.
    date_mode: { type: DataTypes.ENUM('auto', 'manual', 'none'), allowNull: false, defaultValue: 'none' },
    location: { type: DataTypes.STRING(200), allowNull: true },
    updated_by: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true }
  },
  {
    tableName: 'events',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  }
);

export const SiteImage = sequelize.define(
  'SiteImage',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    slot: { type: DataTypes.STRING(80), allowNull: false },
    file_path: { type: DataTypes.STRING(500), allowNull: false },
    original_name: { type: DataTypes.STRING(255), allowNull: true },
    // Original frontend location for migrated images (e.g. frontend/src/img/Embaded/5.jpg).
    legacy_path: { type: DataTypes.STRING(500), allowNull: true },
    width: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    height: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    size_bytes: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    has_variants: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    sort_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    alt_text: { type: DataTypes.STRING(255), allowNull: true }
  },
  {
    tableName: 'site_images',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [{ fields: ['slot', 'sort_order'] }]
  }
);

Admin.hasMany(Patient, { foreignKey: 'created_by', as: 'createdPatients', onDelete: 'SET NULL' });
Patient.belongsTo(Admin, { foreignKey: 'created_by', as: 'creator', onDelete: 'SET NULL' });
Admin.hasMany(Event, { foreignKey: 'updated_by', as: 'updatedEvents', onDelete: 'SET NULL' });
Event.belongsTo(Admin, { foreignKey: 'updated_by', as: 'editor', onDelete: 'SET NULL' });

// Messages sent from the public Contact page. Read in the admin panel
// (Messages); nothing is emailed.
export const MESSAGE_TOPICS = Object.freeze([
  'General inquiry',
  'Healthcare and medicine',
  'Free eye operations',
  'Relief and welfare',
  'Partnership or donation'
]);

export const ContactMessage = sequelize.define(
  'ContactMessage',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(120), allowNull: false },
    phone: { type: DataTypes.STRING(20), allowNull: true },
    email: { type: DataTypes.STRING(190), allowNull: true },
    topic: { type: DataTypes.STRING(60), allowNull: false },
    message: { type: DataTypes.TEXT, allowNull: false },
    is_read: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false }
  },
  {
    tableName: 'contact_messages',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [{ fields: ['is_read', 'created_at'] }, { fields: ['created_at'] }]
  }
);
