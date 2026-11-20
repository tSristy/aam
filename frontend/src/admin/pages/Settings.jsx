'use client';

import { useEffect, useState } from 'react';
import { Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { apiFetch } from '../../api/api';
import { PERMS, useAuth } from '../../context/AuthContext';
import { formatDateTime } from '../../lib/format';
import { RequirePermission } from '../ProtectedRoute';
import { ErrorBlock, LoadingBlock, useFeedback } from '../ui/Feedback';
import { TextInput } from '../ui/Fields';
import { Card, PageHeader, StatusChip } from '../ui/Layout';

function ChangePassword() {
  const { replaceSession } = useAuth();
  const { notify } = useFeedback();
  const [form, setForm] = useState({ current: '', next: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!form.current) next.current = 'Enter your current password.';
    if (form.next.length < 8) next.next = 'Use at least 8 characters.';
    if (form.next !== form.confirm) next.confirm = 'Passwords do not match.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setSaving(true);
    try {
      const res = await apiFetch('/auth/change-password', { method: 'POST', body: JSON.stringify({ current_password: form.current, new_password: form.next }) });
      replaceSession(res.token, res.admin);
      setForm({ current: '', next: '', confirm: '' });
      notify('Password updated. Other devices have been signed out.');
    } catch (err) {
      setErrors(err.message.toLowerCase().includes('current') ? { current: err.message } : { next: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card title="Change password" subtitle="Changing your password signs you out on every other device.">
      <Box component="form" noValidate onSubmit={submit} sx={{ maxWidth: 420 }}>
        <Stack spacing={2}>
          <TextInput id="pw-current" label="Current password" type="password" autoComplete="current-password" value={form.current} onChange={(e) => setForm({ ...form, current: e.target.value })} error={errors.current} />
          <TextInput id="pw-new" label="New password" type="password" autoComplete="new-password" value={form.next} onChange={(e) => setForm({ ...form, next: e.target.value })} error={errors.next} hint="At least 8 characters. A longer passphrase is stronger." />
          <TextInput id="pw-confirm" label="Confirm new password" type="password" autoComplete="new-password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} error={errors.confirm} />
          <Box>
            <Button type="submit" variant="contained" disabled={saving} startIcon={saving ? <CircularProgress size={16} color="inherit" /> : null}>Update password</Button>
          </Box>
        </Stack>
      </Box>
    </Card>
  );
}

function Administrators() {
  const { admin: me } = useAuth();
  const { notify, confirm } = useFeedback();
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [resetFor, setResetFor] = useState(null);
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const load = () => apiFetch('/auth/admins').then((r) => setRows(r.data)).catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);

  const reset = async () => {
    if (password.length < 8) return notify('Use at least 8 characters.', 'error');
    setSaving(true);
    try {
      const res = await apiFetch(`/auth/admins/${resetFor.id}/password`, { method: 'PUT', body: JSON.stringify({ new_password: password }) });
      notify(res.message);
      setResetFor(null);
      setPassword('');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggle = (row) =>
    confirm({
      title: row.is_active ? 'Disable account?' : 'Enable account?',
      message: row.is_active ? `${row.name} will be signed out and cannot sign in until re-enabled.` : `${row.name} will be able to sign in again.`,
      confirmLabel: row.is_active ? 'Disable' : 'Enable',
      tone: row.is_active ? 'danger' : 'neutral',
      onConfirm: async () => {
        const res = await apiFetch(`/auth/admins/${row.id}/active`, { method: 'PUT', body: JSON.stringify({ is_active: !row.is_active }) });
        notify(res.message);
        load();
      }
    });

  return (
    <Card title="Administrator accounts" subtitle="Super Admin only." padding={false}>
      {error ? <Box sx={{ p: 2 }}><ErrorBlock message={error} /></Box> : !rows ? <LoadingBlock rows={2} /> : (
        <Box sx={{ overflowX: 'auto' }}>
          <Table sx={{ '& td, & th': { px: 2.5 } }}>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Sign-in</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Last sign-in</TableCell>
                <TableCell align="right" />
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.id} sx={{ '&:last-child td': { borderBottom: 0 } }}>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{r.name}{r.id === me.id ? ' (you)' : ''}</Typography>
                    {!r.is_active && <StatusChip status="inactive" label="Disabled" />}
                  </TableCell>
                  <TableCell>{r.username || r.email}</TableCell>
                  <TableCell><StatusChip status={r.role === 'super_admin' ? 'manual' : 'auto'} label={r.role === 'super_admin' ? 'Super Admin' : 'Admin'} /></TableCell>
                  <TableCell sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}>{r.last_login_at ? formatDateTime(r.last_login_at) : 'Never'}</TableCell>
                  <TableCell align="right">
                    {r.role === 'admin' && (
                      <Stack direction="row" spacing={1} justifyContent="flex-end">
                        <Button size="small" variant="outlined" onClick={() => setResetFor(r)}>Reset password</Button>
                        <Button size="small" onClick={() => toggle(r)} color={r.is_active ? 'error' : 'primary'}>{r.is_active ? 'Disable' : 'Enable'}</Button>
                      </Stack>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      )}
      <Dialog open={Boolean(resetFor)} onClose={() => setResetFor(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Reset password for {resetFor?.name}</DialogTitle>
        <DialogContent>
          <TextInput id="reset-pw" label="New password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} hint="At least 8 characters. Their active sessions will be signed out." />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button variant="outlined" onClick={() => setResetFor(null)}>Cancel</Button>
          <Button variant="contained" onClick={reset} disabled={saving}>Reset password</Button>
        </DialogActions>
      </Dialog>
    </Card>
  );
}

export default function Settings() {
  const { can, admin } = useAuth();
  return (
    <RequirePermission permission={PERMS.PASSWORD}>
      <PageHeader title="Settings" subtitle={`Signed in as ${admin?.username || admin?.email} · ${admin?.role === 'super_admin' ? 'Super Admin' : 'Admin'}`} />
      <Stack spacing={2.5}>
        <ChangePassword />
        {can(PERMS.ADMINS) && <Administrators />}
      </Stack>
    </RequirePermission>
  );
}
