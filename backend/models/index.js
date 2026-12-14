import bcrypt from 'bcryptjs';
import { ensureDatabase, ensureUtf8mb4Tables, sequelize } from '../config/db.js';
import { runMigrations } from '../migrations/runner.js';
import { Admin } from './Admin.js';
import { ContentImage, ContentPlacement, ContentPost, ContentTag, PLACEMENTS } from './ContentPost.js';
import { ContactMessage, EVENT_KEYS, Event, MESSAGE_TOPICS, Patient, SiteImage, Volunteer } from './Records.js';
import { EntityImage, ImpactStat, Partner, Person, Program, SiteSetting, TimelineEntry } from './SiteContent.js';

export {
  sequelize,
  Admin,
  ContentPost,
  ContentImage,
  ContentTag,
  ContentPlacement,
  PLACEMENTS,
  Patient,
  Volunteer,
  Event,
  EVENT_KEYS,
  SiteImage,
  ContactMessage,
  MESSAGE_TOPICS,
  ImpactStat,
  TimelineEntry,
  Program,
  Person,
  Partner,
  SiteSetting,
  EntityImage
};

async function ensureInitialAdmin() {
  const totalAdmins = await Admin.count();
  if (totalAdmins > 0) return;

  const adminEmail = process.env.DEFAULT_ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.DEFAULT_ADMIN_PASSWORD;
  const adminName = process.env.DEFAULT_ADMIN_NAME?.trim() || 'AAMF Admin';

  if (!adminEmail || !adminPassword) {
    console.warn(
      'No admin account exists. Run "npm run seed:admins" (see README) or set DEFAULT_ADMIN_EMAIL and DEFAULT_ADMIN_PASSWORD in .env and restart once.'
    );
    return;
  }

  if (adminPassword.length < 8) {
    throw new Error('DEFAULT_ADMIN_PASSWORD must be at least 8 characters.');
  }

  await Admin.create({
    name: adminName,
    email: adminEmail,
    password_hash: await bcrypt.hash(adminPassword, 12),
    role: 'super_admin'
  });

  console.log(`Initial admin created: ${adminEmail}`);
}

/**
 * Start-up sequence:
 *  1. create the database if needed, convert old tables to utf8mb4
 *  2. schema migrations (ALTER existing tables, additive only)
 *  3. sync(): create tables that do not exist yet (never alters)
 *  4. data migrations (back-fill new tables)
 * A backup is written before the first pending migration runs.
 */
export async function initDatabase({ migrate = process.env.DB_AUTO_MIGRATE !== 'false' } = {}) {
  await ensureDatabase();
  await sequelize.authenticate();

  await ensureUtf8mb4Tables(
    Object.values(sequelize.models).map((model) => model.getTableName()).map(String)
  );

  if (migrate) await runMigrations('schema');

  // ALTER-sync is opt-in only (DB_SYNC_ALTER=true): schema changes are made by migrations.
  await sequelize.sync(process.env.DB_SYNC_ALTER === 'true' ? { alter: true } : {});

  if (migrate) await runMigrations('data');

  await ensureInitialAdmin();
}
