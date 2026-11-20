'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Avatar, Box, Button, CircularProgress, IconButton, MenuItem, Stack, TextField, Tooltip, Typography } from '@mui/material';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VolunteerActivismOutlinedIcon from '@mui/icons-material/VolunteerActivismOutlined';
import { apiFetch } from '../../api/api';
import { PERMS } from '../../context/AuthContext';
import { formatDateTime } from '../../lib/format';
import { RequirePermission } from '../ProtectedRoute';
import { tokens } from '../theme';
import { DataTable, SearchField, useServerList } from '../ui/DataTable';
import { EmptyState, ErrorBlock, LoadingBlock, useFeedback } from '../ui/Feedback';
import { FormGrid, SelectInput, TextInput } from '../ui/Fields';
import { Card, DetailList, PageHeader, StatusChip } from '../ui/Layout';

export const VOLUNTEER_STATUSES = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' }
];

function useDeleteVolunteer(onDone) {
  const { confirm, notify } = useFeedback();
  return (v) =>
    confirm({
      title: 'Delete volunteer record?',
      message: `${v.name}'s registration and photo will be permanently deleted.`,
      confirmLabel: 'Delete',
      onConfirm: async () => {
        const res = await apiFetch(`/admin/volunteers/${v.id}`, { method: 'DELETE' });
        notify(res.message);
        onDone?.();
      }
    });
}

function VolunteerListInner() {
  const router = useRouter();
  const list = useServerList('/admin/volunteers', { initialSort: 'created_at' });
  const remove = useDeleteVolunteer(list.reload);

  const columns = [
    {
      key: 'name',
      label: 'Volunteer',
      sortable: true,
      render: (r) => (
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Avatar src={r.photo_thumb_url || undefined} alt="" sx={{ width: 36, height: 36, bgcolor: tokens.pastel.mint, color: tokens.accent, fontSize: '.85rem' }}>{r.name[0]}</Avatar>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>{r.name}</Typography>
        </Stack>
      )
    },
    { key: 'phone', label: 'Phone' },
    { key: 'nid', label: 'NID', hideOn: 'md' },
    { key: 'status', label: 'Status', sortable: true, render: (r) => <StatusChip status={r.status} /> },
    { key: 'created_at', label: 'Registered', sortable: true, render: (r) => <Box component="span" sx={{ color: tokens.muted, whiteSpace: 'nowrap' }}>{formatDateTime(r.created_at)}</Box> },
    {
      key: 'actions',
      label: '',
      align: 'right',
      width: 132,
      render: (r) => (
        <Stack direction="row" spacing={0.5} justifyContent="flex-end">
          <Tooltip title="View"><IconButton size="small" component={Link} href={`/admin/volunteers/${r.id}`} aria-label={`View ${r.name}`}><VisibilityOutlinedIcon fontSize="small" /></IconButton></Tooltip>
          <Tooltip title="Edit"><IconButton size="small" component={Link} href={`/admin/volunteers/${r.id}/edit`} aria-label={`Edit ${r.name}`}><EditOutlinedIcon fontSize="small" /></IconButton></Tooltip>
          <Tooltip title="Delete"><IconButton size="small" onClick={() => remove(r)} aria-label={`Delete ${r.name}`} sx={{ color: 'error.main' }}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton></Tooltip>
        </Stack>
      )
    }
  ];

  return (
    <RequirePermission permission={PERMS.VOLUNTEERS}>
      <PageHeader title="Volunteer Records" subtitle="Registrations submitted through the website volunteer form." />
      <DataTable
        list={list}
        columns={columns}
        onRowClick={(r) => router.push(`/admin/volunteers/${r.id}`)}
        toolbar={
          <>
            <SearchField value={list.search} onChange={list.setSearch} placeholder="Search by name, phone or NID" sx={{ flex: 1, maxWidth: { md: 420 } }} />
            <TextField select size="small" value={list.filters.status || ''} onChange={(e) => list.setFilters({ status: e.target.value })} SelectProps={{ displayEmpty: true }} sx={{ minWidth: 180 }} inputProps={{ 'aria-label': 'Filter by status' }}>
              <MenuItem value="">All statuses</MenuItem>
              {VOLUNTEER_STATUSES.map((s) => <MenuItem key={s.value} value={s.value}>{s.label}</MenuItem>)}
            </TextField>
          </>
        }
        empty={<EmptyState icon={VolunteerActivismOutlinedIcon} title={list.search ? 'No matching volunteers' : 'No volunteer registrations yet'} message="Registrations from the homepage Volunteer form appear here." />}
      />
    </RequirePermission>
  );
}

function VolunteerDetailInner() {
  const { id } = useParams();
  const router = useRouter();
  const [v, setV] = useState(null);
  const [error, setError] = useState('');
  const remove = useDeleteVolunteer(() => router.replace('/admin/volunteers'));

  useEffect(() => {
    apiFetch(`/admin/volunteers/${id}`).then((res) => setV(res.data)).catch((err) => setError(err.message));
  }, [id]);

  return (
    <RequirePermission permission={PERMS.VOLUNTEERS}>
      <PageHeader
        backHref="/admin/volunteers"
        backLabel="Volunteer records"
        title={v?.name || 'Volunteer'}
        actions={
          v && (
            <>
              <Button variant="outlined" startIcon={<DeleteOutlineRoundedIcon />} onClick={() => remove(v)} sx={{ color: 'error.main' }}>Delete</Button>
              <Button variant="contained" component={Link} href={`/admin/volunteers/${v.id}/edit`} startIcon={<EditOutlinedIcon />}>Edit</Button>
            </>
          )
        }
      />
      {error ? (
        <ErrorBlock message={error} />
      ) : !v ? (
        <Card><LoadingBlock rows={4} height={24} /></Card>
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 2fr' }, gap: 2.5 }}>
          <Card title="Photo">
            {v.photo_url ? (
              <Box component="img" src={v.photo_url} alt={v.name} sx={{ width: '100%', borderRadius: 2.5, display: 'block' }} />
            ) : (
              <Typography variant="body2" color="text.secondary">No photo was uploaded.</Typography>
            )}
          </Card>
          <Card title="Details">
            <DetailList
              items={[
                { label: 'Name', value: v.name },
                { label: 'Phone', value: v.phone },
                { label: 'NID', value: v.nid },
                { label: 'Status', value: <StatusChip status={v.status} /> },
                { label: 'Notes', value: v.notes || '—' },
                { label: 'Registered', value: formatDateTime(v.created_at) },
                { label: 'Last updated', value: formatDateTime(v.updated_at) }
              ]}
            />
          </Card>
        </Box>
      )}
    </RequirePermission>
  );
}

function VolunteerFormInner() {
  const { id } = useParams();
  const router = useRouter();
  const { notify } = useFeedback();
  const [form, setForm] = useState(null);
  const [photo, setPhoto] = useState({ url: null, file: null, remove: false });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    apiFetch(`/admin/volunteers/${id}`)
      .then((res) => {
        const v = res.data;
        setForm({ name: v.name, phone: v.phone, nid: v.nid, status: v.status, notes: v.notes || '' });
        setPhoto({ url: v.photo_url, file: null, remove: false });
      })
      .catch((err) => setLoadError(err.message));
  }, [id]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e?.target ? e.target.value : e }));

  const submit = async (e) => {
    e.preventDefault();
    if (saving) return;
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Name is required.';
    if (!/^01[3-9]\d{8}$/.test(form.phone.replace(/\D/g, '').replace(/^88/, ''))) next.phone = 'Enter a valid 11-digit mobile number.';
    if (![10, 13, 17].includes(form.nid.replace(/\D/g, '').length)) next.nid = 'NID must be 10, 13 or 17 digits.';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    const body = new FormData();
    Object.entries(form).forEach(([k, val]) => body.append(k, val));
    if (photo.file) body.append('photo', photo.file);
    if (photo.remove) body.append('remove_photo', 'true');
    try {
      const res = await apiFetch(`/admin/volunteers/${id}`, { method: 'PUT', body });
      notify(res.message);
      router.push(`/admin/volunteers/${id}`);
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      notify(err.message, 'error');
      setSaving(false);
    }
  };

  return (
    <RequirePermission permission={PERMS.VOLUNTEERS}>
      <PageHeader backHref={`/admin/volunteers/${id}`} backLabel="Volunteer" title="Edit volunteer" />
      {loadError ? (
        <ErrorBlock message={loadError} />
      ) : !form ? (
        <Card><LoadingBlock rows={4} /></Card>
      ) : (
        <Box component="form" noValidate onSubmit={submit} sx={{ maxWidth: 860 }}>
          <Card title="Volunteer information">
            <Stack spacing={2.25}>
              <FormGrid>
                <TextInput label="Name" required value={form.name} onChange={set('name')} error={errors.name} />
                <TextInput label="Phone" required value={form.phone} onChange={set('phone')} error={errors.phone} inputProps={{ inputMode: 'tel' }} />
                <TextInput label="NID" required value={form.nid} onChange={set('nid')} error={errors.nid} inputProps={{ inputMode: 'numeric' }} />
                <SelectInput label="Status" value={form.status} onChange={set('status')} options={VOLUNTEER_STATUSES} />
              </FormGrid>
              <TextInput label="Internal notes" multiline minRows={3} value={form.notes} onChange={set('notes')} hint="Only visible to administrators." />
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.75 }}>Photo</Typography>
                <Stack direction="row" spacing={2} alignItems="center">
                  <Avatar src={photo.remove ? undefined : photo.url || undefined} variant="rounded" sx={{ width: 72, height: 72, bgcolor: tokens.subtle }} />
                  <Button variant="outlined" component="label" size="small">
                    Upload new photo
                    <input
                      hidden
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) setPhoto({ url: URL.createObjectURL(file), file, remove: false });
                      }}
                    />
                  </Button>
                  {(photo.url && !photo.remove) && <Button size="small" color="error" onClick={() => setPhoto({ url: null, file: null, remove: true })}>Remove</Button>}
                </Stack>
              </Box>
            </Stack>
          </Card>
          <Stack direction="row" spacing={1.5} justifyContent="flex-end" sx={{ mt: 2.5 }}>
            <Button variant="outlined" component={Link} href={`/admin/volunteers/${id}`}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={saving} startIcon={saving ? <CircularProgress size={16} color="inherit" /> : null}>{saving ? 'Saving…' : 'Save changes'}</Button>
          </Stack>
        </Box>
      )}
    </RequirePermission>
  );
}

// Guard first so no data is requested without permission.
export function VolunteerList() {
  return (
    <RequirePermission permission={PERMS.VOLUNTEERS}>
      <VolunteerListInner />
    </RequirePermission>
  );
}

// Guard first so no data is requested without permission.
export function VolunteerDetail() {
  return (
    <RequirePermission permission={PERMS.VOLUNTEERS}>
      <VolunteerDetailInner />
    </RequirePermission>
  );
}

// Guard first so no data is requested without permission.
export function VolunteerForm() {
  return (
    <RequirePermission permission={PERMS.VOLUNTEERS}>
      <VolunteerFormInner />
    </RequirePermission>
  );
}
