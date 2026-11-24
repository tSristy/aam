import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';
import { backupDatabase } from '../utils/db-backup.js';
import m001 from './001-admin-auth-columns.js';
import m002 from './002-content-post-columns.js';
import m003 from './003-backfill-content.js';
import m004 from './004-seed-events.js';
import m005 from './005-program-placements.js';
import m006 from './006-seed-site-content.js';

// Ordered list. Never edit or reorder a migration that has shipped; add a new one.
// phase "schema": runs BEFORE sequelize.sync() (alters existing tables)
// phase "data":   runs AFTER sequelize.sync() (new tables exist)
export const MIGRATIONS = [m001, m002, m003, m004, m005, m006];

async function ensureMigrationsTable() {
  const qi = sequelize.getQueryInterface();
  const tables = (await qi.showAllTables()).map(String);
  if (tables.includes('schema_migrations')) return;
  await qi.createTable('schema_migrations', {
    name: { type: DataTypes.STRING(190), primaryKey: true },
    applied_at: { type: DataTypes.DATE, allowNull: false }
  });
}

async function appliedNames() {
  const [rows] = await sequelize.query('SELECT name FROM schema_migrations');
  return new Set(rows.map((row) => row.name));
}

export async function pendingMigrations(phase) {
  await ensureMigrationsTable();
  const applied = await appliedNames();
  return MIGRATIONS.filter((m) => (!phase || m.phase === phase) && !applied.has(m.name));
}

let backupTaken = false;

export async function runMigrations(phase, { backup = true, log = console.log } = {}) {
  const pending = await pendingMigrations(phase);
  if (!pending.length) return [];

  const qi = sequelize.getQueryInterface();
  const tables = (await qi.showAllTables()).map(String);
  const hasExistingData = tables.some((t) => t === 'content_posts' || t === 'admins');

  if (backup && hasExistingData && !backupTaken && process.env.DB_BACKUP_BEFORE_MIGRATE !== 'false') {
    const file = await backupDatabase('pre-migration');
    backupTaken = true;
    log(`Database backup written to ${file}`);
  }

  const done = [];
  for (const migration of pending) {
    log(`Running migration ${migration.name} ...`);
    await migration.up({ sequelize, qi, log });
    await sequelize.query('INSERT INTO schema_migrations (name, applied_at) VALUES (?, NOW())', {
      replacements: [migration.name]
    });
    done.push(migration.name);
  }
  return done;
}

