'use client';

import { useCallback, useEffect, useState } from 'react';
import { Box, Dialog, IconButton, Typography } from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';

/** Responsive thumbnail grid (in saved order) + keyboard-navigable lightbox. */
export default function ImageGallery({ images = [], alt = 'Photo', columns = { xs: 2, sm: 3, md: 4 }, variant = 'grid' }) {
  const [index, setIndex] = useState(null);
  const open = index !== null;
  const prev = useCallback(() => setIndex((i) => (i - 1 + images.length) % images.length), [images.length]);
  const next = useCallback(() => setIndex((i) => (i + 1) % images.length), [images.length]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, prev, next]);

  if (!images.length) return null;
  const current = open ? images[index] : null;
  const gridCols = Object.fromEntries(Object.entries(columns).map(([bp, n]) => [bp, `repeat(${n}, minmax(0, 1fr))`]));

  return (
    <>
      <Box sx={{ display: 'grid', gap: 1.25, gridTemplateColumns: gridCols }}>
        {images.map((img, i) => (
          <Box
            key={img.id || i}
            component="button"
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`Open photo ${i + 1} of ${images.length}`}
            sx={{
              p: 0,
              border: 0,
              cursor: 'zoom-in',
              borderRadius: 2,
              overflow: 'hidden',
              bgcolor: '#e9ecef',
              aspectRatio: variant === 'grid' ? '4 / 3' : undefined,
              gridColumn: variant === 'feature' && i === 0 ? { sm: 'span 2' } : undefined,
              gridRow: variant === 'feature' && i === 0 ? { sm: 'span 2' } : undefined,
              '&:hover img': { transform: 'scale(1.04)' },
              '&:focus-visible': { outline: '3px solid #76BA1B', outlineOffset: 2 },
            }}
          >
            <Box
              component="img"
              src={img.thumb_url || img.url}
              srcSet={img.srcset || undefined}
              sizes="(min-width: 900px) 25vw, 50vw"
              alt={img.alt_text || `${alt} ${i + 1}`}
              loading="lazy"
              decoding="async"
              sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', transition: 'transform .4s ease', aspectRatio: variant === 'feature' ? '4 / 3' : undefined }}
            />
          </Box>
        ))}
      </Box>

      <Dialog open={open} onClose={() => setIndex(null)} fullScreen PaperProps={{ sx: { bgcolor: 'rgba(10,10,12,.96)' } }} aria-label="Photo viewer">
        {current && (
          <Box sx={{ position: 'relative', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', p: { xs: 1, md: 6 } }}>
            <Box component="img" src={current.url} alt={current.alt_text || `${alt} ${index + 1}`} sx={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', borderRadius: 1 }} />
            <IconButton onClick={() => setIndex(null)} aria-label="Close" sx={{ position: 'absolute', top: 12, right: 12, color: '#fff', bgcolor: 'rgba(255,255,255,.1)' }}><CloseRoundedIcon /></IconButton>
            {images.length > 1 && (
              <>
                <IconButton onClick={prev} aria-label="Previous photo" sx={{ position: 'absolute', left: { xs: 4, md: 16 }, color: '#fff', bgcolor: 'rgba(255,255,255,.1)' }}><ChevronLeftRoundedIcon fontSize="large" /></IconButton>
                <IconButton onClick={next} aria-label="Next photo" sx={{ position: 'absolute', right: { xs: 4, md: 16 }, color: '#fff', bgcolor: 'rgba(255,255,255,.1)' }}><ChevronRightRoundedIcon fontSize="large" /></IconButton>
              </>
            )}
            <Typography sx={{ position: 'absolute', bottom: 16, color: 'rgba(255,255,255,.75)', fontSize: '.85rem' }}>{index + 1} / {images.length}</Typography>
          </Box>
        )}
      </Dialog>
    </>
  );
}
