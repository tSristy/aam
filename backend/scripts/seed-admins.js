// Creates or updates the two initial administrator accounts.
//
// Credentials are read from environment variables (never from source code):
//   SEED_SUPER_ADMIN_USERNAME   SEED_SUPER_ADMIN_PASSWORD   [SEED_SUPER_ADMIN_NAME]
//   SEED_ADMIN_USERNAME         SEED_ADMIN_PASSWORD         [SEED_ADMIN_NAME]
//
// Run once:   npm run seed:admins
// Then remove the SEED_* passwords from .env (or the shell) again.
// Existing accounts with the same username are NOT overwritten unless you pass
// --reset-passwords.
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { Op } from 'sequelize';
import { MIN_PASSWORD_LENGTH } from '../controllers/auth.controller.js';
import { Admin, initDatabase, sequelize } from '../models/index.js';

const resetPasswords = process.argv.includes('--reset-passwords');

const accounts = [
  {
    role: 'super_admin',
    username: process.env.SEED_SUPER_ADMIN_USERNAME,
    password: process.env.SEED_SUPER_ADMIN_PASSWORD,
    name: process.env.SEED_SUPER_ADMIN_NAME || 'Super Admin'
  },
  {
    role: 'admin',
    username: process.env.SEED_ADMIN_USERNAME,
    password: process.env.SEED_ADMIN_PASSWORD,
    name: process.env.SEED_ADMIN_NAME || 'Admin'
  }
];

async function main() {
  await initDatabase();

  for (const account of accounts) {
    const label = account.role === 'super_admin' ? 'Super Admin' : 'Admin';
    if (!account.username || !account.password) {
      console.warn(`[skip] ${label}: set SEED_${account.role === 'super_admin' ? 'SUPER_ADMIN' : 'ADMIN'}_USERNAME and _PASSWORD.`);
      continue;
    }
    if (account.password.length < MIN_PASSWORD_LENGTH) {
      throw new Error(`${label} password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
    }

    const username = account.username.trim().toLowerCase();
    const existing = await Admin.findOne({ where: { [Op.or]: [{ username }, { email: username }] } });

    if (existing) {
      const updates = { role: account.role, username, is_active: true };
      if (resetPasswords) {
        updates.password_hash = await bcrypt.hash(account.password, 12);
        updates.token_version = (existing.token_version || 0) + 1;
      }
      await existing.update(updates);
      console.log(`[ok] ${label} "${username}" already exists — role confirmed${resetPasswords ? ', password reset' : ''}.`);
      continue;
    }

    await Admin.create({
      name: account.name,
      username,
      email: null,
      password_hash: await bcrypt.hash(account.password, 12),
      role: account.role
    });
    console.log(`[created] ${label} "${username}".`);
  }

  console.log('\nDone. Remove the SEED_*_PASSWORD values from your environment now, and ask both administrators to change their password from Settings after the first sign-in.');
}

main()
  .catch((error) => {
    console.error('Seeding failed:', error.message);
    process.exitCode = 1;
  })
  .finally(() => sequelize.close().catch(() => {}));
