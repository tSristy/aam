'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Alert, Box, Chip, Container, Stack, Typography } from '@mui/material';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import CollectionsOutlinedIcon from '@mui/icons-material/CollectionsOutlined';
import CameraAltOutlinedIcon from '@mui/icons-material/CameraAltOutlined';
import Banner from '../../assets/Banner/Banner';
import { myTheme } from '../../assets/Theme/myTheme';
import { PageLinks } from '../../components/public/Articles';
import { siteImage } from '../../lib/media';
import bannerImg from '../../img/Embaded/family.png';

function MomentCard({ item }) {
  const [cover, second, third] = item.images || [];
  return (
    <Box
      component={Link}
      href={`/moments/${encodeURIComponent(item.slug)}`}
      sx={{
        display: 'block',
        textDecoration: 'none',
        color: 'inherit',
        borderRadius: 3,
        overflow: 'hidden',
        bgcolor: '#fff',
        border: '1px solid #e9ecef',
        transition: 'box-shadow .2s, transform .2s',
        '&:hover': { boxShadow: '0 14px 34px rgba(0,0,0,.1)', transform: 'translateY(-2px)' },
        '&:hover img': { transform: 'scale(1.04)' },
        '&:focus-visible': { outline: `3px solid ${myTheme.palette.green}`, outlineOffset: 2 },
      }}
    >
      <Box sx={{ display: 'grid', gridTemplateColumns: second ? '2fr 1fr' : '1fr', gridTemplateRows: '1fr 1fr', gap: '3px', height: 230, bgcolor: '#e9ecef' }}>
        {[cover, second, third].filter(Boolean).map((img, i) => (
          <Box key={img.id || i} sx={{ overflow: 'hidden', gridRow: i === 0 ? 'span 2' : undefined, gridColumn: i === 0 ? '1' : '2', ...(i === 1 && !third ? { gridRow: 'span 2' } : {}) }}>
            <Box component="img" src={i === 0 ? img.url : img.thumb_url} srcSet={i === 0 ? img.srcset || undefined : undefined} sizes="(min-width: 900px) 25vw, 66vw" alt="" loading="lazy" decoding="async" sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', transition: 'transform .5s ease' }} />
          </Box>
        ))}
      </Box>
      <Stack spacing={0.75} sx={{ p: 2.25 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
          <Stack direction="row" spacing={0.75} alignItems="center" sx={{ minWidth: 0 }}>
            <PlaceOutlinedIcon sx={{ fontSize: 18, color: myTheme.palette.green, flexShrink: 0 }} />
            <Typography component="h3" sx={{ fontWeight: 700, color: myTheme.palette.textColor }} noWrap title={item.location || item.title}>
              {item.location || item.title}
            </Typography>
          </Stack>
          {item.year && <Chip size="small" label={item.year} sx={{ bgcolor: '#f0f7e6', color: '#4d7c0f', fontWeight: 700, flexShrink: 0 }} />}
        </Stack>
        <Stack direction="row" spacing={0.75} alignItems="center" sx={{ color: myTheme.palette.miniText }}>
          <CollectionsOutlinedIcon sx={{ fontSize: 16 }} />
          <Typography variant="body2">{item.images?.length || 0} photo{item.images?.length === 1 ? '' : 's'}</Typography>
        </Stack>
      </Stack>
    </Box>
  );
}

const CommunityMomentsPage = ({ items = [], meta, error = '', siteImages = {} }) => {
  const years = useMemo(() => [...new Set(items.map((m) => m.year).filter(Boolean))].sort((a, b) => String(b).localeCompare(String(a))), [items]);
  const [year, setYear] = useState('All');
  const shown = year === 'All' ? items : items.filter((m) => m.year === year);

  return (
    <Box sx={{ bgcolor: '#f6f7f9', pb: { xs: 6, md: 10 } }}>
      <Banner
        bannerHeight="24rem"
        img={siteImage(siteImages, 'moments.banner', bannerImg)}
        text={{ supportTitle: 'Moments of compassion', mainTitle: 'Moments', descriptionText: 'Photographs from our programmes across Mymensingh and beyond.' }}
        alt="Amzad Ali Memorial Foundation moments"
      />
      <Container maxWidth="lg" sx={{ pt: { xs: 4, md: 6 } }}>
        {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

        {years.length > 1 && (
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 3 }} role="group" aria-label="Filter by year">
            {['All', ...years].map((y) => (
              <Chip key={y} label={y} clickable onClick={() => setYear(y)} aria-pressed={year === y}
                sx={{ fontWeight: 600, bgcolor: year === y ? myTheme.palette.textColor : '#fff', color: year === y ? '#fff' : myTheme.palette.textColor, border: '1px solid #e2e5e9', '&:hover': { bgcolor: year === y ? '#000' : '#f3f4f6' } }} />
            ))}
          </Stack>
        )}

        {!shown.length && !error ? (
          <Stack alignItems="center" spacing={1} sx={{ py: 8, textAlign: 'center' }}>
            <CameraAltOutlinedIcon sx={{ fontSize: 40, color: '#b6bcc5' }} />
            <Typography sx={{ color: myTheme.palette.miniText }}>No moments have been published yet.</Typography>
          </Stack>
        ) : (
          <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' } }}>
            {shown.map((item) => <MomentCard key={item.id} item={item} />)}
          </Box>
        )}
        <PageLinks meta={meta} basePath="/moments" />
      </Container>
    </Box>
  );
};

export default CommunityMomentsPage;
