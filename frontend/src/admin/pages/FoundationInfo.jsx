'use client';

import { useEffect, useState } from 'react';
import { Box, Button, CircularProgress, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import { apiFetch } from '../../api/api';
import { PERMS } from '../../context/AuthContext';
import { RequirePermission } from '../ProtectedRoute';
import { tokens } from '../theme';
import { ErrorBlock, LoadingBlock, useFeedback } from '../ui/Feedback';
import { DateInput, FormGrid, TagsInput, TextInput } from '../ui/Fields';
import { Card, PageHeader } from '../ui/Layout';

const EMPTY = {
  founded_year: 2005,
  story: [],
  founder: { name: '', years: '', bio: '' },
  mission: '',
  vision: '',
  values: [],
  registration: { number: '', authority: '', date: '' },
  areas_served: [],
  offices: [],
  phone: '',
  email: '',
  social: { facebook: '', youtube: '', linkedin: '' },
  book: { title: '', isbn: '', author: '', description: '' },
  future_vision: ''
};

function merge(data) {
  const out = { ...EMPTY };
  Object.keys(EMPTY).forEach((k) => {
    const v = data?.[k];
    if (v === undefined || v === null) return;
    out[k] = typeof EMPTY[k] === 'object' && !Array.isArray(EMPTY[k]) ? { ...EMPTY[k], ...v } : v;
  });
  return out;
}

function FoundationInfoInner() {
  const { notify } = useFeedback();
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch('/admin/site/settings')
      .then((res) => setForm(merge(res.data)))
      .catch((err) => setError(err.message));
  }, []);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const setIn = (key, sub) => (e) => setForm((f) => ({ ...f, [key]: { ...f[key], [sub]: e?.target ? e.target.value : e } }));
  const setRow = (key, index, sub) => (e) =>
    setForm((f) => ({ ...f, [key]: f[key].map((row, i) => (i === index ? { ...row, [sub]: e?.target ? e.target.value : e } : row)) }));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    const payload = {
      ...form,
      founded_year: Number(form.founded_year),
      story: (Array.isArray(form.story) ? form.story : String(form.story).split(/\n\s*\n/)).map((p) => p.trim()).filter(Boolean),
      areas_served: form.areas_served.map((a) => ({
        district: a.district,
        places: Array.isArray(a.places) ? a.places : String(a.places || '').split(',').map((s) => s.trim()).filter(Boolean)
      }))
    };
    try {
      const res = await apiFetch('/admin/site/settings', { method: 'PUT', body: JSON.stringify(payload) });
      setForm(merge(res.data));
      notify(res.message);
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (error) return <ErrorBlock message={error} />;
  if (!form) return <Card><LoadingBlock rows={6} /></Card>;

  const storyText = Array.isArray(form.story) ? form.story.join('\n\n') : form.story;

  return (
    <Box component="form" noValidate onSubmit={submit}>
      <Stack spacing={2.5} sx={{ maxWidth: 980 }}>
        <Card title="Our story" subtitle="Shown at the top of the About page.">
          <Stack spacing={2.25}>
            <FormGrid columns={3}>
              <TextInput id="fi-year" label="Year founded" type="number" value={form.founded_year} onChange={(e) => set('founded_year', e.target.value)} error={errors.founded_year} />
            </FormGrid>
            <TextInput id="fi-story" label="Story — separate paragraphs with a blank line" multiline minRows={6} value={storyText} onChange={(e) => set('story', e.target.value)} error={errors.story} />
          </Stack>
        </Card>

        <Card title="Founder tribute" subtitle="The portrait is managed in Image Management (About: founder portrait).">
          <Stack spacing={2.25}>
            <FormGrid>
              <TextInput id="fi-fname" label="Name" value={form.founder.name} onChange={setIn('founder', 'name')} />
              <TextInput id="fi-fyears" label="Years (optional)" placeholder="1920 – 1995" value={form.founder.years} onChange={setIn('founder', 'years')} />
            </FormGrid>
            <TextInput id="fi-fbio" label="About him" multiline minRows={4} value={form.founder.bio} onChange={setIn('founder', 'bio')} />
          </Stack>
        </Card>

        <Card title="Mission, vision and values">
          <Stack spacing={2.25}>
            <TextInput id="fi-mission" label="Mission" multiline minRows={2} value={form.mission} onChange={(e) => set('mission', e.target.value)} />
            <TextInput id="fi-vision" label="Vision" multiline minRows={2} value={form.vision} onChange={(e) => set('vision', e.target.value)} />
            <TagsInput label="Values" value={form.values} onChange={(v) => set('values', v)} options={['Compassion', 'Service', 'Unity', 'Honesty', 'Community']} />
            <TextInput id="fi-future" label="Looking ahead (long-term vision)" multiline minRows={3} value={form.future_vision} onChange={(e) => set('future_vision', e.target.value)} />
          </Stack>
        </Card>

        <Card title="Government registration">
          <Stack spacing={2.25}>
            <TextInput id="fi-regno" label="Registration number" value={form.registration.number} onChange={setIn('registration', 'number')} />
            <FormGrid>
              <TextInput id="fi-regauth" label="Registering authority" value={form.registration.authority} onChange={setIn('registration', 'authority')} />
              <DateInput label="Registration date" value={form.registration.date} onChange={setIn('registration', 'date')} error={errors.registration} />
            </FormGrid>
            <Typography variant="caption" color="text.secondary">Upload the certificate scan in Image Management (About: registration certificate).</Typography>
          </Stack>
        </Card>

        <Card
          title="Areas served"
          subtitle="Shown on Our Work, grouped by district."
          action={<Button size="small" variant="outlined" startIcon={<AddRoundedIcon />} onClick={() => set('areas_served', [...form.areas_served, { district: '', places: [] }])}>Add district</Button>}
        >
          <Stack spacing={1.5}>
            {form.areas_served.map((area, i) => (
              <Stack key={i} direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems={{ md: 'flex-end' }} sx={{ p: 1.5, border: `1px solid ${tokens.border}`, borderRadius: 2.5 }}>
                <Box sx={{ width: { md: 220 } }}><TextInput id={`fi-d${i}`} label="District" value={area.district} onChange={setRow('areas_served', i, 'district')} /></Box>
                <Box sx={{ flex: 1 }}><TagsInput label="Upazilas / places" value={Array.isArray(area.places) ? area.places : []} onChange={setRow('areas_served', i, 'places')} options={[]} /></Box>
                <Tooltip title="Remove district"><IconButton aria-label="Remove district" onClick={() => set('areas_served', form.areas_served.filter((_, j) => j !== i))} sx={{ color: 'error.main' }}><DeleteOutlineRoundedIcon /></IconButton></Tooltip>
              </Stack>
            ))}
          </Stack>
        </Card>

        <Card title="Contact" subtitle="Used by the Contact page and the footer.">
          <Stack spacing={2.25}>
            <FormGrid>
              <TextInput id="fi-phone" label="Phone" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
              <TextInput id="fi-email" label="Email" value={form.email} onChange={(e) => set('email', e.target.value)} error={errors.email} />
            </FormGrid>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="body2" sx={{ fontWeight: 600 }}>Offices</Typography>
              {form.offices.length < 4 && <Button size="small" variant="outlined" startIcon={<AddRoundedIcon />} onClick={() => set('offices', [...form.offices, { label: '', address: '', map_url: '' }])}>Add office</Button>}
            </Stack>
            {form.offices.map((office, i) => (
              <Box key={i} sx={{ p: 1.5, border: `1px solid ${tokens.border}`, borderRadius: 2.5 }}>
                <FormGrid>
                  <TextInput id={`fi-ol${i}`} label="Label" placeholder="Present office" value={office.label} onChange={setRow('offices', i, 'label')} />
                  <TextInput id={`fi-om${i}`} label="Google Maps link (optional)" placeholder="https://maps.app.goo.gl/…" value={office.map_url} onChange={setRow('offices', i, 'map_url')} hint="Without a link, the map is placed by address." />
                  <Box sx={{ gridColumn: '1 / -1' }}><TextInput id={`fi-oa${i}`} label="Address" value={office.address} onChange={setRow('offices', i, 'address')} /></Box>
                </FormGrid>
                <Button size="small" color="error" startIcon={<DeleteOutlineRoundedIcon />} sx={{ mt: 1 }} onClick={() => set('offices', form.offices.filter((_, j) => j !== i))}>Remove office</Button>
              </Box>
            ))}
            {errors.offices && <Typography variant="caption" color="error">{errors.offices}</Typography>}
          </Stack>
        </Card>

        <Card title="Social media" subtitle="Icons without a link are hidden.">
          <FormGrid columns={3}>
            <TextInput id="fi-fb" label="Facebook" placeholder="https://facebook.com/…" value={form.social.facebook} onChange={setIn('social', 'facebook')} />
            <TextInput id="fi-yt" label="YouTube" placeholder="https://youtube.com/…" value={form.social.youtube} onChange={setIn('social', 'youtube')} />
            <TextInput id="fi-li" label="LinkedIn" placeholder="https://linkedin.com/…" value={form.social.linkedin} onChange={setIn('social', 'linkedin')} />
          </FormGrid>
          {errors.social && <Typography variant="caption" color="error">{errors.social}</Typography>}
        </Card>

        <Card title="Publication" subtitle="The health awareness book featured on the About page.">
          <Stack spacing={2.25}>
            <FormGrid columns={3}>
              <TextInput id="fi-bt" label="Title" value={form.book.title} onChange={setIn('book', 'title')} />
              <TextInput id="fi-ba" label="Author" value={form.book.author} onChange={setIn('book', 'author')} />
              <TextInput id="fi-bi" label="ISBN" value={form.book.isbn} onChange={setIn('book', 'isbn')} />
            </FormGrid>
            <TextInput id="fi-bd" label="Short description" multiline minRows={2} value={form.book.description} onChange={setIn('book', 'description')} />
          </Stack>
        </Card>

        <Stack direction="row" justifyContent="flex-end" sx={{ position: 'sticky', bottom: 0, py: 2, bgcolor: 'rgba(255,255,255,.92)', backdropFilter: 'blur(6px)' }}>
          <Button type="submit" variant="contained" disabled={saving} startIcon={saving ? <CircularProgress size={16} color="inherit" /> : null}>
            {saving ? 'Saving…' : 'Save foundation information'}
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
}

export default function FoundationInfo() {
  return (
    <RequirePermission permission={PERMS.SITE_CONTENT}>
      <PageHeader title="Foundation information" subtitle="Story, mission, registration, areas served and contact details used across the website." />
      <FoundationInfoInner />
    </RequirePermission>
  );
}
