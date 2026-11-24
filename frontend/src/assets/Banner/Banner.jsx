'use client';

import Image from 'next/image';
import { Box, Button, Container, Stack, Typography } from '@mui/material';
import BtnUrlChange from '../Button/BtnUrlChange';

/**
 * img may be:
 *  - a static import (bundled fallback) → rendered with next/image
 *  - a managed image { url, srcset } from the backend (already compressed with
 *    responsive variants) → rendered as a plain <img srcset> to avoid re-optimising
 */
const Banner = ({ bannerHeight, text = {}, img, btnDetails, onBtnClick, alt = 'Amzad Ali Memorial Foundation' }) => {
  const { supportTitle, mainTitle, descriptionText } = text;
  const managed = img && typeof img === 'object' && 'url' in img && !img.static ? img : null;
  const staticImg = managed ? null : img?.static || img;

  return (
    <Box
      sx={{
        height: { xs: `calc(${bannerHeight} * 0.85)`, md: bannerHeight },
        minHeight: { xs: '20rem', md: 0 },
        width: '100%',
        position: 'relative',
        overflow: 'hidden',
        bgcolor: '#1e1e1e',
        '& .aamf-banner-image': { transition: 'transform 5s ease' },
        '&:hover .aamf-banner-image': { transform: 'scale(1.08)' }
      }}
    >
      {managed ? (
        <Box
          component="img"
          className="aamf-banner-image"
          src={managed.url}
          srcSet={managed.srcset || undefined}
          sizes="100vw"
          alt={alt}
          fetchPriority="high"
          decoding="async"
          sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
        />
      ) : staticImg ? (
        <Image className="aamf-banner-image" src={staticImg} alt={alt} fill priority sizes="100vw" style={{ objectFit: 'cover', objectPosition: 'center' }} />
      ) : null}

      <Box sx={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(30, 30, 30, 0.6)', zIndex: 1 }}>
        <Container sx={{ height: '100%' }}>
          <Stack
            direction="column"
            sx={{
              height: '100%',
              py: 2,
              justifyContent: 'center',
              alignItems: btnDetails ? 'flex-start' : 'center',
              textAlign: btnDetails ? 'left' : 'center'
            }}
          >
            <Typography component="p" fontSize={{ xs: '.9rem', md: '1.12rem' }} sx={{ color: 'white', fontWeight: 600 }}>
              {supportTitle || 'EST. 2005 • MYMENSINGH, BANGLADESH'}
            </Typography>
            <Typography component="h1" fontSize={{ xs: '1.75rem', sm: '2.25rem', md: '3rem' }} sx={{ textTransform: 'uppercase', color: 'white', fontWeight: 700, lineHeight: 1.2, my: 1 }}>
              {mainTitle || 'Amzad Ali Memorial Foundation'}
            </Typography>
            <Typography component="p" variant="h6" sx={{ color: 'white', fontWeight: 400, fontSize: { xs: '1rem', md: '1.25rem' } }}>
              {descriptionText || 'Serving Humanity with Compassion and Dedication.'}
            </Typography>
            {btnDetails ? (
              <Box sx={{ pt: 3 }}>
                {onBtnClick ? (
                  <Button
                    variant="contained"
                    onClick={onBtnClick}
                    startIcon={btnDetails.icon}
                    sx={{ bgcolor: '#76BA1B', px: 3.5, py: 1.1, fontWeight: 700, letterSpacing: '.04em', '&:hover': { bgcolor: '#65a116' } }}
                  >
                    {btnDetails.btnTitle}
                  </Button>
                ) : (
                  <BtnUrlChange btnDetails={btnDetails} />
                )}
              </Box>
            ) : null}
          </Stack>
        </Container>
      </Box>
    </Box>
  );
};

export default Banner;
