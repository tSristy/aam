'use client';

import { useEffect, useState } from 'react';
import {
  Avatar,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  Typography
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded';
import ArrowDownwardRoundedIcon from '@mui/icons-material/ArrowDownwardRounded';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import { apiFetch } from '../../api/api';
import { PERMS } from '../../context/AuthContext';
import { RequirePermission } from '../ProtectedRoute';
import { tokens } from '../theme';
import { EmptyState, ErrorBlock, LoadingBlock, useFeedback } from '../ui/Feedback';
import { FormGrid, SelectInput, SwitchRow, TextInput } from '../ui/Fields';
import ImageManager, { appendImagePayload, toImageItems } from '../ui/ImageManager';
import { Card, PageHeader, StatusChip } from '../ui/Layout';

export const PROGRAM_OPTIONS = [
  { value: '', label: 'None' },
  { value: 'healthcare', label: 'Healthcare' },
  { value: 'eye_operations', label: 'Free Eye Operations' },
  { value: 'relief_welfare', label: 'Relief & Welfare' }
];
const programLabel = (key) => PROGRAM_OPTIONS.find((o) => o.value === key)?.label || '—';

const GROUP_OPTIONS = [
  { value: 'founder', label: 'Founder' },
  { value: 'advisor', label: 'Advisor' },
  { value: 'executive', label: 'Executive committee' },
  { value: 'volunteer', label: 'Volunteer' }
];

const fmt = (n) => (n === null || n === undefined ? '—' : Number(n).toLocaleString('en-US'));

/**
 * Field types: text, textarea, number, select, switch, lines (one item per line → array).
 * `images`: { max, label } adds the image manager to the form.
 */
const RESOURCES = {
  stats: {
    title: 'Impact numbers',
    singular: 'number',
    subtitle: 'The headline figures on Our Work and the programme pages. Edit them whenever the totals grow.',
    reorder: true,
    columns: [
      { label: 'Label', render: (r) => <Typography variant="body2" sx={{ fontWeight: 600 }}>{r.label}</Typography> },
      {
        label: 'Shown on site',
        render: (r) => (
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>{fmt(r.display_value)}{r.suffix || ''}</Typography>
            {r.auto_source === 'patients' && <Typography variant="caption" color="text.secondary">{fmt(r.value)} + {fmt(r.auto_added)} online</Typography>}
          </Box>
        )
      },
      { label: 'Programme', render: (r) => programLabel(r.program_key) },
      { label: 'Where', render: (r) => <StatusChip status={r.is_featured ? 'published' : 'draft'} label={r.is_featured ? 'Our Work + programme' : 'Programme page only'} /> }
    ],
    fields: [
      { key: 'label', label: 'Label', type: 'text', required: true, placeholder: 'Patients treated' },
      { key: 'value', label: 'Total so far', type: 'number', required: true, hint: 'With automatic counting on, enter the total up to today; new appointments are added on top.' },
      { key: 'suffix', label: 'Suffix', type: 'text', placeholder: '+', hint: 'Shown after the number, e.g. "+".' },
      { key: 'program_key', label: 'Programme', type: 'select', options: PROGRAM_OPTIONS },
      { key: 'auto_source', label: 'Automatic counting', type: 'select', options: [{ value: 'none', label: 'Off — I update the number by hand' }, { value: 'patients', label: 'Add new patient records automatically' }] },
      { key: 'is_featured', label: 'Show in the main numbers on Our Work', type: 'switch', description: 'Off = only on its programme page (e.g. "last year" figures).' },
      { key: 'is_approx', label: 'Approximate figure', type: 'switch', description: 'Shows "approx." next to the number.' }
    ],
    defaults: { label: '', value: 0, suffix: '+', program_key: '', auto_source: 'none', is_featured: true, is_approx: false }
  },
  timeline: {
    title: 'Timeline',
    singular: 'entry',
    subtitle: 'The year-by-year story on Our Work. Milestones also appear on the About page. Add a new entry each year.',
    columns: [
      { label: 'Year', render: (r) => <Typography variant="body2" sx={{ fontWeight: 700 }}>{r.year}</Typography> },
      { label: 'What happened', render: (r) => <Box><Typography variant="body2" sx={{ fontWeight: 600 }}>{r.title}</Typography><Typography variant="caption" color="text.secondary">{[r.numbers, r.location].filter(Boolean).join(' · ')}</Typography></Box> },
      { label: 'Programme', render: (r) => programLabel(r.program_key), hideOn: 'md' },
      { label: 'Status', render: (r) => <Stack direction="row" spacing={0.5}>{r.is_milestone && <StatusChip status="manual" label="Milestone" />}<StatusChip status={r.is_published ? 'published' : 'draft'} label={r.is_published ? 'Shown' : 'Hidden'} /></Stack> }
    ],
    fields: [
      { key: 'year', label: 'Year', type: 'number', required: true },
      { key: 'title', label: 'What happened', type: 'text', required: true, placeholder: 'Specialist health camp started' },
      { key: 'numbers', label: 'Key numbers', type: 'text', placeholder: '2,200 patients' },
      { key: 'location', label: 'Where', type: 'text', placeholder: 'Phulpur, Mymensingh' },
      { key: 'program_key', label: 'Programme', type: 'select', options: PROGRAM_OPTIONS, hint: 'Also shows this entry on that programme page.' },
      { key: 'description', label: 'More detail (optional)', type: 'textarea' },
      { key: 'is_milestone', label: 'Milestone', type: 'switch', description: 'Also show on the About page.' },
      { key: 'is_published', label: 'Show on the website', type: 'switch' }
    ],
    images: { max: 6, label: 'Photos (up to 6)' },
    defaults: { year: new Date().getFullYear(), title: '', numbers: '', location: '', program_key: '', description: '', is_milestone: false, is_published: true }
  },
  programs: {
    title: 'Programmes',
    singular: 'programme',
    subtitle: 'The three programme pages. Their numbers come from Impact numbers; their stories from articles assigned to them.',
    fixed: true,
    reorder: true,
    columns: [
      { label: 'Programme', render: (r) => <Stack direction="row" spacing={1.5} alignItems="center"><Avatar variant="rounded" src={r.images?.[0]?.thumb_url} sx={{ width: 44, height: 36, bgcolor: tokens.subtle }}> </Avatar><Box><Typography variant="body2" sx={{ fontWeight: 600 }}>{r.name}</Typography><Typography variant="caption" color="text.secondary">/our-work/{r.slug}</Typography></Box></Stack> },
      { label: 'Since', render: (r) => r.start_year || '—' },
      { label: 'Photos', render: (r) => r.images?.length || 0, hideOn: 'md' },
      { label: 'Status', render: (r) => <StatusChip status={r.is_published ? 'published' : 'draft'} label={r.is_published ? 'Published' : 'Hidden'} /> }
    ],
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true },
      { key: 'start_year', label: 'Year started', type: 'number' },
      { key: 'tagline', label: 'One-line summary', type: 'text', full: true },
      { key: 'description', label: 'What we do', type: 'textarea', full: true },
      { key: 'frequency', label: 'How often', type: 'text', placeholder: 'Once a month' },
      { key: 'partners_text', label: 'Partners', type: 'text', placeholder: 'Ideal Eyecare Center Hospital, Square Pharma' },
      { key: 'steps', label: 'How it works — one step per line', type: 'lines', full: true },
      { key: 'is_published', label: 'Published', type: 'switch' }
    ],
    images: { max: 12, label: 'Photos (first = page banner)' },
    publicHref: (r) => `/our-work/${r.slug}`
  },
  people: {
    title: 'People',
    singular: 'person',
    subtitle: '"The people behind AAMF" on the About page. Order within each group follows this list.',
    reorder: true,
    columns: [
      { label: 'Name', render: (r) => <Stack direction="row" spacing={1.5} alignItems="center"><Avatar src={r.images?.[0]?.thumb_url} sx={{ width: 36, height: 36, bgcolor: tokens.pastel.mint, color: tokens.accent, fontSize: '.8rem' }}>{r.name.replace(/^(Advocate|Brigadier \(Retd\.\)|Colonel \(Retd\.\)|Professor|Dr\.|Engr\.|Md\.|Mst\.)\s+/g, '').split(' ').map((w) => w[0]).slice(0, 2).join('')}</Avatar><Typography variant="body2" sx={{ fontWeight: 600 }}>{r.name}</Typography></Stack> },
      { label: 'Role', render: (r) => r.role || '—' },
      { label: 'Group', render: (r) => GROUP_OPTIONS.find((g) => g.value === r.member_group)?.label, hideOn: 'md' },
      { label: 'Status', render: (r) => <StatusChip status={r.is_published ? 'published' : 'draft'} label={r.is_published ? 'Shown' : 'Hidden'} /> }
    ],
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true },
      { key: 'role', label: 'Role / title', type: 'text', placeholder: 'General Secretary' },
      { key: 'member_group', label: 'Group', type: 'select', options: GROUP_OPTIONS },
      { key: 'bio', label: 'One-line bio', type: 'text', full: true },
      { key: 'is_published', label: 'Show on the website', type: 'switch' }
    ],
    images: { max: 1, label: 'Photo (square, face visible)' },
    defaults: { name: '', role: '', member_group: 'executive', bio: '', is_published: true }
  },
  partners: {
    title: 'Partners',
    singular: 'partner',
    subtitle: 'Sponsors and partner organisations shown on the About page.',
    reorder: true,
    columns: [
      { label: 'Partner', render: (r) => <Stack direction="row" spacing={1.5} alignItems="center"><Avatar variant="rounded" src={r.images?.[0]?.thumb_url} sx={{ width: 44, height: 36, bgcolor: tokens.subtle, '& img': { objectFit: 'contain' } }}> </Avatar><Typography variant="body2" sx={{ fontWeight: 600 }}>{r.name}</Typography></Stack> },
      { label: 'Helps with', render: (r) => r.contribution || '—' },
      { label: 'Logo', render: (r) => (r.images?.length ? 'Uploaded' : <Typography variant="caption" color="warning.main">Missing</Typography>), hideOn: 'md' },
      { label: 'Status', render: (r) => <StatusChip status={r.is_published ? 'published' : 'draft'} label={r.is_published ? 'Shown' : 'Hidden'} /> }
    ],
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true },
      { key: 'contribution', label: 'What they help with', type: 'text' },
      { key: 'website_url', label: 'Website (optional)', type: 'text', placeholder: 'https://', full: true },
      { key: 'is_published', label: 'Show on the website', type: 'switch' }
    ],
    images: { max: 1, label: 'Logo (PNG with transparent background works best)' },
    defaults: { name: '', contribution: '', website_url: '', is_published: true }
  }
};

function toForm(cfg, row) {
  const values = { ...(cfg.defaults || {}) };
  cfg.fields.forEach((f) => {
    const v = row?.[f.key];
    if (f.type === 'lines') values[f.key] = Array.isArray(v) ? v.join('\n') : '';
    else if (f.type === 'switch') values[f.key] = row ? Boolean(v) : Boolean(values[f.key]);
    else values[f.key] = v ?? values[f.key] ?? '';
  });
  return values;
}

function EditorDialog({ cfg, resource, row, onClose, onSaved }) {
  const { notify } = useFeedback();
  const [form, setForm] = useState(() => toForm(cfg, row));
  const [images, setImages] = useState(() => toImageItems(row?.images || []));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const set = (key) => (v) => setForm((f) => ({ ...f, [key]: v?.target ? v.target.value : v }));

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    cfg.fields.forEach((f) => {
      if (f.required && (form[f.key] === '' || form[f.key] === null)) next[f.key] = 'Required.';
    });
    setErrors(next);
    if (Object.keys(next).length) return;
    setSaving(true);
    const body = new FormData();
    cfg.fields.forEach((f) => {
      const v = form[f.key];
      if (f.type === 'lines') body.append(f.key, JSON.stringify(String(v).split('\n').map((s) => s.trim()).filter(Boolean)));
      else body.append(f.key, typeof v === 'boolean' ? String(v) : v ?? '');
    });
    if (cfg.images) appendImagePayload(body, images);
    try {
      const res = await apiFetch(row ? `/admin/site/${resource}/${row.id}` : `/admin/site/${resource}`, { method: row ? 'PUT' : 'POST', body });
      notify(res.message);
      onSaved();
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      notify(err.message, 'error');
      setSaving(false);
    }
  };

  const regular = cfg.fields.filter((f) => f.type !== 'switch');
  const switches = cfg.fields.filter((f) => f.type === 'switch');

  return (
    <Dialog open onClose={() => !saving && onClose()} maxWidth="md" fullWidth>
      <Box component="form" noValidate onSubmit={submit}>
        <DialogTitle>{row ? `Edit ${cfg.singular}` : `Add ${cfg.singular}`}</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2.25}>
            <FormGrid>
              {regular.map((f) => {
                const common = { key: f.key, label: f.label, required: f.required, hint: f.hint, error: errors[f.key] };
                const wrap = (node) => <Box key={f.key} sx={{ gridColumn: f.full || f.type === 'textarea' || f.type === 'lines' ? '1 / -1' : undefined }}>{node}</Box>;
                if (f.type === 'select') return wrap(<SelectInput {...common} value={form[f.key]} onChange={set(f.key)} options={f.options} placeholder="Select…" />);
                if (f.type === 'textarea' || f.type === 'lines') return wrap(<TextInput {...common} id={`f-${resource}-${f.key}`} multiline minRows={f.type === 'lines' ? 4 : 3} value={form[f.key]} onChange={set(f.key)} />);
                return wrap(<TextInput {...common} id={`f-${resource}-${f.key}`} type={f.type === 'number' ? 'number' : 'text'} value={form[f.key]} onChange={set(f.key)} placeholder={f.placeholder} />);
              })}
            </FormGrid>
            {switches.map((f) => <SwitchRow key={f.key} label={f.label} description={f.description} checked={Boolean(form[f.key])} onChange={set(f.key)} />)}
            {cfg.images && <ImageManager items={images} onChange={setImages} max={cfg.images.max} label={cfg.images.label} />}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button variant="outlined" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={saving} startIcon={saving ? <CircularProgress size={16} color="inherit" /> : null}>{saving ? 'Saving…' : 'Save'}</Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}

function ResourcePageInner({ resource }) {
  const cfg = RESOURCES[resource];
  const { notify, confirm } = useFeedback();
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // null | 'new' | row

  const load = () =>
    apiFetch(`/admin/site/${resource}`)
      .then((res) => {
        setRows(res.data);
        setError('');
      })
      .catch((err) => setError(err.message));
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resource]);

  const move = async (index, dir) => {
    const next = [...rows];
    const [item] = next.splice(index, 1);
    next.splice(index + dir, 0, item);
    setRows(next);
    try {
      await apiFetch(`/admin/site/${resource}/order`, { method: 'PUT', body: JSON.stringify({ order: next.map((r) => r.id) }) });
    } catch (err) {
      notify(err.message, 'error');
      load();
    }
  };

  const remove = (row) =>
    confirm({
      title: `Delete ${cfg.singular}?`,
      message: `"${row.label || row.title || row.name}" will be removed from the website.`,
      confirmLabel: 'Delete',
      onConfirm: async () => {
        const res = await apiFetch(`/admin/site/${resource}/${row.id}`, { method: 'DELETE' });
        notify(res.message);
        load();
      }
    });

  const display = (col) => (col.hideOn ? { display: { xs: 'none', [col.hideOn]: 'table-cell' } } : {});

  return (
    <>
      <PageHeader
        title={cfg.title}
        subtitle={cfg.subtitle}
        actions={!cfg.fixed && <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => setEditing('new')}>Add {cfg.singular}</Button>}
      />
      {error ? (
        <ErrorBlock message={error} onRetry={load} />
      ) : !rows ? (
        <Card><LoadingBlock rows={5} /></Card>
      ) : !rows.length ? (
        <Card><EmptyState title={`No ${cfg.title.toLowerCase()} yet`} action={<Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => setEditing('new')}>Add {cfg.singular}</Button>} /></Card>
      ) : (
        <Card padding={false}>
          <Box sx={{ overflowX: 'auto' }}>
            <Table sx={{ '& td, & th': { px: 2.5 } }}>
              <TableHead>
                <TableRow>
                  {cfg.columns.map((c) => <TableCell key={c.label} sx={display(c)}>{c.label}</TableCell>)}
                  <TableCell align="right" />
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((row, i) => (
                  <TableRow key={row.id} hover sx={{ cursor: 'pointer', '&:last-child td': { borderBottom: 0 } }} onClick={(e) => !e.target.closest('button,a') && setEditing(row)}>
                    {cfg.columns.map((c) => <TableCell key={c.label} sx={display(c)}>{c.render(row)}</TableCell>)}
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      {cfg.reorder && (
                        <>
                          <Tooltip title="Move up"><span><IconButton size="small" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUpwardRoundedIcon fontSize="small" /></IconButton></span></Tooltip>
                          <Tooltip title="Move down"><span><IconButton size="small" aria-label="Move down" disabled={i === rows.length - 1} onClick={() => move(i, 1)}><ArrowDownwardRoundedIcon fontSize="small" /></IconButton></span></Tooltip>
                        </>
                      )}
                      {cfg.publicHref && <Tooltip title="View on website"><IconButton size="small" component="a" href={cfg.publicHref(row)} target="_blank" aria-label="View on website"><OpenInNewRoundedIcon fontSize="small" /></IconButton></Tooltip>}
                      <Tooltip title="Edit"><IconButton size="small" aria-label="Edit" onClick={() => setEditing(row)}><EditOutlinedIcon fontSize="small" /></IconButton></Tooltip>
                      {!cfg.fixed && <Tooltip title="Delete"><IconButton size="small" aria-label="Delete" onClick={() => remove(row)} sx={{ color: 'error.main' }}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton></Tooltip>}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        </Card>
      )}
      {editing && (
        <EditorDialog
          cfg={cfg}
          resource={resource}
          row={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
    </>
  );
}

export function SiteResourcePage({ resource }) {
  return (
    <RequirePermission permission={PERMS.SITE_CONTENT}>
      <ResourcePageInner resource={resource} />
    </RequirePermission>
  );
}
