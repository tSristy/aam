'use client';

import { useEffect, useState } from 'react';
import { Alert, Box, Button, CircularProgress, InputAdornment, Stack, Tab, Tabs, ToggleButton, ToggleButtonGroup, Tooltip, Typography } from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import EventAvailableOutlinedIcon from '@mui/icons-material/EventAvailableOutlined';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import AutorenewRoundedIcon from '@mui/icons-material/AutorenewRounded';
import { apiFetch } from '../../api/api';
import { PERMS } from '../../context/AuthContext';
import { formatDate, formatDateTime, weekday } from '../../lib/format';
import { RequirePermission } from '../ProtectedRoute';
import { tokens } from '../theme';
import { ErrorBlock, LoadingBlock, useFeedback } from '../ui/Feedback';
import { DateInput, TextInput } from '../ui/Fields';
import { Card, PageHeader, StatusChip } from '../ui/Layout';

const SECTIONS = {
  join_program: {
    tab: 'Join Our Program',
    description: 'Controls the "Join Our Program" section on the homepage. If no date is set, the first Friday of the current month is used automatically.',
    tone: 'lavender'
  },
  winter_clothing: {
    tab: 'Winter Clothing Distribution',
    description: 'Shown in the Welfare Activities section of the homepage.',
    tone: 'aqua'
  },
  flood_relief: {
    tab: 'Flood & Disaster Relief',
    description: 'Shown in the Welfare Activities section of the homepage.',
    tone: 'peach'
  }
};

function Locked({ children, locked }) {
  if (!locked) return children;
  return (
    <Tooltip title="Only a Super Admin can change this field." placement="top-start">
      <Box>{children}</Box>
    </Tooltip>
  );
}

function EventEditor({ event, abilities, onSaved }) {
  const { notify } = useFeedback();
  const isJoin = event.key === 'join_program';
  const [form, setForm] = useState({
    title: event.title,
    location: event.location || '',
    mode: event.date_mode,
    date: event.manual_date || ''
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const dirty =
    form.title !== event.title ||
    form.location !== (event.location || '') ||
    form.mode !== event.date_mode ||
    (form.mode === 'manual' && form.date !== (event.manual_date || ''));

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (abilities.edit_title && !form.title.trim()) next.title = 'Title is required.';
    if (form.mode === 'manual' && !form.date) next.event_date = 'Pick a date, or choose another option.';
    setErrors(next);
    if (Object.keys(next).length) return;

    // Only send fields this role may change; the API rejects the rest anyway.
    const body = { date_mode: form.mode, ...(form.mode === 'manual' ? { event_date: form.date } : {}) };
    if (abilities.edit_title) body.title = form.title;
    if (abilities.edit_location) body.location = form.location;

    setSaving(true);
    try {
      const res = await apiFetch(`/admin/events/${event.key}`, { method: 'PUT', body: JSON.stringify(body) });
      notify('Event saved. The website now shows the updated information.');
      onSaved(res.data);
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const modes = isJoin
    ? [
        { value: 'auto', label: 'Automatic (first Friday)' },
        { value: 'manual', label: 'Set a date' }
      ]
    : [
        { value: 'manual', label: 'Set a date' },
        { value: 'none', label: 'Not announced' }
      ];

  return (
    <Box component="form" noValidate onSubmit={submit} sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 3fr) minmax(0, 2fr)' }, gap: 2.5 }}>
      <Card title={SECTIONS[event.key].tab} subtitle={SECTIONS[event.key].description}>
        <Stack spacing={2.5}>
          <Locked locked={!abilities.edit_title}>
            <TextInput
              label="Title"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              disabled={!abilities.edit_title}
              error={errors.title}
              InputProps={!abilities.edit_title ? { endAdornment: <InputAdornment position="end"><LockOutlinedIcon fontSize="small" /></InputAdornment> } : undefined}
            />
          </Locked>
          <Locked locked={!abilities.edit_location}>
            <TextInput
              label="Location"
              value={form.location}
              placeholder="e.g. Phulpur, Mymensingh"
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              disabled={!abilities.edit_location}
              error={errors.location}
              InputProps={{
                startAdornment: <InputAdornment position="start"><PlaceOutlinedIcon fontSize="small" sx={{ color: tokens.muted }} /></InputAdornment>,
                ...(!abilities.edit_location ? { endAdornment: <InputAdornment position="end"><LockOutlinedIcon fontSize="small" /></InputAdornment> } : {})
              }}
            />
          </Locked>

          <Box>
            <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.75 }}>Event date</Typography>
            <ToggleButtonGroup
              exclusive
              value={form.mode}
              onChange={(_e, mode) => mode && setForm({ ...form, mode })}
              size="small"
              sx={{ mb: 1.5, flexWrap: 'wrap', '& .MuiToggleButton-root': { textTransform: 'none', px: 1.75, fontWeight: 600 }, '& .Mui-selected': { bgcolor: `${tokens.ink} !important`, color: '#fff !important' } }}
            >
              {modes.map((m) => <ToggleButton key={m.value} value={m.value}>{m.label}</ToggleButton>)}
            </ToggleButtonGroup>
            {form.mode === 'manual' && (
              <DateInput label="" value={form.date} onChange={(date) => setForm({ ...form, date })} error={errors.event_date} />
            )}
            {form.mode === 'auto' && (
              <Alert icon={<AutorenewRoundedIcon fontSize="small" />} severity="info" sx={{ borderRadius: 2.5 }}>
                The homepage shows the first Friday of the current month (Bangladesh time), updated automatically every month.
              </Alert>
            )}
            {form.mode === 'none' && <Typography variant="caption" color="text.secondary">The website shows “Date to be announced”.</Typography>}
          </Box>

          {(!abilities.edit_title || !abilities.edit_location) && (
            <Alert severity="warning" icon={<LockOutlinedIcon fontSize="small" />} sx={{ borderRadius: 2.5 }}>
              Your role can change event dates only. Titles and locations are managed by a Super Admin.
            </Alert>
          )}

          <Stack direction="row" spacing={1.5} justifyContent="flex-end">
            <Button
              variant="outlined"
              disabled={!dirty || saving}
              onClick={() => {
                setForm({ title: event.title, location: event.location || '', mode: event.date_mode, date: event.manual_date || '' });
                setErrors({});
              }}
            >
              Reset
            </Button>
            <Button type="submit" variant="contained" disabled={!dirty || saving} startIcon={saving ? <CircularProgress size={16} color="inherit" /> : null}>
              {saving ? 'Saving…' : 'Save'}
            </Button>
          </Stack>
        </Stack>
      </Card>

      <Box>
        <Box sx={{ p: 2.5, borderRadius: `${tokens.radius}px`, bgcolor: tokens.pastel[SECTIONS[event.key].tone] }}>
          <Typography variant="caption" sx={{ textTransform: 'uppercase', letterSpacing: '.08em', fontWeight: 600, color: tokens.muted }}>Currently on the website</Typography>
          <Typography variant="h2" sx={{ mt: 1 }}>{event.title}</Typography>
          <Stack spacing={1} sx={{ mt: 2 }}>
            <Stack direction="row" spacing={1} alignItems="center">
              <EventAvailableOutlinedIcon fontSize="small" sx={{ color: tokens.muted }} />
              <Typography variant="body2">
                {event.effective_date ? `${weekday(event.effective_date)}, ${formatDate(event.effective_date)}` : 'Date to be announced'}
              </Typography>
            </Stack>
            <Stack direction="row" spacing={1} alignItems="center">
              <PlaceOutlinedIcon fontSize="small" sx={{ color: tokens.muted }} />
              <Typography variant="body2">{event.location || 'Location to be announced'}</Typography>
            </Stack>
          </Stack>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 2 }}>
            <StatusChip status={event.date_mode} label={event.date_mode === 'auto' ? 'Automatic date' : event.date_mode === 'manual' ? 'Manually set date' : 'Not announced'} />
          </Stack>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>Last updated {formatDateTime(event.updated_at)}</Typography>
        </Box>
      </Box>
    </Box>
  );
}

function EventManagementInner() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('join_program');

  const load = () =>
    apiFetch('/admin/events')
      .then((res) => {
        setData(res);
        setError('');
      })
      .catch((err) => setError(err.message));
  useEffect(() => {
    load();
  }, []);

  const current = data?.data.find((e) => e.key === tab);

  return (
    <RequirePermission permission={PERMS.EVENTS_VIEW}>
      <PageHeader title="Event Management" subtitle="Dates, titles and locations for the homepage programme and welfare activities." />
      {error ? (
        <ErrorBlock message={error} onRetry={load} />
      ) : !data ? (
        <Card><LoadingBlock rows={5} /></Card>
      ) : (
        <>
          <Tabs value={tab} onChange={(_e, v) => setTab(v)} variant="scrollable" allowScrollButtonsMobile sx={{ mb: 2.5, borderBottom: `1px solid ${tokens.border}`, '& .MuiTabs-indicator': { bgcolor: tokens.ink }, '& .Mui-selected': { color: `${tokens.ink} !important` } }}>
            {data.data.map((e) => <Tab key={e.key} value={e.key} label={SECTIONS[e.key].tab} />)}
          </Tabs>
          {current && (
            <EventEditor
              key={`${current.key}-${current.updated_at}`}
              event={current}
              abilities={data.abilities}
              onSaved={(updated) => setData((d) => ({ ...d, data: d.data.map((e) => (e.key === updated.key ? updated : e)) }))}
            />
          )}
        </>
      )}
    </RequirePermission>
  );
}

// Guard first so no data is requested without permission.
export default function EventManagement() {
  return (
    <RequirePermission permission={PERMS.EVENTS_VIEW}>
      <EventManagementInner />
    </RequirePermission>
  );
}
