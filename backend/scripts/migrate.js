// Usage: npm run migrate            → backup, then apply pending migrations
//        npm run migrate -- --status → list applied / pending migrations
import 'dotenv/config';
import { sequelize } from '../config/db.js';
import { MIGRATIONS, pendingMigrations } from '../migrations/runner.js';
import { initDatabase } from '../models/index.js';

async function main() {
  if (process.argv.includes('--status')) {
    await sequelize.authenticate();
    const pending = new Set((await pendingMigrations()).map((m) => m.name));
    for (const m of MIGRATIONS) console.log(`${pending.has(m.name) ? '[pending]' : '[applied]'} ${m.name} (${m.phase})`);
    return;
  }
  await initDatabase({ migrate: true });
  console.log('Database is up to date.');
}

main()
  .catch((error) => {
    console.error('Migration failed:', error);
    process.exitCode = 1;
  })
  .finally(() => sequelize.close().catch(() => {}));
