import { spawn } from 'child_process';
import fs from 'fs';
import fsp from 'fs/promises';
import path from 'path';
import { sequelize } from '../config/db.js';

const BACKUP_DIR = path.join(process.cwd(), 'db-backups');

function timestamp() {
  return new Date().toISOString().replace(/[:.]/g, '-');
}

function runMysqldump(outFile) {
  return new Promise((resolve) => {
    const args = [
      '--single-transaction',
      '--routines',
      '--default-character-set=utf8mb4',
      '-h',
      process.env.DB_HOST || 'localhost',
      '-u',
      process.env.DB_USER || 'root',
      process.env.DB_NAME || 'aamf_cms'
    ];
    if (process.env.DB_PORT) args.push('-P', process.env.DB_PORT);

    let child;
    try {
      child = spawn(process.env.MYSQLDUMP_PATH || 'mysqldump', args, {
        // Password goes through the environment, never the command line.
        env: { ...process.env, MYSQL_PWD: process.env.DB_PASSWORD || '' }
      });
    } catch {
      return resolve(false);
    }

    const out = fs.createWriteStream(outFile);
    child.stdout.pipe(out);
    child.on('error', () => resolve(false));
    child.on('close', (code) => {
      out.close();
      resolve(code === 0);
    });
  });
}

// Pure-Node fallback: every row of every table as JSON. Not a restorable SQL
// dump, but it guarantees no data is lost if mysqldump is not installed.
async function jsonBackup(outFile) {
  const [tables] = await sequelize.query('SHOW TABLES');
  const result = {};
  for (const row of tables) {
    const table = Object.values(row)[0];
    const [rows] = await sequelize.query(`SELECT * FROM \`${table}\``);
    result[table] = rows;
  }
  await fsp.writeFile(outFile, JSON.stringify(result, null, 2));
}

export async function backupDatabase(reason = 'manual') {
  await fsp.mkdir(BACKUP_DIR, { recursive: true });
  const base = path.join(BACKUP_DIR, `${process.env.DB_NAME || 'aamf_cms'}-${reason}-${timestamp()}`);

  const sqlFile = `${base}.sql`;
  if (await runMysqldump(sqlFile)) {
    const { size } = await fsp.stat(sqlFile);
    if (size > 0) return sqlFile;
  }
  await fsp.rm(sqlFile, { force: true });

  const jsonFile = `${base}.json`;
  await jsonBackup(jsonFile);
  return jsonFile;
}
