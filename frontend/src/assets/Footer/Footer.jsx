'use client';

import Link from 'next/link';
import { Box, Button, Container, Stack, Typography } from '@mui/material';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import { footerIcon, footerInfo, FactoryInfo } from './FooterData.jsx';
import logoImg from '../../img/logo/logo.svg';

const QUICK_LINKS = [
  { label: 'About us', href: '/about' },
  { label: 'Our work', href: '/our-work' },
  { label: 'Volunteer', href: '/volunteer' },
  { label: 'Moments', href: '/moments' },
  { label: 'News & Articles', href: '/news-articles' },
  { label: 'Top News', href: '/top-news' },
  { label: 'Contact', href: '/contact' },
];

const DEFAULT_PROGRAMS = [
  { name: 'Healthcare', slug: 'healthcare' },
  { name: 'Free Eye Operations', slug: 'free-eye-operations' },
  { name: 'Relief & Welfare', slug: 'relief-and-welfare' },
];

const linkSx = {
  color: '#b8bcc4',
  textDecoration: 'none',
  fontSize: '.9rem',
  lineHeight: 1.4,
  transition: 'color .15s',
  '&:hover, &:focus-visible': { color: '#fff' },
};

function Heading({ children }) {
  return (
    <Typography component="h2" sx={{ color: '#fff', fontSize: '.78rem', fontWeight: 600, letterSpacing: '.12em', textTransform: 'uppercase', mb: 2 }}>
      {children}
    </Typography>
  );
}

function LinkList({ links }) {
  return (
    <Stack component="ul" spacing={1.25} sx={{ listStyle: 'none', p: 0, m: 0 }}>
      {links.map((l) => (
        <li key={l.href}>
          <Box component={Link} href={l.href} sx={linkSx}>{l.label}</Box>
        </li>
      ))}
    </Stack>
  );
}

const Footer = ({ settings = {}, programs = [] }) => {
  const year = new Date().getFullYear();
  const programLinks = (programs.length ? programs : DEFAULT_PROGRAMS).map((p) => ({ label: p.name, href: `/our-work/${p.slug}` }));
  // Contact details are edited in Admin → Foundation Info; FooterData is the fallback.
  const contactItems = [
    settings.offices?.[0]?.address && { key: 'address', icon: footerInfo.find((i) => i.title !== 'Email' && i.title !== 'Mobile')?.icon, text: settings.offices[0].address },
    settings.phone && { key: 'phone', icon: footerInfo.find((i) => i.title === 'Mobile')?.icon, text: settings.phone, href: `tel:${settings.phone.replace(/[^\d+]/g, '')}` },
    settings.email && { key: 'email', icon: footerInfo.find((i) => i.title === 'Email')?.icon, text: settings.email, href: `mailto:${settings.email}` },
    settings.offices?.[1]?.address && { key: 'address2', icon: FactoryInfo.icon, text: settings.offices[1].address },
  ].filter(Boolean);
  const socialUrls = { Facebook: settings.social?.facebook, LinkedIn: settings.social?.linkedin, YouTube: settings.social?.youtube };
  const socials = footerIcon.map((i) => ({ ...i, url: socialUrls[i.label] || i.url })).filter((i) => i.url);
  return (
    <Box component="footer" sx={{ bgcolor: '#1f2124', color: '#b8bcc4' }}>
      <Container sx={{ pt: { xs: 6, md: 8 }, pb: { xs: 4, md: 6 } }}>
        <Box sx={{ display: 'grid', gap: { xs: 4.5, md: 5 }, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1.4fr 1fr 1fr 1.3fr' } }}>
          <Box>
            <Box component="img" src={logoImg?.src || logoImg} alt="Amzad Ali Memorial Foundation" sx={{ height: 44, width: 'auto', bgcolor: '#fff', borderRadius: 1.5, p: 0.5, mb: 2 }} />
            <Typography sx={{ fontSize: '.9rem', lineHeight: 1.7, maxWidth: 320 }}>
              Serving rural communities in Mymensingh since 2005 through healthcare, education and social welfare.
            </Typography>
            <Button
              component={Link}
              href="/appointment"
              variant="contained"
              startIcon={<CalendarMonthRoundedIcon />}
              sx={{ mt: 3, bgcolor: '#76BA1B', color: '#fff', textTransform: 'none', fontWeight: 600, borderRadius: 2, px: 2.5, boxShadow: 'none', '&:hover': { bgcolor: '#65a116', boxShadow: 'none' } }}
            >
              Appointment
            </Button>
          </Box>

          <Box component="nav" aria-label="Footer quick links">
            <Heading>Quick links</Heading>
            <LinkList links={QUICK_LINKS} />
          </Box>

          <Box component="nav" aria-label="Our programmes">
            <Heading>Our work</Heading>
            <LinkList links={programLinks} />
          </Box>

          <Box>
            <Heading>Reach us</Heading>
            <Stack spacing={1.5}>
              {(contactItems.length ? contactItems : footerInfo.map((item) => ({ key: item.title, icon: item.icon, text: item.description }))).map((item) => (
                <Stack key={item.key} direction="row" spacing={1.25} alignItems="flex-start">
                  <Box sx={{ color: '#76BA1B', display: 'flex', mt: '1px', '& svg': { fontSize: 18 } }}>{item.icon}</Box>
                  <Typography sx={{ fontSize: '.9rem', lineHeight: 1.5, overflowWrap: 'anywhere' }}>
                    {item.href ? <Box component="a" href={item.href} sx={linkSx}>{item.text}</Box> : item.text}
                  </Typography>
                </Stack>
              ))}
            </Stack>
            {socials.length > 0 && (
              <Stack direction="row" spacing={1} sx={{ mt: 2.5 }}>
                {socials.map((item) => (
                  <Box key={item.label} component="a" href={item.url} target="_blank" rel="noopener noreferrer" aria-label={item.label}
                    sx={{ width: 36, height: 36, borderRadius: '50%', display: 'grid', placeItems: 'center', border: '1px solid #3a3d42', color: '#b8bcc4', transition: 'all .15s', '& svg': { fontSize: '18px !important', color: 'inherit !important' }, '&:hover': { color: '#fff', borderColor: '#76BA1B', bgcolor: '#76BA1B' } }}>
                    {item.icon}
                  </Box>
                ))}
              </Stack>
            )}
          </Box>
        </Box>
      </Container>

      <Box sx={{ borderTop: '1px solid #2e3135' }}>
        <Container>
          <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems="center" spacing={1} sx={{ py: 2.5, textAlign: 'center' }}>
            <Typography sx={{ fontSize: '.8rem', color: '#8a8f98' }}>© {year} Amzad Ali Memorial Foundation. All rights reserved.</Typography>
            <Typography sx={{ fontSize: '.8rem', color: '#8a8f98' }}>Phulpur, Mymensingh, Bangladesh</Typography>
          </Stack>
        </Container>
      </Box>
    </Box>
  );
};

export default Footer;
