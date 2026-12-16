'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Alert, Box, Button, CircularProgress, IconButton, InputAdornment, Stack, Typography } from '@mui/material';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import { useAuth } from '../context/AuthContext';
import { tokens } from './theme';
import { TextInput } from './ui/Fields';

function safeNext(value) {
  // Only allow in-app admin paths (prevents open redirects).
  return value && /^\/admin(\/|$)/.test(value) && !value.startsWith('//') ? value : '/admin';
}

export default function AdminLogin() {
  const router = useRouter();
  const params = useSearchParams();
  const { login, isLoggedIn, loading } = useAuth();
  const [form, setForm] = useState({ identifier: '', password: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!loading && isLoggedIn) router.replace(safeNext(params.get('next')));
  }, [loading, isLoggedIn, router, params]);

  async function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = {};
    if (!form.identifier.trim()) nextErrors.identifier = 'Enter your username or email.';
    if (!form.password) nextErrors.password = 'Enter your password.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setError('');
    setSubmitting(true);
    try {
      await login(form.identifier.trim(), form.password);
      router.replace(safeNext(params.get('next')));
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
      <Box sx={{ display: { xs: 'none', md: 'flex' }, flexDirection: 'column', justifyContent: 'space-between', p: 5, bgcolor: tokens.sidebar, color: '#fff' }}>
        <Stack direction="row" spacing={1.25} alignItems="center">
          <Box component="img" src="/aamf-mark.svg" alt="" sx={{ width: 36, height: 36, borderRadius: 1.5, bgcolor: '#fff', p: 0.4 }} />
          <Typography sx={{ fontFamily: '"Outfit Variable", Outfit, sans-serif', fontWeight: 700, fontSize: '1.1rem' }}>AAM Foundation</Typography>
        </Stack>
        <Box>
          <Typography sx={{ fontFamily: '"Outfit Variable", Outfit, sans-serif', fontSize: '2.2rem', fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.2, maxWidth: 420 }}>
            Manage patients, events and stories in one place.
          </Typography>
          <Typography sx={{ color: tokens.sidebarText, mt: 1.5, maxWidth: 420 }}>
            Amzad Ali Memorial Foundation administration — healthcare, welfare and community programmes.
          </Typography>
        </Box>
        <Typography variant="caption" sx={{ color: tokens.sidebarMuted }}>Since 2005 · Phulpur, Mymensingh</Typography>
      </Box>

      <Stack justifyContent="center" alignItems="center" sx={{ p: { xs: 3, sm: 6 } }}>
        <Box component="form" noValidate onSubmit={handleSubmit} sx={{ width: '100%', maxWidth: 380 }}>
          <Typography variant="h1" component="h1">Sign in</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, mb: 3.5 }}>
            Use the administrator account you were given.
          </Typography>

          <Stack spacing={2.25}>
            {error && <Alert severity="error" sx={{ borderRadius: 2.5 }}>{error}</Alert>}
            <TextInput
              id="login-identifier"
              label="Username or email"
              autoComplete="username"
              autoFocus
              value={form.identifier}
              error={errors.identifier}
              onChange={(e) => setForm({ ...form, identifier: e.target.value })}
            />
            <TextInput
              id="login-password"
              label="Password"
              type={show ? 'text' : 'password'}
              autoComplete="current-password"
              value={form.password}
              error={errors.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} edge="end" size="small">
                      {show ? <VisibilityOffOutlinedIcon fontSize="small" /> : <VisibilityOutlinedIcon fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />
            <Button type="submit" variant="contained" size="large" disabled={submitting} sx={{ minHeight: 46 }} startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : null}>
              {submitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </Stack>
        </Box>
      </Stack>
    </Box>
  );
}
