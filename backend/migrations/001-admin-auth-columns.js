import { DataTypes } from 'sequelize';
import { columnExists, tableExists } from './helpers.js';

// Adds username login, session revocation and account status to admins.
// Non-destructive: existing admins keep their email login and password.
export default {
  name: '001-admin-auth-columns',
  phase: 'schema',
  async up({ qi }) {
    if (!(await tableExists(qi, 'admins'))) return; // fresh install: sync() creates the full table

    if (!(await columnExists(qi, 'admins', 'username'))) {
      await qi.addColumn('admins', 'username', { type: DataTypes.STRING(160), allowNull: true, unique: true });
    }
    if (!(await columnExists(qi, 'admins', 'token_version'))) {
      await qi.addColumn('admins', 'token_version', { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 });
    }
    if (!(await columnExists(qi, 'admins', 'is_active'))) {
      await qi.addColumn('admins', 'is_active', { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true });
    }
    if (!(await columnExists(qi, 'admins', 'last_login_at'))) {
      await qi.addColumn('admins', 'last_login_at', { type: DataTypes.DATE, allowNull: true });
    }
    // Email becomes optional (an admin may sign in with a username only).
    await qi.changeColumn('admins', 'email', { type: DataTypes.STRING(160), allowNull: true });
  }
};
