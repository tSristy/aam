'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Alert, Avatar, Box, Button, CircularProgress, Container, Stack, Typography } from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import VolunteerActivismOutlinedIcon from '@mui/icons-material/VolunteerActivismOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import EventAvailableOutlinedIcon from '@mui/icons-material/EventAvailableOutlined';
import AddAPhotoOutlinedIcon from '@mui/icons-material/AddAPhotoOutlined';
import { API_BASE_URL } from '@/api/api';
import { adminTheme, tokens } from '@/admin/theme';
import { Field, FormGrid, TextInput } from '@/admin/ui/Fields';

const EMPTY = { name: '', phone: '', nid: '', website: '' };
const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];

function validate(form) {
  const errors = {};
  if (form.name.trim().length < 2) errors.name = 'Please enter your name.';
  if (!/^(\+?88)?01[3-9]\d{8}$/.test(form.phone.replace(/[\s-]/g, ''))) errors.phone = 'Enter a valid 11-digit mobile number, e.g. 01712345678.';
  if (![10, 13, 17].includes(form.nid.replace(/\D/g, '').length)) errors.nid = 'NID must be 10, 13 or 17 digits.';
  return errors;
}

/** Volunteer registration — same layout and form design as the appointment page. */
export default function VolunteerForm({ nextProgram }) {
  const [form, setForm] = useState(EMPTY);
  const [photo, setPhoto] = useState(null);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ state: 'idle', message: '' });
  const inFlight = useRef(false);

  useEffect(() => () => photo && URL.revokeObjectURL(photo.preview), [photo]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const pickPhoto = (file) => {
    if (!file) return;
    if (!ACCEPTED.includes(file.type) || file.size > 15 * 1024 * 1024) {
      setErrors((e) => ({ ...e, photo: 'Choose a JPG, PNG or WEBP image under 15 MB.' }));
      return;
    }
    setErrors((e) => ({ ...e, photo: undefined }));
    setPhoto({ file, preview: URL.createObjectURL(file) });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (inFlight.current) return; // duplicate-submission guard
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setStatus({ state: 'error', message: 'Please correct the highlighted fields.' });
      return;
    }
    inFlight.current = true;
    setStatus({ state: 'submitting', message: '' });
    try {
      const body = new FormData();
      body.append('name', form.name);
      body.append('phone', form.phone);
      body.append('nid', form.nid.replace(/\D/g, ''));
      body.append('website', form.website);
      if (photo) body.append('photo', photo.file);
      const response = await fetch(`${API_BASE_URL}/volunteers`, { method: 'POST', body });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (data.errors) setErrors(data.errors);
        throw new Error(data.message || 'Registration failed. Please try again.');
      }
      setStatus({ state: 'success', message: data.message, name: form.name });
      setForm(EMPTY);
      setPhoto(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setStatus({ state: 'error', message: err.message === 'Failed to fetch' ? 'Cannot reach the server. Check your connection and try again.' : err.message });
    } finally {
      inFlight.current = false;
    }
  };

  return (
    <ThemeProvider theme={adminTheme}>
      <Box sx={{ bgcolor: '#f6f7f9', py: { xs: 4, md: 7 } }}>
        <Container maxWidth="lg">
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) minmax(0, 1.5fr)' }, gap: { xs: 3, md: 5 }, alignItems: 'start' }}>
            <Box sx={{ pt: { md: 1 } }}>
              <Typography component="p" sx={{ color: tokens.accent, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', fontSize: '.78rem' }}>
                Volunteer with us
              </Typography>
              <Typography component="h1" sx={{ fontSize: { xs: '1.9rem', md: '2.4rem' }, fontWeight: 700, lineHeight: 1.15, mt: 1, color: tokens.ink }}>
                Give your time to your community
              </Typography>
              <Typography sx={{ color: tokens.muted, mt: 1.5, lineHeight: 1.7 }}>
                Volunteers help run our monthly health camps, eye operation drives and relief distributions. Register once and our team will contact you before the next activity.
              </Typography>
              <Stack spacing={2} sx={{ mt: 3.5 }}>
                {[
                  { icon: VolunteerActivismOutlinedIcon, title: 'Make a real difference', text: 'Help patients register, guide families and distribute relief.' },
                  nextProgram?.effective_date
                    ? { icon: EventAvailableOutlinedIcon, title: 'Next activity', text: `${new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(`${nextProgram.effective_date}T00:00:00Z`))}${nextProgram.location ? ` · ${nextProgram.location}` : ''}` }
                    : null,
                  { icon: GroupsOutlinedIcon, title: 'Join 100+ volunteers', text: 'Students, doctors and neighbours from across Mymensingh.' }
                ]
                  .filter(Boolean)
                  .map(({ icon: Icon, title, text }) => (
                    <Stack key={title} direction="row" spacing={1.5} alignItems="flex-start">
                      <Box sx={{ width: 40, height: 40, borderRadius: 2.5, bgcolor: tokens.accentSoft, color: tokens.accent, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                        <Icon fontSize="small" />
                      </Box>
                      <Box>
                        <Typography sx={{ fontWeight: 600, color: tokens.ink }}>{title}</Typography>
                        <Typography variant="body2" color="text.secondary">{text}</Typography>
                      </Box>
                    </Stack>
                  ))}
              </Stack>
            </Box>

            <Box sx={{ bgcolor: '#fff', borderRadius: 4, border: `1px solid ${tokens.border}`, boxShadow: '0 10px 40px rgba(21,23,28,.06)', p: { xs: 2.5, sm: 4 } }}>
              {status.state === 'success' ? (
                <Stack alignItems="center" spacing={2} sx={{ textAlign: 'center', py: 3 }} role="status" aria-live="polite">
                  <CheckCircleRoundedIcon sx={{ fontSize: 56, color: '#2e7d32' }} />
                  <Typography component="h2" variant="h2">Registration received</Typography>
                  <Typography color="text.secondary" sx={{ maxWidth: 380 }}>
                    Thank you{status.name ? `, ${status.name}` : ''}. Our team will call you before the next activity.
                  </Typography>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ pt: 1 }}>
                    <Button variant="contained" onClick={() => setStatus({ state: 'idle', message: '' })}>Register another volunteer</Button>
                    <Button variant="outlined" component={Link} href="/our-work">See our work</Button>
                  </Stack>
                </Stack>
              ) : (
                <Box component="form" noValidate onSubmit={submit}>
                  <Typography component="h2" variant="h2" sx={{ mb: 0.5 }}>Your details</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>Fields marked * are required.</Typography>
                  {status.state === 'error' && <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2.5 }}>{status.message}</Alert>}
                  <Stack spacing={2.25}>
                    <TextInput id="vol-name" label="Full name" required value={form.name} onChange={set('name')} error={errors.name} autoComplete="name" inputProps={{ maxLength: 120 }} />
                    <FormGrid>
                      <TextInput id="vol-phone" label="Mobile number" required value={form.phone} onChange={set('phone')} error={errors.phone} placeholder="01XXXXXXXXX" autoComplete="tel" inputProps={{ inputMode: 'tel', maxLength: 16 }} />
                      <TextInput id="vol-nid" label="NID number" required value={form.nid} onChange={set('nid')} error={errors.nid} placeholder="10, 13 or 17 digits" inputProps={{ inputMode: 'numeric', maxLength: 20 }} />
                    </FormGrid>
                    <Field label="Photo (optional)" hint={errors.photo || 'A clear photo of your face helps our team recognise you at events.'} error={errors.photo}>
                      <Stack direction="row" spacing={2} alignItems="center">
                        <Avatar src={photo?.preview} variant="rounded" sx={{ width: 72, height: 72, bgcolor: tokens.subtle, color: tokens.muted }}>
                          <AddAPhotoOutlinedIcon />
                        </Avatar>
                        <Button variant="outlined" component="label">
                          {photo ? 'Change photo' : 'Upload photo'}
                          <input hidden type="file" accept={ACCEPTED.join(',')} onChange={(e) => { pickPhoto(e.target.files?.[0]); e.target.value = ''; }} />
                        </Button>
                        {photo && <Button color="error" onClick={() => setPhoto(null)}>Remove</Button>}
                      </Stack>
                    </Field>
                    {/* Honeypot: hidden from people, filled by bots. */}
                    <Box aria-hidden="true" sx={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', overflow: 'hidden' }}>
                      <label htmlFor="vol-website">Website</label>
                      <input id="vol-website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
                    </Box>
                    <Button
                      type="submit"
                      variant="contained"
                      size="large"
                      disabled={status.state === 'submitting'}
                      startIcon={status.state === 'submitting' ? <CircularProgress size={18} color="inherit" /> : null}
                      sx={{ minHeight: 48, mt: 1 }}
                    >
                      {status.state === 'submitting' ? 'Submitting…' : 'Register as a volunteer'}
                    </Button>
                  </Stack>
                </Box>
              )}
            </Box>
          </Box>
        </Container>
      </Box>
    </ThemeProvider>
  );
}
