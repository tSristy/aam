'use client';

import Link from 'next/link';
import { Box, Button, Chip, Paper, Stack, Typography } from '@mui/material';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import { tokens } from '../theme';

export function PageHeader({ title, subtitle, actions, backHref, backLabel = 'Back' }) {
  return (
    <Stack spacing={1.5} sx={{ mb: 3 }}>
      {backHref && (
        <Button
          component={Link}
          href={backHref}
          size="small"
          startIcon={<ArrowBackRoundedIcon fontSize="small" />}
          sx={{ alignSelf: 'flex-start', color: tokens.muted, px: 0.5, minHeight: 28, '&:hover': { background: 'transparent', color: tokens.ink } }}
        >
          {backLabel}
        </Button>
      )}
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h1" component="h1">{title}</Typography>
          {subtitle && <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{subtitle}</Typography>}
        </Box>
        {actions && <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>{actions}</Stack>}
      </Stack>
    </Stack>
  );
}

export function Card({ title, subtitle, action, children, padding = true, sx }) {
  return (
    <Paper sx={{ border: `1px solid ${tokens.border}`, borderRadius: `${tokens.radius}px`, overflow: 'hidden', ...sx }}>
      {(title || action) && (
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={2}
          sx={{ px: { xs: 2, md: 2.5 }, pt: 2.25, pb: padding ? 0 : 2 }}
        >
          <Box sx={{ minWidth: 0 }}>
            {title && <Typography variant="h3" component="h2">{title}</Typography>}
            {subtitle && <Typography variant="caption" color="text.secondary">{subtitle}</Typography>}
          </Box>
          {action}
        </Stack>
      )}
      <Box sx={padding ? { p: { xs: 2, md: 2.5 } } : undefined}>{children}</Box>
    </Paper>
  );
}

/** Number tile: label, big value, small note; links through when href is set. */
export function StatCard({ label, value, hint, icon: Icon, href, highlight = false }) {
  const content = (
    <Box
      sx={{
        p: 2.25,
        borderRadius: `${tokens.radius}px`,
        bgcolor: highlight ? tokens.accent : tokens.surface,
        border: `1px solid ${highlight ? tokens.accent : tokens.border}`,
        height: '100%',
        minHeight: 112,
        display: 'flex',
        flexDirection: 'column',
        transition: 'border-color .15s ease, box-shadow .15s ease',
        ...(href ? { '&:hover': { borderColor: highlight ? tokens.accentHover : tokens.borderStrong, boxShadow: '0 1px 3px rgba(15,23,42,.06)' } } : {})
      }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
        <Typography variant="body2" sx={{ color: highlight ? 'rgba(255,255,255,.85)' : tokens.muted, fontWeight: 500 }}>{label}</Typography>
        {Icon && (
          <Box sx={{ width: 32, height: 32, borderRadius: 2, display: 'grid', placeItems: 'center', bgcolor: highlight ? 'rgba(255,255,255,.15)' : tokens.accentSoft, flexShrink: 0 }}>
            <Icon sx={{ fontSize: 18, color: highlight ? '#fff' : tokens.accent }} />
          </Box>
        )}
      </Stack>
      <Typography sx={{ fontFamily: '"Outfit Variable", Outfit, sans-serif', fontSize: '1.9rem', fontWeight: 700, color: highlight ? '#fff' : tokens.ink, mt: 0.5, lineHeight: 1.1, fontVariantNumeric: 'tabular-nums' }}>
        {value ?? '—'}
      </Typography>
      {hint && <Typography variant="caption" sx={{ mt: 'auto', pt: 1, color: highlight ? 'rgba(255,255,255,.8)' : tokens.muted }}>{hint}</Typography>}
    </Box>
  );
  return href ? (
    <Box component={Link} href={href} sx={{ textDecoration: 'none', display: 'block', height: '100%', borderRadius: `${tokens.radius}px`, '&:focus-visible': { outline: `2px solid ${tokens.accent}`, outlineOffset: 2 } }}>
      {content}
    </Box>
  ) : (
    content
  );
}

/** Label/value rows for detail views. */
export function DetailList({ items }) {
  return (
    <Box component="dl" sx={{ m: 0, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '180px 1fr' }, rowGap: { xs: 0.5, sm: 1.75 }, columnGap: 2 }}>
      {items.filter(Boolean).map(({ label, value }) => (
        <Box key={label} sx={{ display: 'contents' }}>
          <Typography component="dt" variant="body2" color="text.secondary" sx={{ pt: { xs: 1.25, sm: 0 } }}>{label}</Typography>
          <Typography component="dd" variant="body2" sx={{ m: 0, fontWeight: 500, overflowWrap: 'anywhere' }}>{value ?? '—'}</Typography>
        </Box>
      ))}
    </Box>
  );
}

const STATUS_STYLES = {
  published: { bg: '#DCFCE7', fg: '#15803D' },
  draft: { bg: '#f3f4f6', fg: '#4b5563' },
  new: { bg: '#e8f0fe', fg: '#1a56db' },
  contacted: { bg: '#fff4e5', fg: '#b45309' },
  active: { bg: '#DCFCE7', fg: '#15803D' },
  inactive: { bg: '#f3f4f6', fg: '#6b7280' },
  auto: { bg: '#eef1fb', fg: '#4338ca' },
  manual: { bg: '#DCFCE7', fg: '#15803D' },
  none: { bg: '#f3f4f6', fg: '#6b7280' },
  website: { bg: '#eef1fb', fg: '#4338ca' },
  admin: { bg: '#fdf1e7', fg: '#b45309' }
};

export function StatusChip({ status, label }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.draft;
  return (
    <Box
      component="span"
      sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, px: 1, py: 0.25, borderRadius: 1.5, bgcolor: style.bg, color: style.fg, fontSize: '.75rem', fontWeight: 600, whiteSpace: 'nowrap', textTransform: 'capitalize' }}
    >
      <Box component="span" sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: style.fg }} />
      {label || status}
    </Box>
  );
}
