'use client';

import { useEffect, useRef, useState } from 'react';
import { Box, Button, Chip, CircularProgress, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import { apiFetch } from '../../api/api';
import { PERMS } from '../../context/AuthContext';
import { RequirePermission } from '../ProtectedRoute';
import { tokens } from '../theme';
import { ErrorBlock, LoadingBlock, useFeedback } from '../ui/Feedback';
import { Card, PageHeader } from '../ui/Layout';

function SlotCard({ slot, onChange }) {
  const { notify, confirm } = useFeedback();
  const input = useRef(null);
  const [busy, setBusy] = useState(false);

  const upload = async (files) => {
    if (!files?.length) return;
    setBusy(true);
    const body = new FormData();
    Array.from(files).forEach((f) => body.append('images', f));
    try {
      const res = await apiFetch(`/admin/site-images/${encodeURIComponent(slot.key)}`, { method: 'POST', body });
      onChange(res.data);
      notify(res.message);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const reorder = async (from, to) => {
    const ids = slot.images.map((i) => i.id);
    const [moved] = ids.splice(from, 1);
    ids.splice(to, 0, moved);
    try {
      const res = await apiFetch(`/admin/site-images/${encodeURIComponent(slot.key)}/order`, { method: 'PUT', body: JSON.stringify({ order: ids }) });
      onChange(res.data);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const remove = (img) =>
    confirm({
      title: 'Remove image?',
      message: slot.multiple ? 'The image is removed from this gallery.' : 'The page will fall back to its built-in default image.',
      confirmLabel: 'Remove',
      onConfirm: async () => {
        const res = await apiFetch(`/admin/site-images/image/${img.id}`, { method: 'DELETE' });
        onChange({ ...slot, images: slot.images.filter((i) => i.id !== img.id) });
        notify(res.message);
      }
    });

  return (
    <Card
      title={slot.label}
      subtitle={slot.multiple ? `${slot.images.length} images · ordered gallery` : 'Single image'}
      action={
        <Button size="small" variant="outlined" startIcon={busy ? <CircularProgress size={14} /> : <CloudUploadOutlinedIcon fontSize="small" />} disabled={busy} onClick={() => input.current?.click()}>
          {slot.multiple ? 'Add' : slot.images.length ? 'Replace' : 'Upload'}
        </Button>
      }
    >
      <input ref={input} type="file" hidden accept="image/jpeg,image/png,image/webp" multiple={slot.multiple} onChange={(e) => { upload(e.target.files); e.target.value = ''; }} />
      {!slot.images.length ? (
        <Box sx={{ p: 3, borderRadius: 2.5, border: `1px dashed ${tokens.borderStrong}`, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">Using the built-in default image.</Typography>
        </Box>
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: slot.multiple ? 'repeat(auto-fill, minmax(110px, 1fr))' : '1fr', gap: 1.25 }}>
          {slot.images.map((img, i) => (
            <Box key={img.id} sx={{ position: 'relative', borderRadius: 2, overflow: 'hidden', aspectRatio: slot.multiple ? '1' : '16 / 9', bgcolor: tokens.subtle, '&:hover .acts': { opacity: 1 } }}>
              <Box component="img" src={img.thumb_url} alt="" loading="lazy" sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
              <Stack className="acts" direction="row" justifyContent="space-between" sx={{ position: 'absolute', insetInline: 0, bottom: 0, p: 0.25, bgcolor: 'rgba(21,23,28,.6)', opacity: { xs: 1, md: 0 }, transition: 'opacity .15s' }}>
                {slot.multiple ? <IconButton size="small" aria-label="Move left" disabled={i === 0} onClick={() => reorder(i, i - 1)} sx={{ color: '#fff' }}><ChevronLeftRoundedIcon fontSize="small" /></IconButton> : <span />}
                <Tooltip title="Remove"><IconButton size="small" aria-label="Remove image" onClick={() => remove(img)} sx={{ color: '#fff' }}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton></Tooltip>
                {slot.multiple ? <IconButton size="small" aria-label="Move right" disabled={i === slot.images.length - 1} onClick={() => reorder(i, i + 1)} sx={{ color: '#fff' }}><ChevronRightRoundedIcon fontSize="small" /></IconButton> : <span />}
              </Stack>
            </Box>
          ))}
        </Box>
      )}
      {slot.images[0]?.legacy_path && !slot.multiple && (
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>Migrated from {slot.images[0].legacy_path}</Typography>
      )}
    </Card>
  );
}

function SiteImagesInner() {
  const [slots, setSlots] = useState(null);
  const [error, setError] = useState('');

  const load = () =>
    apiFetch('/admin/site-images')
      .then((res) => {
        setSlots(res.data);
        setError('');
      })
      .catch((err) => setError(err.message));
  useEffect(() => {
    load();
  }, []);

  const pages = slots ? [...new Set(slots.map((s) => s.page))] : [];

  return (
    <RequirePermission permission={PERMS.IMAGES}>
      <PageHeader title="Image Management" subtitle="Banner and section images used across the website. Uploads are compressed and resized automatically." />
      {error ? (
        <ErrorBlock message={error} onRetry={load} />
      ) : !slots ? (
        <Card><LoadingBlock rows={4} height={120} /></Card>
      ) : (
        <Stack spacing={4}>
          {pages.map((page) => (
            <Box key={page}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                <Typography variant="h2">{page}</Typography>
                <Chip size="small" label={`${slots.filter((s) => s.page === page).length} slots`} sx={{ bgcolor: tokens.subtle }} />
              </Stack>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))', xl: 'repeat(3, minmax(0, 1fr))' }, gap: 2 }}>
                {slots
                  .filter((s) => s.page === page)
                  .sort((a, b) => Number(b.multiple) - Number(a.multiple))
                  .map((slot) => (
                    <Box key={slot.key} sx={{ gridColumn: slot.multiple ? '1 / -1' : undefined }}>
                      <SlotCard slot={slot} onChange={(next) => setSlots((all) => all.map((s) => (s.key === next.key ? next : s)))} />
                    </Box>
                  ))}
              </Box>
            </Box>
          ))}
        </Stack>
      )}
    </RequirePermission>
  );
}

// Guard first so no data is requested without permission.
export default function SiteImages() {
  return (
    <RequirePermission permission={PERMS.IMAGES}>
      <SiteImagesInner />
    </RequirePermission>
  );
}
