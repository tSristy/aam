'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Box, Button, LinearProgress, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import LocalHospitalOutlinedIcon from '@mui/icons-material/LocalHospitalOutlined';
import TodayOutlinedIcon from '@mui/icons-material/TodayOutlined';
import VolunteerActivismOutlinedIcon from '@mui/icons-material/VolunteerActivismOutlined';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import PhotoLibraryOutlinedIcon from '@mui/icons-material/PhotoLibraryOutlined';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import EventNoteOutlinedIcon from '@mui/icons-material/EventNoteOutlined';
import { apiFetch } from '../api/api';
import { PERMS, useAuth } from '../context/AuthContext';
import { formatDate, formatDateTime } from '../lib/format';
import { tokens } from './theme';
import { EmptyState, ErrorBlock, LoadingBlock } from './ui/Feedback';
import { Card, PageHeader, StatCard, StatusChip } from './ui/Layout';

const EVENT_LABELS = { join_program: 'Join Our Program', winter_clothing: 'Winter Clothing', flood_relief: 'Flood Relief' };

export default function AdminDashboard() {
  const { admin, can } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const fetchData = () =>
    apiFetch('/admin/dashboard')
      .then((res) => {
        setData(res.data);
        setError('');
      })
      .catch((err) => setError(err.message));
  useEffect(() => {
    fetchData();
  }, []);
  const load = fetchData;

  const s = data?.stats || {};
  const cards = [
    can(PERMS.PATIENTS_VIEW) && { label: 'Total patient records', value: s.patients_total, hint: 'All visits', icon: LocalHospitalOutlinedIcon, href: '/admin/patients' },
    can(PERMS.PATIENTS_VIEW) && { label: 'Registered today', value: s.patients_today, hint: `${s.patients_30d ?? 0} in last 30 days`, icon: TodayOutlinedIcon, href: '/admin/patients' },
    can(PERMS.VOLUNTEERS) && { label: 'Volunteers', value: s.volunteers_total, hint: `${s.volunteers_new ?? 0} new`, icon: VolunteerActivismOutlinedIcon, href: '/admin/volunteers' },
    can(PERMS.ARTICLES) && { label: 'Articles', value: s.articles_total, hint: 'News & stories', icon: ArticleOutlinedIcon, href: '/admin/news' },
    can(PERMS.MOMENTS) && { label: 'Moments', value: s.moments_total, hint: 'Gallery', icon: PhotoLibraryOutlinedIcon, href: '/admin/moments' }
  ].filter(Boolean);

  const maxDept = Math.max(...(data?.top_departments || []).map((d) => d.count), 1);

  return (
    <>
      <PageHeader
        title={`Welcome back, ${admin?.name?.split(' ')[0] || 'Admin'}!`}
        subtitle="Here's what's happening at the foundation today."
        actions={
          <>
            {can(PERMS.ARTICLES) && <Button variant="outlined" component={Link} href="/admin/news/new" startIcon={<AddRoundedIcon />}>New article</Button>}
            {can(PERMS.PATIENTS_CREATE) && <Button variant="contained" component={Link} href="/admin/patients/new" startIcon={<AddRoundedIcon />}>Add patient</Button>}
          </>
        }
      />

      {error && <Box sx={{ mb: 3 }}><ErrorBlock message={error} onRetry={load} /></Box>}

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: `repeat(${Math.min(cards.length, 5)}, 1fr)` }, gap: 2, mb: 3 }}>
        {cards.map((card, i) => (
          <StatCard key={card.label} {...card} tone={i} value={data ? card.value ?? 0 : '…'} />
        ))}
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 2fr) minmax(0, 1fr)' }, gap: 2.5 }}>
        {can(PERMS.PATIENTS_VIEW) && (
          <Card
            title="Recent appointments"
            subtitle="Latest patient registrations"
            padding={false}
            action={<Button size="small" variant="outlined" component={Link} href="/admin/patients">View all</Button>}
          >
            {!data ? (
              <LoadingBlock rows={4} />
            ) : !data.recent_patients?.length ? (
              <EmptyState title="No appointments yet" message="Registrations from the website appointment form will appear here." />
            ) : (
              <Box sx={{ overflowX: 'auto' }}>
                <Table size="small" sx={{ '& td, & th': { px: 2.5 }, '& td': { py: 1.5 } }}>
                  <TableHead>
                    <TableRow>
                      <TableCell>Patient</TableCell>
                      <TableCell>Patient ID</TableCell>
                      <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>Department</TableCell>
                      <TableCell>Registered</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {data.recent_patients.map((p) => (
                      <TableRow key={p.id} hover sx={{ '&:last-child td': { borderBottom: 0 } }}>
                        <TableCell>
                          <Typography component={Link} href={`/admin/patients/${p.id}`} variant="body2" sx={{ fontWeight: 600, color: '#1a56db', textDecoration: 'none' }}>{p.name}</Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>{p.mobile}</Typography>
                        </TableCell>
                        <TableCell sx={{ color: tokens.muted }}>{p.patient_id}</TableCell>
                        <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>{p.department}</TableCell>
                        <TableCell sx={{ color: tokens.muted, whiteSpace: 'nowrap' }}>{formatDateTime(p.registered_at)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            )}
          </Card>
        )}

        <Stack spacing={2.5}>
          {can(PERMS.EVENTS_VIEW) && (
            <Card title="Upcoming activities" action={<Button size="small" variant="outlined" component={Link} href="/admin/events">Manage</Button>}>
              {!data ? (
                <LoadingBlock rows={3} height={52} />
              ) : (
                <Stack spacing={1.5}>
                  {(data.events || []).map((e) => (
                    <Stack key={e.key} direction="row" spacing={1.5} alignItems="center">
                      <Box sx={{ width: 40, height: 40, borderRadius: 2, bgcolor: tokens.pastel.lavender, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                        <EventNoteOutlinedIcon sx={{ fontSize: 20, color: '#4338ca' }} />
                      </Box>
                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>{EVENT_LABELS[e.key]}</Typography>
                        <Typography variant="caption" color="text.secondary">{e.effective_date ? formatDate(e.effective_date) : 'Date not announced'}</Typography>
                      </Box>
                      <StatusChip status={e.date_mode} label={e.date_mode === 'auto' ? 'Auto' : e.date_mode === 'manual' ? 'Set' : 'TBA'} />
                    </Stack>
                  ))}
                </Stack>
              )}
            </Card>
          )}

          {can(PERMS.PATIENTS_VIEW) && (
            <Card title="Top departments" subtitle="Last 30 days">
              {!data ? (
                <LoadingBlock rows={3} height={28} />
              ) : !data.top_departments?.length ? (
                <Typography variant="body2" color="text.secondary">No registrations in the last 30 days.</Typography>
              ) : (
                <Stack spacing={1.5}>
                  {data.top_departments.map((d) => (
                    <Box key={d.department}>
                      <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                        <Typography variant="body2">{d.department}</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{d.count}</Typography>
                      </Stack>
                      <LinearProgress variant="determinate" value={(d.count / maxDept) * 100} sx={{ height: 6, borderRadius: 3, bgcolor: tokens.subtle, '& .MuiLinearProgress-bar': { bgcolor: tokens.accent, borderRadius: 3 } }} />
                    </Box>
                  ))}
                </Stack>
              )}
            </Card>
          )}
        </Stack>
      </Box>
    </>
  );
}
