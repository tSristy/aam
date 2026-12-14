'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiFetch, clearToken, getToken, onUnauthorized, setToken } from '../api/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(async ({ remote = true } = {}) => {
    if (remote && getToken()) {
      await apiFetch('/auth/logout', { method: 'POST' }).catch(() => {});
    }
    clearToken();
    setAdmin(null);
  }, []);

  useEffect(() => {
    // Any 401 from the API (expired/revoked session) signs the user out.
    onUnauthorized(() => {
      clearToken();
      setAdmin(null);
    });
  }, []);

  useEffect(() => {
    let ignore = false;
    async function loadMe() {
      if (!getToken()) {
        setLoading(false);
        return;
      }
      try {
        const res = await apiFetch('/auth/me');
        if (!ignore) setAdmin(res.admin);
      } catch {
        clearToken();
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    loadMe();
    return () => {
      ignore = true;
    };
  }, []);

  const login = useCallback(async (identifier, password) => {
    const res = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password })
    });
    setToken(res.token);
    setAdmin(res.admin);
    return res.admin;
  }, []);

  /** Replace the session after a password change (the API issues a new token). */
  const replaceSession = useCallback((token, nextAdmin) => {
    if (token) setToken(token);
    if (nextAdmin) setAdmin(nextAdmin);
  }, []);

  const value = useMemo(() => {
    const permissions = admin?.permissions || [];
    return {
      admin,
      loading,
      login,
      logout,
      replaceSession,
      isLoggedIn: Boolean(admin),
      isSuperAdmin: admin?.role === 'super_admin',
      can: (permission) => permissions.includes(permission)
    };
  }, [admin, loading, login, logout, replaceSession]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

// Mirrors backend/config/permissions.js (display only — the API enforces).
export const PERMS = {
  PATIENTS_VIEW: 'patients.view',
  PATIENTS_CREATE: 'patients.create',
  PATIENTS_UPDATE: 'patients.update',
  PATIENTS_DELETE: 'patients.delete',
  VOLUNTEERS: 'volunteers.manage',
  EVENTS_VIEW: 'events.view',
  EVENTS_DATE: 'events.edit_date',
  EVENTS_TITLE: 'events.edit_title',
  EVENTS_LOCATION: 'events.edit_location',
  ARTICLES: 'articles.manage',
  MOMENTS: 'moments.manage',
  IMAGES: 'images.manage',
  SITE_CONTENT: 'site_content.manage',
  MESSAGES: 'messages.manage',
  ADMINS: 'admins.manage',
  PASSWORD: 'account.password'
};
