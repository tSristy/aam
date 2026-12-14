'use client';

import '@fontsource-variable/outfit';
import '@fontsource-variable/plus-jakarta-sans';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  Avatar,
  Box,
  Divider,
  Drawer,
  IconButton,
  InputAdornment,
  ListItemIcon,
  Menu,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery
} from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import GridViewRoundedIcon from '@mui/icons-material/GridViewRounded';
import LocalHospitalOutlinedIcon from '@mui/icons-material/LocalHospitalOutlined';
import VolunteerActivismOutlinedIcon from '@mui/icons-material/VolunteerActivismOutlined';
import EventNoteOutlinedIcon from '@mui/icons-material/EventNoteOutlined';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import PhotoLibraryOutlinedIcon from '@mui/icons-material/PhotoLibraryOutlined';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import InsightsOutlinedIcon from '@mui/icons-material/InsightsOutlined';
import TimelineOutlinedIcon from '@mui/icons-material/TimelineOutlined';
import WorkspacesOutlinedIcon from '@mui/icons-material/WorkspacesOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import HandshakeOutlinedIcon from '@mui/icons-material/HandshakeOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import MailOutlineRoundedIcon from '@mui/icons-material/MailOutlineRounded';
import { apiFetch } from '../api/api';
import { PERMS, useAuth } from '../context/AuthContext';
import { adminTheme, tokens } from './theme';
import { FeedbackProvider } from './ui/Feedback';

const SIDEBAR_WIDTH = 248;

const NAV = [
  {
    group: 'Overview',
    items: [{ label: 'Dashboard', href: '/admin', icon: GridViewRoundedIcon }]
  },
  {
    group: 'Records',
    items: [
      { label: 'Patients', href: '/admin/patients', icon: LocalHospitalOutlinedIcon, perm: PERMS.PATIENTS_VIEW },
      { label: 'Volunteers', href: '/admin/volunteers', icon: VolunteerActivismOutlinedIcon, perm: PERMS.VOLUNTEERS },
      { label: 'Messages', href: '/admin/messages', icon: MailOutlineRoundedIcon, perm: PERMS.MESSAGES, badge: 'messages' }
    ]
  },
  {
    group: 'Website content',
    items: [
      { label: 'Event Management', href: '/admin/events', icon: EventNoteOutlinedIcon, perm: PERMS.EVENTS_VIEW },
      { label: 'Articles', href: '/admin/news', icon: ArticleOutlinedIcon, perm: PERMS.ARTICLES },
      { label: 'Moments', href: '/admin/moments', icon: PhotoLibraryOutlinedIcon, perm: PERMS.MOMENTS },
      { label: 'Image Management', href: '/admin/images', icon: ImageOutlinedIcon, perm: PERMS.IMAGES }
    ]
  },
  {
    group: 'Website pages',
    items: [
      { label: 'Impact Numbers', href: '/admin/site/stats', icon: InsightsOutlinedIcon, perm: PERMS.SITE_CONTENT },
      { label: 'Timeline', href: '/admin/site/timeline', icon: TimelineOutlinedIcon, perm: PERMS.SITE_CONTENT },
      { label: 'Programmes', href: '/admin/site/programs', icon: WorkspacesOutlinedIcon, perm: PERMS.SITE_CONTENT },
      { label: 'People', href: '/admin/site/people', icon: GroupsOutlinedIcon, perm: PERMS.SITE_CONTENT },
      { label: 'Partners', href: '/admin/site/partners', icon: HandshakeOutlinedIcon, perm: PERMS.SITE_CONTENT },
      { label: 'Foundation Info', href: '/admin/site/info', icon: InfoOutlinedIcon, perm: PERMS.SITE_CONTENT }
    ]
  },
  {
    group: 'Account',
    items: [{ label: 'Settings', href: '/admin/settings', icon: SettingsOutlinedIcon, perm: PERMS.PASSWORD }]
  }
];

/** Unread Contact-page messages, refreshed when the page changes. */
function useUnreadMessages(enabled, pathname) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!enabled) return undefined;
    let alive = true;
    apiFetch('/admin/messages?status=unread&limit=1')
      .then((res) => alive && setCount(res.meta?.unread || 0))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [enabled, pathname]);
  return count;
}

function initials(name = '') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || 'A';
}

function Sidebar({ onNavigate }) {
  const pathname = usePathname();
  const router = useRouter();
  const { can, logout } = useAuth();
  const unread = useUnreadMessages(can(PERMS.MESSAGES), pathname);

  const isActive = (href) => (href === '/admin' ? pathname === '/admin' : pathname.startsWith(href));

  return (
    <Stack sx={{ height: '100%', bgcolor: tokens.sidebar, color: tokens.sidebarText, px: 1.5, py: 2.5 }}>
      <Stack direction="row" spacing={1.25} alignItems="center" sx={{ px: 1.25, mb: 3 }}>
        <Box component="img" src="/aamf-logo.svg" alt="" sx={{ width: 34, height: 34, borderRadius: 1.5, bgcolor: '#fff', p: 0.4 }} />
        <Box>
          <Typography sx={{ color: '#fff', fontFamily: '"Outfit Variable", Outfit, sans-serif', fontWeight: 700, fontSize: '1.05rem', lineHeight: 1.1 }}>AAM Foundation</Typography>
          <Typography sx={{ color: tokens.sidebarMuted, fontSize: '.72rem', mt: 0.25 }}>Admin panel</Typography>
        </Box>
      </Stack>

      <Box component="nav" aria-label="Admin navigation" sx={{ flex: 1, overflowY: 'auto' }}>
        {NAV.map((section) => {
          const items = section.items.filter((item) => !item.perm || can(item.perm));
          if (!items.length) return null;
          return (
            <Box key={section.group} sx={{ mb: 1.75 }}>
              <Typography sx={{ px: 1.25, mb: 0.75, fontSize: '.7rem', letterSpacing: '.08em', textTransform: 'uppercase', color: tokens.sidebarMuted, fontWeight: 600 }}>
                {section.group}
              </Typography>
              {items.map((item) => {
                const active = isActive(item.href);
                const Icon = item.icon;
                return (
                  <Box
                    key={item.href}
                    component={Link}
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? 'page' : undefined}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.5,
                      px: 1.25,
                      py: 0.8,
                      mb: 0.25,
                      borderRadius: 2,
                      textDecoration: 'none',
                      color: active ? '#fff' : tokens.sidebarText,
                      bgcolor: active ? tokens.sidebarActive : 'transparent',
                      fontSize: '.9rem',
                      fontWeight: active ? 600 : 500,
                      transition: 'background-color .15s, color .15s',
                      '&:hover': { bgcolor: tokens.sidebarActive, color: '#fff' },
                      '&:focus-visible': { outline: '2px solid #fff', outlineOffset: -2 }
                    }}
                  >
                    <Icon sx={{ fontSize: 20, opacity: active ? 1 : 0.8, color: active ? tokens.sidebarIndicator : 'inherit' }} />
                    <Box component="span" sx={{ flex: 1 }}>{item.label}</Box>
                    {item.badge === 'messages' && unread > 0 && (
                      <Box component="span" aria-label={`${unread} unread`} sx={{ minWidth: 20, height: 20, px: 0.75, borderRadius: 10, bgcolor: tokens.accent, color: '#fff', fontSize: '.7rem', fontWeight: 700, display: 'grid', placeItems: 'center' }}>
                        {unread > 99 ? '99+' : unread}
                      </Box>
                    )}
                  </Box>
                );
              })}
            </Box>
          );
        })}
      </Box>

      <Box
        component="button"
        type="button"
        onClick={async () => {
          await logout();
          router.replace('/admin/login');
        }}
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          px: 1.25,
          py: 1,
          border: 0,
          borderRadius: 2,
          bgcolor: 'transparent',
          color: tokens.sidebarText,
          font: 'inherit',
          fontSize: '.9rem',
          cursor: 'pointer',
          '&:hover': { bgcolor: tokens.sidebarActive, color: '#fff' }
        }}
      >
        <LogoutRoundedIcon sx={{ fontSize: 20 }} />
        Logout
      </Box>
    </Stack>
  );
}

function TopBar({ onMenu, showMenu }) {
  const router = useRouter();
  const { admin, can, logout } = useAuth();
  const [anchor, setAnchor] = useState(null);
  const [query, setQuery] = useState('');

  // The top search jumps to patient records (or articles for content editors).
  const searchTarget = can(PERMS.PATIENTS_VIEW) ? '/admin/patients' : can(PERMS.ARTICLES) ? '/admin/news' : null;

  return (
    <Stack
      direction="row"
      alignItems="center"
      spacing={1.5}
      sx={{ position: 'sticky', top: 0, zIndex: 5, height: 64, px: { xs: 2, md: 3.5 }, bgcolor: 'rgba(255,255,255,.94)', backdropFilter: 'blur(8px)', borderBottom: `1px solid ${tokens.border}` }}
    >
      {showMenu && (
        <IconButton onClick={onMenu} aria-label="Open navigation" edge="start">
          <MenuRoundedIcon />
        </IconButton>
      )}
      {searchTarget && (
        <Box
          component="form"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            router.push(`${searchTarget}?search=${encodeURIComponent(query.trim())}`);
          }}
          sx={{ flex: 1, maxWidth: 360 }}
        >
          <TextField
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchTarget === '/admin/patients' ? 'Search patients by name or mobile' : 'Search articles'}
            size="small"
            fullWidth
            inputProps={{ 'aria-label': 'Search' }}
            sx={{ '& .MuiOutlinedInput-root': { bgcolor: tokens.subtle, '& fieldset': { borderColor: 'transparent' } } }}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchRoundedIcon sx={{ fontSize: 20, color: tokens.muted }} /></InputAdornment> }}
          />
        </Box>
      )}
      <Box sx={{ flex: 1 }} />
      <Tooltip title="View website">
        <IconButton component="a" href="/" target="_blank" rel="noopener" aria-label="View website" sx={{ border: `1px solid ${tokens.border}` }}>
          <OpenInNewRoundedIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Box
        component="button"
        type="button"
        onClick={(e) => setAnchor(e.currentTarget)}
        aria-label="Account menu"
        sx={{ display: 'flex', alignItems: 'center', gap: 1.25, border: 0, bgcolor: 'transparent', cursor: 'pointer', p: 0.5, borderRadius: 2, font: 'inherit', '&:hover': { bgcolor: tokens.subtle } }}
      >
        <Avatar sx={{ width: 36, height: 36, bgcolor: tokens.accentSoft, color: tokens.accent, fontSize: '.85rem', fontWeight: 700 }}>{initials(admin?.name)}</Avatar>
        <Box sx={{ textAlign: 'left', display: { xs: 'none', sm: 'block' } }}>
          <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.2 }}>{admin?.name}</Typography>
          <Typography variant="caption" color="text.secondary">{admin?.role === 'super_admin' ? 'Super Admin' : 'Admin'}</Typography>
        </Box>
      </Box>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }} slotProps={{ paper: { sx: { mt: 1, minWidth: 200, border: `1px solid ${tokens.border}` } } }}>
        <Box sx={{ px: 2, py: 1 }}>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>{admin?.name}</Typography>
          <Typography variant="caption" color="text.secondary">{admin?.username || admin?.email}</Typography>
        </Box>
        <Divider />
        <MenuItem component={Link} href="/admin/settings" onClick={() => setAnchor(null)}>
          <ListItemIcon><LockOutlinedIcon fontSize="small" /></ListItemIcon>
          Change password
        </MenuItem>
        <MenuItem
          onClick={async () => {
            setAnchor(null);
            await logout();
            router.replace('/admin/login');
          }}
        >
          <ListItemIcon><LogoutRoundedIcon fontSize="small" /></ListItemIcon>
          Logout
        </MenuItem>
      </Menu>
    </Stack>
  );
}

export function AdminThemeProvider({ children }) {
  return (
    <ThemeProvider theme={adminTheme}>
      <FeedbackProvider>{children}</FeedbackProvider>
    </ThemeProvider>
  );
}

export default function AdminLayout({ children }) {
  const isDesktop = useMediaQuery('(min-width:1100px)', { noSsr: true });
  const [open, setOpen] = useState(false);

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: tokens.canvas }}>
      {isDesktop ? (
        <Box component="aside" sx={{ position: 'fixed', inset: '0 auto 0 0', width: SIDEBAR_WIDTH, zIndex: 10 }}>
          <Sidebar />
        </Box>
      ) : (
        <Drawer open={open} onClose={() => setOpen(false)} slotProps={{ paper: { sx: { width: SIDEBAR_WIDTH, border: 0 } } }}>
          <Sidebar onNavigate={() => setOpen(false)} />
        </Drawer>
      )}

      <Box sx={{ ml: isDesktop ? `${SIDEBAR_WIDTH}px` : 0, minWidth: 0 }}>
        <TopBar showMenu={!isDesktop} onMenu={() => setOpen(true)} />
        <Box component="main" sx={{ px: { xs: 2, md: 4 }, py: { xs: 2.5, md: 4 }, maxWidth: 1440 }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}
