'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Box, Button, LinearProgress, Stack, Table, TableBody, TableCell, TableHead, TableRow, Tooltip, Typography } from '@mui/material';
import LocalHospitalOutlinedIcon from '@mui/icons-material/LocalHospitalOutlined';
import TodayOutlinedIcon from '@mui/icons-material/TodayOutlined';
import DateRangeOutlinedIcon from '@mui/icons-material/DateRangeOutlined';
import VolunteerActivismOutlinedIcon from '@mui/icons-material/VolunteerActivismOutlined';
import MailOutlineRoundedIcon from '@mui/icons-material/MailOutlineRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import EventNoteOutlinedIcon from '@mui/icons-material/EventNoteOutlined';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import { apiFetch } from '../api/api';
import { PERMS, useAuth } from '../context/AuthContext';
import { formatDate, formatDateTime } from '../lib/format';
import { tokens } from './theme';
import { EmptyState, ErrorBlock, LoadingBlock } from './ui/Feedback';
import { Card, PageHeader, StatCard } from './ui/Layout';

const EVENT_LABELS = { join_program: 'Join Our Program', winter_clothing: 'Winter Clothing', flood_relief: 'Flood Relief' };

function todayLabel() {
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dhaka', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
}

function shortDay(date) {
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short' }).format(new Date(`${date}T00:00:00Z`));
}

/** Simple bar chart of registrations per day. */
function DailyChart({ days }) {
  const max = Math.max(...days.map((d) => d.count), 1);
  const total = days.reduce((n, d) => n + d.count, 0);
  return (
    <Box>
      <Box
        role="img"
        aria-label={`Registrations over the last ${days.length} days: ${total} in total`}
        sx={{ display: 'grid', gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))`, gap: 0.75, alignItems: 'end', height: 160, pt: 2 }}
      >
        {days.map((d, i) => {
          const today = i === days.length - 1;
          return (
            <Tooltip key={d.date} title={`${shortDay(d.date)}: ${d.count}`} placement="top" arrow>
              <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', gap: 0.5 }}>
                {d.count > 0 && <Typography sx={{ fontSize: '.7rem', fontWeight: 600, color: tokens.muted, fontVariantNumeric: 'tabular-nums' }}>{d.count}</Typography>}
                <Box sx={{ width: '100%', maxWidth: 28, height: `${Math.max((d.count / max) * 100, d.count ? 4 : 1.5)}%`, borderRadius: '4px 4px 0 0', bgcolor: d.count ? (today ? tokens.accent : '#93C5FD') : tokens.border }} />
              </Box>
            </Tooltip>
          );
        })}
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))`, gap: 0.75, mt: 0.75, borderTop: `1px solid ${tokens.border}`, pt: 0.75 }}>
        {days.map((d, i) => (
          <Typography key={d.date} sx={{ fontSize: '.68rem', color: i === days.length - 1 ? tokens.accent : tokens.muted, fontWeight: i === days.length - 1 ? 700 : 400, textAlign: 'center', whiteSpace: 'nowrap' }}>
            {i % 2 === days.length % 2 || i === days.length - 1 ? (i === days.length - 1 ? 'Today' : shortDay(d.date)) : ''}
          </Typography>
        ))}
      </Box>
    </Box>
  );
}

function Row({ icon: Icon, tone = 'blue', title, detail, action }) {
  const tones = { blue: [tokens.accentSoft, tokens.accent], amber: ['#FFFBEB', '#B45309'], green: ['#F0FDF4', '#15803D'] };
  const [bg, fg] = tones[tone];
  return (
    <Stack direction="row" spacing={1.5} alignItems="center">
      <Box sx={{ width: 38, height: 38, borderRadius: 2, bgcolor: bg, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
        <Icon sx={{ fontSize: 20, color: fg }} />
      </Box>
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>{title}</Typography>
        <Typography variant="caption" sx={{ color: tone === 'amber' ? '#B45309' : tokens.muted, display: 'block' }}>{detail}</Typography>
      </Box>
      {action}
    </Stack>
  );
}

export default function AdminDashboard() {
  const { admin, can } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(
    () =>
      apiFetch('/admin/dashboard')
        .then((res) => {
          setData(res.data);
          setError('');
        })
        .catch((err) => setError(err.message)),
    []
  );
  useEffect(() => {
    load();
  }, [load]);

  const s = data?.stats || {};
  const diff = (s.patients_today ?? 0) - (s.patients_yesterday ?? 0);
  const cards = [
    can(PERMS.PATIENTS_VIEW) && {
      label: 'Registered today',
      value: s.patients_today,
      hint: data ? `${s.patients_yesterday ?? 0} yesterday${diff ? ` (${diff > 0 ? '+' : ''}${diff})` : ''}` : '',
      icon: TodayOutlinedIcon,
      href: '/admin/patients',
      highlight: true
    },
    can(PERMS.PATIENTS_VIEW) && { label: 'Last 7 days', value: s.patients_7d, hint: `${s.patients_30d ?? 0} in the last 30 days`, icon: DateRangeOutlinedIcon, href: '/admin/patients' },
    can(PERMS.PATIENTS_VIEW) && { label: 'All patient records', value: s.patients_total, hint: 'Every visit is its own record', icon: LocalHospitalOutlinedIcon, href: '/admin/patients' },
    can(PERMS.MESSAGES) && { label: 'Unread messages', value: s.messages_unread, hint: 'From the Contact page', icon: MailOutlineRoundedIcon, href: '/admin/messages' },
    can(PERMS.VOLUNTEERS) && { label: 'Volunteers', value: s.volunteers_total, hint: `${s.volunteers_new ?? 0} not contacted yet`, icon: VolunteerActivismOutlinedIcon, href: '/admin/volunteers' }
  ].filter(Boolean);

  const maxDept = Math.max(...(data?.top_departments || []).map((d) => d.count), 1);
  const showSide = can(PERMS.EVENTS_VIEW) || can(PERMS.MESSAGES) || can(PERMS.IMAGES);

  return (
    <>
      <PageHeader
        title={`Welcome back, ${admin?.name?.split(' ')[0] || 'Admin'}`}
        subtitle={todayLabel()}
        actions={
          <>
            {can(PERMS.ARTICLES) && (
              <Button variant="outlined" component={Link} href="/admin/news/new" startIcon={<AddRoundedIcon />}>
                Write article
              </Button>
            )}
            {can(PERMS.PATIENTS_CREATE) && (
              <Button variant="contained" component={Link} href="/admin/patients/new" startIcon={<AddRoundedIcon />}>
                Register patient
              </Button>
            )}
          </>
        }
      />

      {error && (
        <Box sx={{ mb: 3 }}>
          <ErrorBlock message={error} onRetry={load} />
        </Box>
      )}

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', lg: `repeat(${Math.max(Math.min(cards.length, 5), 1)}, minmax(0, 1fr))` }, gap: 2, mb: 2.5 }}>
        {cards.map((card) => (
          <StatCard key={card.label} {...card} value={data ? card.value ?? 0 : '…'} />
        ))}
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: showSide ? 'minmax(0, 2fr) minmax(0, 1fr)' : '1fr' }, gap: 2.5, alignItems: 'start' }}>
        <Stack spacing={2.5} sx={{ minWidth: 0 }}>
          {can(PERMS.PATIENTS_VIEW) && (
            <Card title="Registrations" subtitle="Last 14 days, Bangladesh time">
              {!data ? <LoadingBlock rows={1} height={160} /> : <DailyChart days={data.daily_registrations || []} />}
            </Card>
          )}

          {can(PERMS.PATIENTS_VIEW) && (
            <Card
              title="Latest registrations"
              padding={false}
              action={
                <Button size="small" variant="outlined" component={Link} href="/admin/patients">
                  View all
                </Button>
              }
            >
              {!data ? (
                <LoadingBlock rows={4} />
              ) : !data.recent_patients?.length ? (
                <EmptyState title="No registrations yet" message="Registrations from the website appointment form appear here." />
              ) : (
                <Box sx={{ overflowX: 'auto' }}>
                  <Table size="small" sx={{ '& td, & th': { px: 2.5 }, '& td': { py: 1.4 } }}>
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
                            <Typography component={Link} href={`/admin/patients/${p.id}`} variant="body2" sx={{ fontWeight: 600, color: tokens.accent, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}>
                              {p.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>{p.mobile}</Typography>
                          </TableCell>
                          <TableCell sx={{ color: tokens.muted, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>{p.patient_id}</TableCell>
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
        </Stack>

        {showSide && (
          <Stack spacing={2.5} sx={{ minWidth: 0 }}>
            {can(PERMS.EVENTS_VIEW) && (
              <Card
                title="Programme dates"
                subtitle="Shown on the website"
                action={
                  <Button size="small" variant="outlined" component={Link} href="/admin/events">
                    Manage
                  </Button>
                }
              >
                {!data ? (
                  <LoadingBlock rows={3} height={44} />
                ) : (
                  <Stack spacing={1.75}>
                    {(data.events || []).map((e) => (
                      <Row
                        key={e.key}
                        icon={e.is_past || !e.effective_date ? WarningAmberRoundedIcon : EventNoteOutlinedIcon}
                        tone={e.is_past || !e.effective_date ? 'amber' : 'blue'}
                        title={e.title || EVENT_LABELS[e.key]}
                        detail={
                          !e.effective_date
                            ? 'No date set — the website says “to be announced”'
                            : e.is_past
                              ? `${formatDate(e.effective_date)} has passed — set the next date`
                              : `${formatDate(e.effective_date)}${e.date_mode === 'auto' ? ' · automatic' : ''}`
                        }
                      />
                    ))}
                  </Stack>
                )}
              </Card>
            )}

            {can(PERMS.MESSAGES) && (
              <Card
                title="Unread messages"
                action={
                  <Button size="small" variant="outlined" component={Link} href="/admin/messages">
                    Open inbox
                  </Button>
                }
              >
                {!data ? (
                  <LoadingBlock rows={2} height={44} />
                ) : !data.unread_messages?.length ? (
                  <Row icon={CheckCircleOutlineRoundedIcon} tone="green" title="All caught up" detail="No unread messages." />
                ) : (
                  <Stack spacing={1.5} divider={<Box sx={{ borderTop: `1px solid ${tokens.border}` }} />}>
                    {data.unread_messages.map((m) => (
                      <Box key={m.id} component={Link} href="/admin/messages" sx={{ textDecoration: 'none', color: 'inherit', display: 'block', '&:hover .msg-name': { color: tokens.accent } }}>
                        <Stack direction="row" justifyContent="space-between" spacing={1}>
                          <Typography className="msg-name" variant="body2" sx={{ fontWeight: 600 }} noWrap>{m.name}</Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>{formatDate(m.created_at)}</Typography>
                        </Stack>
                        <Typography variant="caption" sx={{ color: tokens.accent, fontWeight: 600 }}>{m.topic}</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{m.message}</Typography>
                      </Box>
                    ))}
                  </Stack>
                )}
              </Card>
            )}

            {can(PERMS.IMAGES) && data?.missing_images?.length > 0 && (
              <Card
                title="Photos still to upload"
                subtitle="These places show a stand-in photo"
                action={
                  <Button size="small" variant="outlined" component={Link} href="/admin/images">
                    Upload
                  </Button>
                }
              >
                <Stack spacing={1.25}>
                  {data.missing_images.map((m) => (
                    <Row key={m.key} icon={ImageOutlinedIcon} title={m.label} detail={`${m.page} page`} />
                  ))}
                </Stack>
              </Card>
            )}

            {can(PERMS.PATIENTS_VIEW) && data?.top_departments?.length > 0 && (
              <Card title="Top departments" subtitle="Last 30 days">
                <Stack spacing={1.5}>
                  {data.top_departments.map((d) => (
                    <Box key={d.department}>
                      <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                        <Typography variant="body2">{d.department}</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{d.count}</Typography>
                      </Stack>
                      <LinearProgress variant="determinate" value={(d.count / maxDept) * 100} sx={{ height: 6, borderRadius: 3, bgcolor: tokens.subtle, '& .MuiLinearProgress-bar': { bgcolor: tokens.accent, borderRadius: 3 } }} />
                    </Box>
                  ))}
                </Stack>
              </Card>
            )}
          </Stack>
        )}
      </Box>
    </>
  );
}
