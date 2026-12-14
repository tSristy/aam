// Central role → permission map. Every protected route checks a permission
// from this list (see middleware/auth.js), so the API enforces the same rules
// the admin panel shows. The frontend receives the resolved list from
// GET /api/auth/me and only uses it to hide things — it is never trusted.

export const ROLES = Object.freeze({
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin'
});

export const PERMISSIONS = Object.freeze({
  DASHBOARD_VIEW: 'dashboard.view',

  PATIENTS_VIEW: 'patients.view',
  PATIENTS_CREATE: 'patients.create',
  PATIENTS_UPDATE: 'patients.update',
  PATIENTS_DELETE: 'patients.delete',

  VOLUNTEERS_MANAGE: 'volunteers.manage',

  EVENTS_VIEW: 'events.view',
  EVENTS_EDIT_DATE: 'events.edit_date',
  EVENTS_EDIT_TITLE: 'events.edit_title',
  EVENTS_EDIT_LOCATION: 'events.edit_location',

  ARTICLES_MANAGE: 'articles.manage',
  MOMENTS_MANAGE: 'moments.manage',
  IMAGES_MANAGE: 'images.manage',
  SITE_CONTENT_MANAGE: 'site_content.manage',
  MESSAGES_MANAGE: 'messages.manage',

  ADMINS_MANAGE: 'admins.manage',
  ACCOUNT_PASSWORD: 'account.password'
});

const P = PERMISSIONS;

const ROLE_PERMISSIONS = {
  [ROLES.SUPER_ADMIN]: Object.values(P),
  [ROLES.ADMIN]: [
    P.DASHBOARD_VIEW,
    P.PATIENTS_VIEW,
    P.PATIENTS_CREATE,
    P.PATIENTS_UPDATE,
    P.PATIENTS_DELETE,
    P.EVENTS_VIEW,
    P.EVENTS_EDIT_DATE,
    P.ACCOUNT_PASSWORD
  ]
};

export function permissionsFor(role) {
  return ROLE_PERMISSIONS[role] ? [...ROLE_PERMISSIONS[role]] : [];
}

export function hasPermission(role, permission) {
  return Boolean(ROLE_PERMISSIONS[role]?.includes(permission));
}

export function roleLabel(role) {
  return role === ROLES.SUPER_ADMIN ? 'Super Admin' : 'Admin';
}
