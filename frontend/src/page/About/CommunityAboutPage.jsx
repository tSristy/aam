'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Box, Button, Container, Stack, Typography } from '@mui/material';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import TrackChangesRoundedIcon from '@mui/icons-material/TrackChangesRounded';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import Banner from '../../assets/Banner/Banner';
import { myTheme } from '../../assets/Theme/myTheme';
import DonateModal from '../../assets/Modal/DonateModal';
import ImageGallery from '../../components/public/ImageGallery';
import { PartnerStrip, PeopleGrid, SectionTitle } from '../../components/public/SiteSections';
import { siteImage } from '../../lib/media';
import bannerImg from '../../img/Embaded/9.jpg';
import dadaImg from '../../img/Embaded/dada.png';
import familyImg from '../../img/Embaded/family.png';
import certificateImg from '../../img/Embaded/certificate.png';

const INK = myTheme.palette.textColor;
const MUTED = myTheme.palette.miniText;
const GREEN = myTheme.palette.green;

function longDate(value) {
  if (!value) return '';
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${value}T00:00:00Z`));
}

function Img({ img, alt, sx }) {
  if (!img) return null;
  return <Box component="img" src={img.url} srcSet={img.srcset || undefined} sizes="(min-width: 900px) 40vw, 100vw" alt={alt} loading="lazy" decoding="async" sx={{ width: '100%', display: 'block', objectFit: 'cover', ...sx }} />;
}

const CommunityAboutPage = ({ site = {}, siteImages = {} }) => {
  const [donateOpen, setDonateOpen] = useState(false);
  const s = site.settings || {};
  const founded = s.founded_year || 2005;
  const milestones = (site.timeline || []).filter((t) => t.is_milestone).sort((a, b) => a.year - b.year);
  const founder = siteImage(siteImages, 'about.founder', dadaImg);
  const family = siteImage(siteImages, 'about.family', familyImg);
  const certificate = siteImage(siteImages, 'about.certificate', certificateImg);

  return (
    <>
      <DonateModal open={donateOpen} onClose={() => setDonateOpen(false)} />
      <Banner
        bannerHeight="28rem"
        img={siteImage(siteImages, 'about.banner', bannerImg)}
        alt="Amzad Ali Memorial Foundation community programme"
        text={{ supportTitle: `Our story • Since ${founded}`, mainTitle: 'About us', descriptionText: 'Keeping one man’s spirit of service alive in rural Mymensingh.' }}
      />

      {/* Story */}
      <Box sx={{ py: { xs: 6, md: 10 } }}>
        <Container>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.1fr 1fr' }, gap: { xs: 4, md: 8 }, alignItems: 'center' }}>
            <Box>
              <SectionTitle eyebrow={`Founded ${founded}`} title="How it began" />
              <Stack spacing={2}>
                {(s.story || []).map((p, i) => (
                  <Typography key={i} sx={{ color: MUTED, lineHeight: 1.85, fontSize: '1.02rem' }}>{p}</Typography>
                ))}
              </Stack>
            </Box>
            <Img img={family} alt="The family of Amzad Ali Miah" sx={{ borderRadius: 3, maxHeight: 460 }} />
          </Box>
        </Container>
      </Box>

      {/* Founder tribute */}
      <Box sx={{ py: { xs: 6, md: 9 }, bgcolor: myTheme.palette.blue }}>
        <Container>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '320px 1fr' }, gap: { xs: 4, md: 7 }, alignItems: 'center' }}>
            <Box sx={{ maxWidth: 320, mx: { xs: 'auto', md: 0 } }}>
              <Img img={founder} alt={s.founder?.name || 'Amzad Ali Miah'} sx={{ borderRadius: 3, aspectRatio: '4 / 5', filter: 'grayscale(100%)' }} />
            </Box>
            <Box>
              <SectionTitle dark eyebrow="In loving memory" title={s.founder?.name || 'Amzad Ali Miah'} />
              {s.founder?.years && <Typography sx={{ color: 'rgba(255,255,255,.75)', mt: -2, mb: 2 }}>{s.founder.years}</Typography>}
              <Typography sx={{ color: 'rgba(255,255,255,.88)', lineHeight: 1.9, fontSize: '1.05rem', whiteSpace: 'pre-line' }}>{s.founder?.bio}</Typography>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* Mission, vision, values */}
      <Box sx={{ py: { xs: 6, md: 10 } }}>
        <Container>
          <SectionTitle align="center" eyebrow="What drives us" title="Mission, vision and values" />
          <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0,1fr))' } }}>
            {[
              { icon: TrackChangesRoundedIcon, title: 'Mission', text: s.mission },
              { icon: VisibilityOutlinedIcon, title: 'Vision', text: s.vision },
              { icon: FavoriteBorderRoundedIcon, title: 'Values', text: (s.values || []).join(' · ') }
            ].map(({ icon: Icon, title, text }) => (
              <Box key={title} sx={{ p: 3, borderRadius: 3, bgcolor: '#f6f9f1', border: '1px solid #e3eed4' }}>
                <Box sx={{ width: 44, height: 44, borderRadius: 2.5, bgcolor: GREEN, color: '#fff', display: 'grid', placeItems: 'center', mb: 2 }}><Icon /></Box>
                <Typography component="h3" sx={{ fontWeight: 700, color: INK, fontSize: '1.15rem', mb: 1 }}>{title}</Typography>
                <Typography sx={{ color: MUTED, lineHeight: 1.75 }}>{text}</Typography>
              </Box>
            ))}
          </Box>
        </Container>
      </Box>

      {/* Milestones */}
      {milestones.length > 0 && (
        <Box sx={{ py: { xs: 6, md: 9 }, bgcolor: '#f6f7f9' }}>
          <Container>
            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'flex-end' }}>
              <SectionTitle eyebrow="Milestones" title={`${new Date().getFullYear() - founded} years of service`} />
              <Button component={Link} href="/our-work#timeline" endIcon={<ArrowForwardRoundedIcon />} sx={{ mb: { sm: 4 }, color: myTheme.palette.blue, fontWeight: 700, textTransform: 'none' }}>Full timeline</Button>
            </Stack>
            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0,1fr))', md: `repeat(${Math.min(milestones.length, 3)}, minmax(0,1fr))` } }}>
              {milestones.map((m) => (
                <Box key={m.id} sx={{ p: 2.5, borderRadius: 3, bgcolor: '#fff', border: '1px solid #e9ecef', borderTop: `4px solid ${GREEN}` }}>
                  <Typography sx={{ fontWeight: 800, fontSize: '1.5rem', color: INK, letterSpacing: '0 !important' }}>{m.year}</Typography>
                  <Typography sx={{ fontWeight: 600, color: INK, mt: 0.5, lineHeight: 1.5 }}>{m.title}</Typography>
                  {m.numbers && <Typography sx={{ color: '#4d7c0f', fontWeight: 600, fontSize: '.9rem', mt: 0.75 }}>{m.numbers}</Typography>}
                </Box>
              ))}
            </Box>
          </Container>
        </Box>
      )}

      {/* Registration + publication */}
      <Box sx={{ py: { xs: 6, md: 10 } }}>
        <Container>
          <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: s.book?.title ? '1.4fr 1fr' : '1fr' } }}>
            <Box sx={{ p: { xs: 2.5, md: 3.5 }, borderRadius: 3, border: '1px solid #e9ecef', display: 'grid', gridTemplateColumns: { xs: '1fr', sm: certificate ? '1fr 160px' : '1fr' }, gap: 3, alignItems: 'center' }}>
              <Box>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ color: GREEN, mb: 1 }}>
                  <VerifiedOutlinedIcon />
                  <Typography sx={{ fontWeight: 700, letterSpacing: '.08em !important', textTransform: 'uppercase', fontSize: '.78rem' }}>Government registered</Typography>
                </Stack>
                <Typography component="h2" sx={{ fontWeight: 700, color: INK, fontSize: '1.3rem', mb: 1.5 }}>Registered non-profit since {s.registration?.date ? s.registration.date.slice(0, 4) : 2007}</Typography>
                <Stack spacing={1}>
                  {s.registration?.authority && <Typography sx={{ color: MUTED, fontSize: '.93rem' }}><b>Authority:</b> {s.registration.authority}</Typography>}
                  {s.registration?.number && <Typography sx={{ color: MUTED, fontSize: '.93rem' }}><b>Registration no.:</b> {s.registration.number}</Typography>}
                  {s.registration?.date && <Typography sx={{ color: MUTED, fontSize: '.93rem' }}><b>Date:</b> {longDate(s.registration.date)}</Typography>}
                </Stack>
              </Box>
              {certificate && <ImageGallery images={[{ ...certificate, thumb_url: certificate.thumb_url || certificate.url, alt_text: 'Registration certificate' }]} alt="Registration certificate" columns={{ xs: 1 }} />}
            </Box>
            {s.book?.title && (
              <Box sx={{ p: { xs: 2.5, md: 3.5 }, borderRadius: 3, bgcolor: '#fdf6ec', border: '1px solid #f3e3c7' }}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ color: '#b45309', mb: 1 }}>
                  <MenuBookOutlinedIcon />
                  <Typography sx={{ fontWeight: 700, letterSpacing: '.08em !important', textTransform: 'uppercase', fontSize: '.78rem' }}>Our publication</Typography>
                </Stack>
                <Typography component="h2" sx={{ fontWeight: 700, color: INK, fontSize: '1.3rem' }}>{s.book.title}</Typography>
                {s.book.author && <Typography sx={{ color: MUTED, fontSize: '.93rem', mt: 0.5 }}>by {s.book.author}</Typography>}
                {s.book.description && <Typography sx={{ color: MUTED, mt: 1.5, lineHeight: 1.7 }}>{s.book.description}</Typography>}
                {s.book.isbn && <Typography sx={{ color: MUTED, fontSize: '.85rem', mt: 1.5 }}>ISBN {s.book.isbn}</Typography>}
              </Box>
            )}
          </Box>
        </Container>
      </Box>

      {/* People */}
      {site.people?.length > 0 && (
        <Box sx={{ py: { xs: 6, md: 9 }, bgcolor: '#f6f7f9' }}>
          <Container>
            <SectionTitle align="center" eyebrow="Our team" title="The people behind AAMF" description="Volunteers, doctors, engineers and community leaders who give their time to the foundation." />
            <PeopleGrid people={site.people} />
          </Container>
        </Box>
      )}

      {/* Partners */}
      {site.partners?.length > 0 && (
        <Box sx={{ py: { xs: 6, md: 9 } }}>
          <Container>
            <SectionTitle align="center" eyebrow="With thanks" title="Our partners" />
            <PartnerStrip partners={site.partners} />
          </Container>
        </Box>
      )}

      {/* Looking ahead */}
      <Box sx={{ py: { xs: 6, md: 9 }, bgcolor: myTheme.palette.blue }}>
        <Container maxWidth="md" sx={{ textAlign: 'center' }}>
          <SectionTitle dark align="center" eyebrow="Looking ahead" title="Building for the next generation" description={s.future_vision} />
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent="center">
            <Button component={Link} href="/our-work" variant="contained" sx={{ bgcolor: GREEN, fontWeight: 700, boxShadow: 'none', '&:hover': { bgcolor: '#65a116' } }}>See our work</Button>
            <Button onClick={() => setDonateOpen(true)} variant="outlined" sx={{ color: '#fff', borderColor: 'rgba(255,255,255,.6)', fontWeight: 700, '&:hover': { borderColor: '#fff' } }}>Donate</Button>
            <Button component={Link} href="/volunteer" variant="outlined" sx={{ color: '#fff', borderColor: 'rgba(255,255,255,.6)', fontWeight: 700, '&:hover': { borderColor: '#fff' } }}>Volunteer</Button>
          </Stack>
        </Container>
      </Box>
    </>
  );
};

export default CommunityAboutPage;
