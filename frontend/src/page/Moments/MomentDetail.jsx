'use client';

import Link from 'next/link';
import { Box, Button, Chip, Container, Stack, Typography } from '@mui/material';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import { myTheme } from '../../assets/Theme/myTheme';
import ImageGallery from '../../components/public/ImageGallery';

export default function MomentDetail({ item }) {
  return (
    <Box sx={{ bgcolor: '#f6f7f9', minHeight: '70vh', py: { xs: 4, md: 7 } }}>
      <Container maxWidth="lg">
        <Button component={Link} href="/moments" startIcon={<ArrowBackRoundedIcon />} sx={{ mb: 2, textTransform: 'none', color: '#4d7c0f', fontWeight: 700 }}>
          All moments
        </Button>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="space-between" alignItems={{ sm: 'flex-end' }} sx={{ mb: 3 }}>
          <Box>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ color: myTheme.palette.green, mb: 0.5 }}>
              <PlaceOutlinedIcon />
              <Typography sx={{ fontWeight: 700, letterSpacing: '.04em' }}>{item.location}</Typography>
            </Stack>
            <Typography component="h1" sx={{ fontSize: { xs: '1.8rem', md: '2.5rem' }, fontWeight: 800, color: myTheme.palette.textColor, lineHeight: 1.2 }}>
              {item.title}
            </Typography>
          </Box>
          <Stack direction="row" spacing={1}>
            {item.year && <Chip label={item.year} sx={{ bgcolor: '#f0f7e6', color: '#4d7c0f', fontWeight: 700 }} />}
            <Chip label={`${item.images?.length || 0} photos`} variant="outlined" />
          </Stack>
        </Stack>
        <ImageGallery images={item.images} alt={item.location || item.title} variant="feature" columns={{ xs: 2, sm: 3, md: 4 }} />
      </Container>
    </Box>
  );
}
