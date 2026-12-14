'use client';

import { useState } from 'react';
import { Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, MenuItem, Stack, TextField, Tooltip, Typography } from '@mui/material';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import MailOutlineRoundedIcon from '@mui/icons-material/MailOutlineRounded';
import MarkEmailUnreadOutlinedIcon from '@mui/icons-material/MarkEmailUnreadOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import { apiFetch } from '../../api/api';
import { PERMS } from '../../context/AuthContext';
import { formatDateTime } from '../../lib/format';
import { RequirePermission } from '../ProtectedRoute';
import { tokens } from '../theme';
import { DataTable, SearchField, useServerList } from '../ui/DataTable';
import { EmptyState, useFeedback } from '../ui/Feedback';
import { DetailList, PageHeader } from '../ui/Layout';

const TOPICS = ['General inquiry', 'Healthcare and medicine', 'Free eye operations', 'Relief and welfare', 'Partnership or donation'];

function contactOf(m) {
  return m.email || m.phone || '—';
}

function MessagesInner() {
  const list = useServerList('/admin/messages', { initialSort: 'created_at' });
  const { confirm, notify } = useFeedback();
  const [open, setOpen] = useState(null);

  const setRead = async (m, isRead, { quiet = false } = {}) => {
    const res = await apiFetch(`/admin/messages/${m.id}`, { method: 'PATCH', body: JSON.stringify({ is_read: isRead }) });
    if (!quiet) notify(res.message);
    list.reload();
    return res.data;
  };

  const view = async (m) => {
    setOpen(m);
    if (!m.is_read) {
      try {
        setOpen(await setRead(m, true, { quiet: true }));
      } catch {
        /* the message still opens */
      }
    }
  };

  const remove = (m) =>
    confirm({
      title: 'Delete message?',
      message: `The message from ${m.name} will be permanently deleted.`,
      confirmLabel: 'Delete',
      onConfirm: async () => {
        const res = await apiFetch(`/admin/messages/${m.id}`, { method: 'DELETE' });
        notify(res.message);
        setOpen(null);
        list.reload();
      }
    });

  const columns = [
    {
      key: 'name',
      label: 'From',
      render: (r) => (
        <Stack direction="row" spacing={1.25} alignItems="center">
          <Box aria-label={r.is_read ? 'Read' : 'Unread'} sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: r.is_read ? 'transparent' : tokens.accent, flexShrink: 0 }} />
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="body2" sx={{ fontWeight: r.is_read ? 500 : 700 }}>{r.name}</Typography>
            <Typography variant="caption" color="text.secondary">{contactOf(r)}</Typography>
          </Box>
        </Stack>
      )
    },
    { key: 'topic', label: 'Topic', hideOn: 'md', render: (r) => <Chip size="small" label={r.topic} variant="outlined" /> },
    {
      key: 'message',
      label: 'Message',
      render: (r) => (
        <Typography variant="body2" color={r.is_read ? 'text.secondary' : 'text.primary'} sx={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', maxWidth: 420 }}>
          {r.message}
        </Typography>
      )
    },
    { key: 'created_at', label: 'Received', render: (r) => <Box component="span" sx={{ color: tokens.muted, whiteSpace: 'nowrap' }}>{formatDateTime(r.created_at)}</Box> },
    {
      key: 'actions',
      label: '',
      align: 'right',
      width: 96,
      render: (r) => (
        <Stack direction="row" spacing={0.5} justifyContent="flex-end" onClick={(e) => e.stopPropagation()}>
          {r.is_read && (
            <Tooltip title="Mark as unread">
              <IconButton size="small" onClick={() => setRead(r, false)} aria-label={`Mark message from ${r.name} as unread`}>
                <MarkEmailUnreadOutlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
          <Tooltip title="Delete">
            <IconButton size="small" onClick={() => remove(r)} aria-label={`Delete message from ${r.name}`} sx={{ color: 'error.main' }}>
              <DeleteOutlineRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>
      )
    }
  ];

  const unread = list.meta?.unread;

  return (
    <RequirePermission permission={PERMS.MESSAGES}>
      <PageHeader title="Messages" subtitle={`Sent from the website Contact page.${unread ? ` ${unread} unread.` : ''}`} />
      <DataTable
        list={list}
        columns={columns}
        onRowClick={view}
        toolbar={
          <>
            <SearchField value={list.search} onChange={list.setSearch} placeholder="Search name, phone, email or text" sx={{ flex: 1, maxWidth: { md: 420 } }} />
            <TextField select size="small" value={list.filters.status || ''} onChange={(e) => list.setFilters({ ...list.filters, status: e.target.value })} SelectProps={{ displayEmpty: true }} sx={{ minWidth: 150 }} inputProps={{ 'aria-label': 'Filter by read status' }}>
              <MenuItem value="">All messages</MenuItem>
              <MenuItem value="unread">Unread</MenuItem>
              <MenuItem value="read">Read</MenuItem>
            </TextField>
            <TextField select size="small" value={list.filters.topic || ''} onChange={(e) => list.setFilters({ ...list.filters, topic: e.target.value })} SelectProps={{ displayEmpty: true }} sx={{ minWidth: 200 }} inputProps={{ 'aria-label': 'Filter by topic' }}>
              <MenuItem value="">All topics</MenuItem>
              {TOPICS.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
            </TextField>
          </>
        }
        empty={<EmptyState icon={MailOutlineRoundedIcon} title={list.search ? 'No matching messages' : 'No messages yet'} message="Messages sent from the Contact page appear here." />}
      />

      <Dialog open={Boolean(open)} onClose={() => setOpen(null)} fullWidth maxWidth="sm">
        {open && (
          <>
            <DialogTitle sx={{ pb: 1 }}>{open.topic}</DialogTitle>
            <DialogContent>
              <DetailList
                items={[
                  { label: 'From', value: open.name },
                  { label: 'Phone', value: open.phone },
                  { label: 'Email', value: open.email },
                  { label: 'Received', value: formatDateTime(open.created_at) }
                ].filter((i) => i.value)}
              />
              <Box sx={{ mt: 2, p: 2, borderRadius: 2, bgcolor: tokens.subtle, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                <Typography variant="body2">{open.message}</Typography>
              </Box>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5, flexWrap: 'wrap', gap: 1 }}>
              <Button color="error" startIcon={<DeleteOutlineRoundedIcon />} onClick={() => remove(open)} sx={{ mr: 'auto' }}>Delete</Button>
              {open.phone && <Button variant="outlined" startIcon={<PhoneOutlinedIcon />} href={`tel:${open.phone}`}>Call</Button>}
              {open.email && (
                <Button variant="outlined" startIcon={<MailOutlineRoundedIcon />} href={`mailto:${open.email}?subject=${encodeURIComponent(`Re: ${open.topic}`)}`}>
                  Reply by email
                </Button>
              )}
              <Button variant="contained" onClick={() => setOpen(null)}>Close</Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </RequirePermission>
  );
}

export function MessageList() {
  return <MessagesInner />;
}
