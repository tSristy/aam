'use client';

import { useEffect, useRef, useState } from 'react';
import { Box, Button, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import AddPhotoAlternateRoundedIcon from '@mui/icons-material/AddPhotoAlternateRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import DragIndicatorRoundedIcon from '@mui/icons-material/DragIndicatorRounded';
import { tokens } from '../theme';

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_MB = 15;

let keySeq = 0;
const nextKey = () => `img-${++keySeq}`;

/** Converts API images into manager items. */
export function toImageItems(images = []) {
  return images.map((img) => ({ key: nextKey(), kind: 'existing', id: img.id, url: img.thumb_url || img.url }));
}

/**
 * Appends new files to the FormData (field "images") and the final order as
 * "image_order" — e.g. ["existing:12","new:0","existing:7"]. The API keeps
 * existing images that are listed, removes the rest and inserts new ones.
 */
export function appendImagePayload(formData, items) {
  let newIndex = 0;
  const order = items.map((item) => {
    if (item.kind === 'existing') return `existing:${item.id}`;
    formData.append('images', item.file, item.file.name);
    return `new:${newIndex++}`;
  });
  formData.append('image_order', JSON.stringify(order));
}

export default function ImageManager({ items, onChange, error, max = 20, label = 'Images', hint }) {
  const inputRef = useRef(null);
  const [dragKey, setDragKey] = useState(null);
  const [overKey, setOverKey] = useState(null);
  const [localError, setLocalError] = useState('');
  const urls = useRef(new Set());

  // Revoke preview URLs when the component goes away.
  useEffect(() => {
    const created = urls.current;
    return () => created.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  const addFiles = (fileList) => {
    setLocalError('');
    const files = Array.from(fileList || []);
    const accepted = [];
    for (const file of files) {
      if (!ACCEPTED.includes(file.type)) {
        setLocalError(`"${file.name}" is not a JPG, PNG or WEBP image.`);
        continue;
      }
      if (file.size > MAX_MB * 1024 * 1024) {
        setLocalError(`"${file.name}" is larger than ${MAX_MB} MB.`);
        continue;
      }
      const preview = URL.createObjectURL(file);
      urls.current.add(preview);
      accepted.push({ key: nextKey(), kind: 'new', file, url: preview });
    }
    const room = Math.max(max - items.length, 0);
    if (accepted.length > room) setLocalError(`You can add up to ${max} images.`);
    onChange([...items, ...accepted.slice(0, room)]);
  };

  const remove = (key) => {
    const item = items.find((i) => i.key === key);
    if (item?.kind === 'new') {
      URL.revokeObjectURL(item.url);
      urls.current.delete(item.url);
    }
    onChange(items.filter((i) => i.key !== key));
  };

  const move = (from, to) => {
    if (to < 0 || to >= items.length || from === to) return;
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onChange(next);
  };

  const onDrop = (targetKey) => {
    if (!dragKey || dragKey === targetKey) return;
    move(items.findIndex((i) => i.key === dragKey), items.findIndex((i) => i.key === targetKey));
  };

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="baseline" sx={{ mb: 0.75 }}>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>{label}</Typography>
        <Typography variant="caption" color="text.secondary">{items.length}/{max} · first image is the cover</Typography>
      </Stack>

      <Box
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes('Files')) e.preventDefault();
        }}
        onDrop={(e) => {
          if (e.dataTransfer.files?.length) {
            e.preventDefault();
            addFiles(e.dataTransfer.files);
          }
        }}
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(132px, 1fr))',
          gap: 1.5,
          p: 1.5,
          border: `1px dashed ${error || localError ? '#d93f3f' : tokens.borderStrong}`,
          borderRadius: 3,
          bgcolor: tokens.subtle
        }}
      >
        {items.map((item, index) => (
          <Box
            key={item.key}
            draggable
            onDragStart={(e) => {
              setDragKey(item.key);
              e.dataTransfer.effectAllowed = 'move';
            }}
            onDragEnd={() => {
              setDragKey(null);
              setOverKey(null);
            }}
            onDragOver={(e) => {
              if (dragKey) {
                e.preventDefault();
                setOverKey(item.key);
              }
            }}
            onDrop={(e) => {
              if (dragKey) {
                e.preventDefault();
                e.stopPropagation();
                onDrop(item.key);
                setOverKey(null);
              }
            }}
            sx={{
              position: 'relative',
              aspectRatio: '1',
              borderRadius: 2.5,
              overflow: 'hidden',
              bgcolor: '#fff',
              border: `2px solid ${overKey === item.key ? tokens.accent : 'transparent'}`,
              opacity: dragKey === item.key ? 0.4 : 1,
              cursor: 'grab',
              boxShadow: '0 1px 2px rgba(0,0,0,.06)',
              '&:hover .img-actions': { opacity: 1 }
            }}
          >
            <Box component="img" src={item.url} alt={`Image ${index + 1}`} sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', pointerEvents: 'none' }} />
            <Box sx={{ position: 'absolute', top: 6, left: 6, px: 0.75, borderRadius: 1, bgcolor: 'rgba(21,23,28,.75)', color: '#fff', fontSize: '.7rem', fontWeight: 600 }}>
              {index === 0 ? 'Cover' : index + 1}
              {item.kind === 'new' && ' · new'}
            </Box>
            <DragIndicatorRoundedIcon sx={{ position: 'absolute', top: 6, right: 6, color: '#fff', fontSize: 18, filter: 'drop-shadow(0 1px 2px rgba(0,0,0,.5))' }} />
            <Stack
              className="img-actions"
              direction="row"
              justifyContent="space-between"
              sx={{ position: 'absolute', insetInline: 0, bottom: 0, p: 0.5, bgcolor: 'rgba(21,23,28,.6)', opacity: { xs: 1, md: 0 }, transition: 'opacity .15s' }}
            >
              <Tooltip title="Move left"><span><IconButton size="small" aria-label="Move image left" disabled={index === 0} onClick={() => move(index, index - 1)} sx={{ color: '#fff' }}><ChevronLeftRoundedIcon fontSize="small" /></IconButton></span></Tooltip>
              <Tooltip title="Remove"><IconButton size="small" aria-label="Remove image" onClick={() => remove(item.key)} sx={{ color: '#fff' }}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton></Tooltip>
              <Tooltip title="Move right"><span><IconButton size="small" aria-label="Move image right" disabled={index === items.length - 1} onClick={() => move(index, index + 1)} sx={{ color: '#fff' }}><ChevronRightRoundedIcon fontSize="small" /></IconButton></span></Tooltip>
            </Stack>
          </Box>
        ))}

        {items.length < max && (
          <Button
            onClick={() => inputRef.current?.click()}
            sx={{ aspectRatio: '1', flexDirection: 'column', gap: 0.5, border: `1px dashed ${tokens.borderStrong}`, borderRadius: 2.5, bgcolor: '#fff', color: tokens.muted, '&:hover': { bgcolor: '#fff', borderColor: tokens.ink, color: tokens.ink } }}
          >
            <AddPhotoAlternateRoundedIcon />
            <Typography variant="caption" sx={{ fontWeight: 600 }}>Add images</Typography>
            <Typography variant="caption" sx={{ fontSize: '.68rem' }}>or drop files here</Typography>
          </Button>
        )}
      </Box>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED.join(',')}
        multiple
        hidden
        onChange={(e) => {
          addFiles(e.target.files);
          e.target.value = '';
        }}
      />
      <Typography variant="caption" color={error || localError ? 'error' : 'text.secondary'} sx={{ display: 'block', mt: 0.75 }}>
        {error || localError || hint || `JPG, PNG or WEBP, up to ${MAX_MB} MB each. Drag to reorder. Images are compressed automatically.`}
      </Typography>
    </Box>
  );
}
