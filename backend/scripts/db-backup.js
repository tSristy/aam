// Usage: npm run db:backup  → writes db-backups/<db>-manual-<timestamp>.sql (or .json fallback)
import 'dotenv/config';
import { sequelize } from '../config/db.js';
import { backupDatabase } from '../utils/db-backup.js';

backupDatabase('manual')
  .then((file) => console.log(`Backup written to ${file}`))
  .catch((error) => {
    console.error('Backup failed:', error);
    process.exitCode = 1;
  })
  .finally(() => sequelize.close().catch(() => {}));
