'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { Box, Button, CircularProgress, IconButton, MenuItem, Stack, TextField, Tooltip, Typography } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import LocalHospitalOutlinedIcon from '@mui/icons-material/LocalHospitalOutlined';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import { API_BASE_URL, apiFetch, getToken, qs } from '../../api/api';
import { PERMS, useAuth } from '../../context/AuthContext';
import { formatDateTime } from '../../lib/format';
import { RequirePermission } from '../ProtectedRoute';
import { tokens } from '../theme';
import { DataTable, SearchField, useServerList } from '../ui/DataTable';
import { EmptyState, ErrorBlock, LoadingBlock, useFeedback } from '../ui/Feedback';
import { DateInput, FormGrid, SelectInput, TextInput } from '../ui/Fields';
import { Card, DetailList, PageHeader, StatusChip } from '../ui/Layout';

export function useDepartments() {
  const [departments, setDepartments] = useState([]);
  useEffect(() => {
    apiFetch('/departments').then((res) => setDepartments(res.data || [])).catch(() => setDepartments([]));
  }, []);
  return departments;
}

function useDeletePatient(onDone) {
  const { confirm, notify } = useFeedback();
  return (patient) =>
    confirm({
      title: 'Delete patient record?',
      message: `${patient.patient_id} · ${patient.name} will be permanently deleted. Other visits by the same person are not affected.`,
      confirmLabel: 'Delete record',
      onConfirm: async () => {
        const res = await apiFetch(`/admin/patients/${patient.id}`, { method: 'DELETE' });
        notify(res.message);
        onDone?.();
      }
    });
}

/** Downloads the Excel file for the current filters (auth header → blob). */
async function downloadPatientsExcel(params) {
  const response = await fetch(`${API_BASE_URL}/admin/patients/export${qs(params)}`, {
    headers: { Authorization: `Bearer ${getToken()}` }
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || 'Export failed.');
  }
  const blob = await response.blob();
  const name = /filename="([^"]+)"/.exec(response.headers.get('Content-Disposition') || '')?.[1] || 'aamf-patient-records.xlsx';
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ---------------- list ----------------

function PatientListInner() {
  const params = useSearchParams();
  const router = useRouter();
  const { can } = useAuth();
  const departments = useDepartments();
  const list = useServerList('/admin/patients', { initialSort: 'registered_at', initialOrder: 'desc' });
  const { setSearch, filters, setFilters } = list;
  const remove = useDeletePatient(list.reload);
  const { notify } = useFeedback();
  const [exporting, setExporting] = useState(false);

  const exportExcel = async () => {
    setExporting(true);
    try {
      await downloadPatientsExcel({ ...filters, search: list.search.trim(), sort: list.sort.by, order: list.sort.order });
      notify('Excel file downloaded.');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setExporting(false);
    }
  };

  // Accept ?search= from the top bar.
  const urlSearch = params.get('search') || '';
  useEffect(() => {
    setSearch(urlSearch);
  }, [urlSearch, setSearch]);

  const columns = [
    { key: 'id', label: 'Patient ID', sortable: true, render: (r) => <Typography variant="body2" sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{r.patient_id}</Typography> },
    { key: 'name', label: 'Patient name', sortable: true, render: (r) => <Typography variant="body2" sx={{ fontWeight: 600 }}>{r.name}</Typography> },
    { key: 'mobile', label: 'Mobile', render: (r) => <Box component="span" sx={{ fontVariantNumeric: 'tabular-nums' }}>{r.mobile}</Box> },
    { key: 'age', label: 'Age', sortable: true, hideOn: 'md', width: 70 },
    { key: 'department', label: 'Department' },
    { key: 'registered_at', label: 'Registered', sortable: true, render: (r) => <Box component="span" sx={{ color: tokens.muted, whiteSpace: 'nowrap' }}>{formatDateTime(r.registered_at)}</Box> },
    { key: 'source', label: 'Source', hideOn: 'lg', render: (r) => <StatusChip status={r.source} /> },
    {
      key: 'actions',
      label: '',
      align: 'right',
      width: 132,
      render: (r) => (
        <Stack direction="row" spacing={0.5} justifyContent="flex-end">
          <Tooltip title="View"><IconButton size="small" component={Link} href={`/admin/patients/${r.id}`} aria-label={`View ${r.name}`}><VisibilityOutlinedIcon fontSize="small" /></IconButton></Tooltip>
          {can(PERMS.PATIENTS_UPDATE) && <Tooltip title="Edit"><IconButton size="small" component={Link} href={`/admin/patients/${r.id}/edit`} aria-label={`Edit ${r.name}`}><EditOutlinedIcon fontSize="small" /></IconButton></Tooltip>}
          {can(PERMS.PATIENTS_DELETE) && <Tooltip title="Delete"><IconButton size="small" onClick={() => remove(r)} aria-label={`Delete ${r.name}`} sx={{ color: 'error.main' }}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton></Tooltip>}
        </Stack>
      )
    }
  ];

  return (
    <RequirePermission permission={PERMS.PATIENTS_VIEW}>
      <PageHeader
        title="Patient Records"
        subtitle="Every appointment is a separate record. Repeat visits by the same person appear as separate rows."
        actions={
          <>
            <Button variant="outlined" onClick={exportExcel} disabled={exporting} startIcon={exporting ? <CircularProgress size={16} /> : <FileDownloadOutlinedIcon />}>
              {exporting ? 'Preparing…' : 'Export to Excel'}
            </Button>
            {can(PERMS.PATIENTS_CREATE) && <Button variant="contained" component={Link} href="/admin/patients/new" startIcon={<AddRoundedIcon />}>Add patient</Button>}
          </>
        }
      />
      <DataTable
        list={list}
        columns={columns}
        onRowClick={(r) => router.push(`/admin/patients/${r.id}`)}
        toolbar={
          <>
            <SearchField value={list.search} onChange={setSearch} placeholder="Search by patient name or mobile number" sx={{ flex: 1, maxWidth: { md: 420 } }} />
            <TextField
              select
              size="small"
              value={filters.department || ''}
              onChange={(e) => setFilters((f) => ({ ...f, department: e.target.value }))}
              sx={{ minWidth: 220 }}
              SelectProps={{ displayEmpty: true }}
              inputProps={{ 'aria-label': 'Filter by department' }}
            >
              <MenuItem value="">All departments</MenuItem>
              {departments.map((d) => <MenuItem key={d} value={d}>{d}</MenuItem>)}
            </TextField>
            <Box sx={{ width: { xs: '100%', md: 165 } }}>
              <DateInput label="" ariaLabel="Registered from" size="small" clearable format="DD/MM/YYYY" value={filters.from || ''} onChange={(v) => setFilters((f) => ({ ...f, from: v }))} />
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ display: { xs: 'none', md: 'block' } }}>to</Typography>
            <Box sx={{ width: { xs: '100%', md: 165 } }}>
              <DateInput label="" ariaLabel="Registered until" size="small" clearable format="DD/MM/YYYY" value={filters.to || ''} onChange={(v) => setFilters((f) => ({ ...f, to: v }))} />
            </Box>
            {(list.search || filters.department || filters.from || filters.to) && (
              <Button size="small" onClick={() => { setSearch(''); setFilters({}); router.replace('/admin/patients'); }}>Clear filters</Button>
            )}
          </>
        }
        empty={
          <EmptyState
            icon={LocalHospitalOutlinedIcon}
            title={list.search || filters.department || filters.from || filters.to ? 'No matching records' : 'No patient records yet'}
            message={list.search || filters.department ? 'Try another name, mobile number or department.' : 'Appointments submitted on the website will appear here.'}
          />
        }
      />
    </RequirePermission>
  );
}

// ---------------- detail ----------------

function PatientDetailInner() {
  const { id } = useParams();
  const router = useRouter();
  const { can } = useAuth();
  const [patient, setPatient] = useState(null);
  const [error, setError] = useState('');
  const remove = useDeletePatient(() => router.replace('/admin/patients'));

  useEffect(() => {
    apiFetch(`/admin/patients/${id}`).then((res) => setPatient(res.data)).catch((err) => setError(err.message));
  }, [id]);

  return (
    <RequirePermission permission={PERMS.PATIENTS_VIEW}>
      <PageHeader
        backHref="/admin/patients"
        backLabel="Patient records"
        title={patient ? patient.name : 'Patient record'}
        subtitle={patient ? `Patient ID ${patient.patient_id}` : ''}
        actions={
          patient && (
            <>
              {can(PERMS.PATIENTS_DELETE) && <Button variant="outlined" color="error" startIcon={<DeleteOutlineRoundedIcon />} onClick={() => remove(patient)} sx={{ color: 'error.main' }}>Delete</Button>}
              {can(PERMS.PATIENTS_UPDATE) && <Button variant="contained" component={Link} href={`/admin/patients/${patient.id}/edit`} startIcon={<EditOutlinedIcon />}>Edit</Button>}
            </>
          )
        }
      />
      {error ? (
        <ErrorBlock message={error} />
      ) : !patient ? (
        <Card><LoadingBlock rows={5} height={24} /></Card>
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' }, gap: 2.5 }}>
          <Card title="Registration details">
            <DetailList
              items={[
                { label: 'Patient ID', value: patient.patient_id },
                { label: 'Patient name', value: patient.name },
                { label: 'Mobile number', value: patient.mobile },
                { label: 'Age', value: patient.age },
                { label: 'Address', value: patient.address },
                { label: 'Department', value: patient.department },
                { label: 'Registration date', value: formatDateTime(patient.registered_at) },
                { label: 'Registered via', value: <StatusChip status={patient.source} label={patient.source === 'website' ? 'Website form' : 'Admin panel'} /> },
                { label: 'Last updated', value: formatDateTime(patient.updated_at) }
              ]}
            />
          </Card>
          <Card title="Visit history">
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {patient.visits_with_same_mobile > 1
                ? `${patient.visits_with_same_mobile} records share the mobile number ${patient.mobile}.`
                : 'This is the only record with this mobile number.'}
            </Typography>
            <Button variant="outlined" fullWidth component={Link} href={`/admin/patients?search=${encodeURIComponent(patient.mobile)}`}>
              Show all visits
            </Button>
          </Card>
        </Box>
      )}
    </RequirePermission>
  );
}

// ---------------- create / edit ----------------

const EMPTY = { name: '', mobile: '', age: '', address: '', department: '' };

function PatientFormInner() {
  const { id } = useParams();
  const router = useRouter();
  const { notify } = useFeedback();
  const departments = useDepartments();
  const editing = Boolean(id);
  const [form, setForm] = useState(EMPTY);
  const [meta, setMeta] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    if (!editing) return;
    apiFetch(`/admin/patients/${id}`)
      .then((res) => {
        const p = res.data;
        setForm({ name: p.name, mobile: p.mobile, age: String(p.age), address: p.address, department: p.department });
        setMeta(p);
      })
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoading(false));
  }, [editing, id]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e?.target ? e.target.value : e }));

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Patient name is required.';
    if (!/^(\+?88)?01[3-9]\d{8}$/.test(form.mobile.replace(/[\s-]/g, ''))) next.mobile = 'Enter a valid 11-digit mobile number (01XXXXXXXXX).';
    const age = Number(form.age);
    if (form.age === '' || !Number.isInteger(age) || age < 0 || age > 130) next.age = 'Enter a valid age.';
    if (form.address.trim().length < 3) next.address = 'Address is required.';
    if (!form.department) next.department = 'Choose a department.';
    setErrors(next);
    return !Object.keys(next).length;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (saving || !validate()) return;
    setSaving(true);
    try {
      const res = await apiFetch(editing ? `/admin/patients/${id}` : '/admin/patients', {
        method: editing ? 'PUT' : 'POST',
        body: JSON.stringify({ ...form, age: Number(form.age) })
      });
      notify(res.message);
      router.push(`/admin/patients/${res.data.id}`);
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      notify(err.message, 'error');
      setSaving(false);
    }
  };

  return (
    <RequirePermission permission={editing ? PERMS.PATIENTS_UPDATE : PERMS.PATIENTS_CREATE}>
      <PageHeader
        backHref={editing ? `/admin/patients/${id}` : '/admin/patients'}
        backLabel={editing ? 'Patient record' : 'Patient records'}
        title={editing ? 'Edit patient record' : 'Add patient record'}
        subtitle={editing && meta ? `${meta.patient_id} · registered ${formatDateTime(meta.registered_at)}` : 'A new record with its own Patient ID is always created — even for a returning patient.'}
      />
      {loadError ? (
        <ErrorBlock message={loadError} />
      ) : loading ? (
        <Card><LoadingBlock rows={4} /></Card>
      ) : (
        <Box component="form" noValidate onSubmit={submit} sx={{ maxWidth: 860 }}>
          <Card title="Patient information">
            <Stack spacing={2.25}>
              <FormGrid>
                <TextInput label="Patient name" required value={form.name} onChange={set('name')} error={errors.name} autoComplete="off" />
                <TextInput label="Mobile number" required value={form.mobile} onChange={set('mobile')} error={errors.mobile} placeholder="01XXXXXXXXX" inputProps={{ inputMode: 'tel', maxLength: 16 }} />
                <TextInput label="Age" required type="number" value={form.age} onChange={set('age')} error={errors.age} inputProps={{ min: 0, max: 130 }} />
                <SelectInput label="Department" required value={form.department} onChange={set('department')} options={departments} error={errors.department} placeholder="Select department" />
              </FormGrid>
              <TextInput label="Address" required multiline minRows={2} value={form.address} onChange={set('address')} error={errors.address} />
              <Typography variant="caption" color="text.secondary">
                The registration date is set automatically by the server{editing ? ' and cannot be changed' : ''}.
              </Typography>
            </Stack>
          </Card>
          <Stack direction="row" spacing={1.5} justifyContent="flex-end" sx={{ mt: 2.5 }}>
            <Button variant="outlined" component={Link} href={editing ? `/admin/patients/${id}` : '/admin/patients'}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={saving} startIcon={saving ? <CircularProgress size={16} color="inherit" /> : null}>
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Create record'}
            </Button>
          </Stack>
        </Box>
      )}
    </RequirePermission>
  );
}

// Guard first so no data is requested without permission.
export function PatientList() {
  return (
    <RequirePermission permission={PERMS.PATIENTS_VIEW}>
      <PatientListInner />
    </RequirePermission>
  );
}

// Guard first so no data is requested without permission.
export function PatientDetail() {
  return (
    <RequirePermission permission={PERMS.PATIENTS_VIEW}>
      <PatientDetailInner />
    </RequirePermission>
  );
}

export function PatientForm() {
  const { id } = useParams();
  return (
    <RequirePermission permission={id ? PERMS.PATIENTS_UPDATE : PERMS.PATIENTS_CREATE}>
      <PatientFormInner />
    </RequirePermission>
  );
}
