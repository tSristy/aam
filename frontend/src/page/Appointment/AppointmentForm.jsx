'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { Alert, Box, Button, CircularProgress, Container, Stack, Typography } from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import EventAvailableOutlinedIcon from '@mui/icons-material/EventAvailableOutlined';
import LocalHospitalOutlinedIcon from '@mui/icons-material/LocalHospitalOutlined';
import ScheduleOutlinedIcon from '@mui/icons-material/ScheduleOutlined';
import { API_BASE_URL } from '@/api/api';
import { adminTheme, tokens } from '@/admin/theme';
import { FormGrid, SelectInput, TextInput } from '@/admin/ui/Fields';
import { formatDateTime } from '@/lib/format';

const EMPTY = { name: '', mobile: '', address: '', age: '', department: '', website: '' };

function validate(form) {
  const errors = {};
  if (form.name.trim().length < 2) errors.name = 'Please enter the patient’s name.';
  const mobile = form.mobile.replace(/[\s-]/g, '');
  if (!/^(\+?88)?01[3-9]\d{8}$/.test(mobile)) errors.mobile = 'Enter a valid 11-digit mobile number, e.g. 01712345678.';
  if (form.address.trim().length < 3) errors.address = 'Please enter the address.';
  const age = Number(form.age);
  if (form.age === '' || !Number.isInteger(age) || age < 0 || age > 130) errors.age = 'Enter the age in years.';
  if (!form.department) errors.department = 'Choose a department.';
  return errors;
}

export default function AppointmentForm({ departments = [], nextProgram }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ state: 'idle', message: '' });
  const [result, setResult] = useState(null);
  const inFlight = useRef(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e?.target ? e.target.value : e }));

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
      // The registration date is NOT sent: the server sets it.
      const response = await fetch(`${API_BASE_URL}/patients`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, age: Number(form.age) })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (data.errors) setErrors(data.errors);
        throw new Error(data.message || 'Registration failed. Please try again.');
      }
      setResult({ ...data.data, name: form.name });
      setStatus({ state: 'success', message: data.message });
      setForm(EMPTY);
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
                Patient appointment
              </Typography>
              <Typography component="h1" sx={{ fontSize: { xs: '1.9rem', md: '2.4rem' }, fontWeight: 700, lineHeight: 1.15, mt: 1, color: tokens.ink }}>
                Register for a consultation
              </Typography>
              <Typography sx={{ color: tokens.muted, mt: 1.5, lineHeight: 1.7 }}>
                Fill in the form to register a patient for the foundation’s medical consultation. Each registration receives its own Patient ID — returning patients simply register again.
              </Typography>
              <Stack spacing={2} sx={{ mt: 3.5 }}>
                {[
                  { icon: LocalHospitalOutlinedIcon, title: 'Free consultation', text: 'Specialist doctors from Mymensingh and Dhaka.' },
                  nextProgram?.effective_date
                    ? { icon: EventAvailableOutlinedIcon, title: 'Next programme', text: `${new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(`${nextProgram.effective_date}T00:00:00Z`))}${nextProgram.location ? ` · ${nextProgram.location}` : ''}` }
                    : null,
                  { icon: ScheduleOutlinedIcon, title: 'Takes one minute', text: 'Bring the Patient ID on the day of your visit.' }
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
              {status.state === 'success' && result ? (
                <Stack alignItems="center" spacing={2} sx={{ textAlign: 'center', py: 3 }} role="status" aria-live="polite">
                  <CheckCircleRoundedIcon sx={{ fontSize: 56, color: '#2e7d32' }} />
                  <Typography component="h2" variant="h2">Appointment registered</Typography>
                  <Typography color="text.secondary" sx={{ maxWidth: 380 }}>
                    Thank you{result.name ? `, ${result.name}` : ''}. Please keep your Patient ID and bring it with you.
                  </Typography>
                  <Box sx={{ width: '100%', maxWidth: 360, p: 2.5, borderRadius: 3, bgcolor: tokens.pastel.mint }}>
                    <Typography variant="caption" color="text.secondary">Patient ID</Typography>
                    <Typography sx={{ fontSize: '1.8rem', fontWeight: 700, letterSpacing: '.04em', color: tokens.ink }}>{result.patient_id}</Typography>
                    <Typography variant="body2" sx={{ mt: 1 }}>{result.department}</Typography>
                    <Typography variant="caption" color="text.secondary">Registered {formatDateTime(result.registered_at)}</Typography>
                  </Box>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ pt: 1 }}>
                    <Button variant="contained" onClick={() => { setResult(null); setStatus({ state: 'idle', message: '' }); }}>Register another patient</Button>
                    <Button variant="outlined" component={Link} href="/">Back to home</Button>
                  </Stack>
                </Stack>
              ) : (
                <Box component="form" noValidate onSubmit={submit} aria-describedby="appointment-status">
                  <Typography component="h2" variant="h2" sx={{ mb: 0.5 }}>Patient details</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>Fields marked * are required.</Typography>

                  {status.state === 'error' && (
                    <Alert id="appointment-status" severity="error" sx={{ mb: 2.5, borderRadius: 2.5 }}>{status.message}</Alert>
                  )}

                  <Stack spacing={2.25}>
                    <TextInput id="apt-name" label="Patient name" required value={form.name} onChange={set('name')} error={errors.name} autoComplete="name" inputProps={{ maxLength: 120 }} />
                    <FormGrid>
                      <TextInput id="apt-mobile" label="Mobile number" required value={form.mobile} onChange={set('mobile')} error={errors.mobile} placeholder="01XXXXXXXXX" autoComplete="tel" inputProps={{ inputMode: 'tel', maxLength: 16 }} />
                      <TextInput id="apt-age" label="Age" required type="number" value={form.age} onChange={set('age')} error={errors.age} inputProps={{ min: 0, max: 130, inputMode: 'numeric' }} />
                    </FormGrid>
                    <TextInput id="apt-address" label="Address" required multiline minRows={2} value={form.address} onChange={set('address')} error={errors.address} autoComplete="street-address" placeholder="Village, union, upazila, district" inputProps={{ maxLength: 500 }} />
                    <SelectInput
                      id="apt-department"
                      label="Department"
                      required
                      value={form.department}
                      onChange={set('department')}
                      options={departments}
                      error={errors.department}
                      placeholder={departments.length ? 'Select a department' : 'Departments unavailable'}
                      disabled={!departments.length}
                    />
                    <TextInput id="apt-date" label="Registration date" value="Assigned automatically when you submit" disabled hint="The date and time are recorded by our system." />
                    {/* Honeypot: hidden from people, filled by bots. */}
                    <Box aria-hidden="true" sx={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', overflow: 'hidden' }}>
                      <label htmlFor="apt-website">Website</label>
                      <input id="apt-website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
                    </Box>
                    <Button
                      type="submit"
                      variant="contained"
                      size="large"
                      disabled={status.state === 'submitting'}
                      startIcon={status.state === 'submitting' ? <CircularProgress size={18} color="inherit" /> : null}
                      sx={{ minHeight: 48, mt: 1 }}
                    >
                      {status.state === 'submitting' ? 'Submitting…' : 'Register appointment'}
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
