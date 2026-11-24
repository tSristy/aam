'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Box, Breadcrumbs, Button, Container, Stack, Typography } from '@mui/material';
import EventAvailableOutlinedIcon from '@mui/icons-material/EventAvailableOutlined';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import ScheduleOutlinedIcon from '@mui/icons-material/ScheduleOutlined';
import HandshakeOutlinedIcon from '@mui/icons-material/HandshakeOutlined';
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';
import Banner from '../../assets/Banner/Banner';
import { myTheme } from '../../assets/Theme/myTheme';
import DonateModal from '../../assets/Modal/DonateModal';
import { ArticleGrid } from '../../components/public/Articles';
import ImageGallery from '../../components/public/ImageGallery';
import { PROGRAM_FALLBACK_IMAGES, ProgramCard, SectionTitle, StatGrid, Timeline } from '../../components/public/SiteSections';

const INK = myTheme.palette.textColor;
const MUTED = myTheme.palette.miniText;
const GREEN = myTheme.palette.green;

function longDate(value) {
  if (!value) return null;
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${value}T00:00:00Z`));
}

function Fact({ icon: Icon, label, value }) {
  if (!value) return null;
  return (
    <Stack direction="row" spacing={1.5} alignItems="flex-start">
      <Box sx={{ width: 38, height: 38, borderRadius: 2, bgcolor: '#eef6e4', color: '#4d7c0f', display: 'grid', placeItems: 'center', flexShrink: 0 }}><Icon fontSize="small" /></Box>
      <Box>
        <Typography sx={{ color: MUTED, fontSize: '.8rem', letterSpacing: '.3px !important' }}>{label}</Typography>
        <Typography sx={{ color: INK, fontWeight: 600, letterSpacing: '.3px !important' }}>{value}</Typography>
      </Box>
    </Stack>
  );
}

export default function ProgramPage({ program, stats = [], timeline = [], events = [], photos = [], stories = [], others = [], otherStats = {} }) {
  const [donateOpen, setDonateOpen] = useState(false);
  const cover = program.images?.[0];
  const gallery = [...(program.images || []).slice(1), ...photos];
  const medical = program.program_key !== 'relief_welfare';

  return (
    <>
      <DonateModal open={donateOpen} onClose={() => setDonateOpen(false)} />
      <Banner
        bannerHeight="26rem"
        img={cover ? cover : PROGRAM_FALLBACK_IMAGES[program.program_key]}
        alt={program.name}
        text={{ supportTitle: program.start_year ? `Our work • Since ${program.start_year}` : 'Our work', mainTitle: program.name, descriptionText: program.tagline }}
      />

      <Container sx={{ pt: 3 }}>
        <Breadcrumbs aria-label="Breadcrumb" sx={{ fontSize: '.85rem' }}>
          <Box component={Link} href="/" sx={{ color: MUTED, textDecoration: 'none' }}>Home</Box>
          <Box component={Link} href="/our-work" sx={{ color: MUTED, textDecoration: 'none' }}>Our work</Box>
          <Typography sx={{ fontSize: 'inherit', color: INK }}>{program.name}</Typography>
        </Breadcrumbs>
      </Container>

      {/* What we do + facts */}
      <Box sx={{ py: { xs: 5, md: 8 } }}>
        <Container>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.5fr 1fr' }, gap: { xs: 4, md: 8 } }}>
            <Box>
              <SectionTitle eyebrow="What we do" title={program.tagline || program.name} />
              <Typography sx={{ color: MUTED, lineHeight: 1.9, fontSize: '1.05rem', whiteSpace: 'pre-line' }}>{program.description}</Typography>
            </Box>
            <Stack spacing={2.25} sx={{ p: 3, borderRadius: 3, bgcolor: '#f6f9f1', border: '1px solid #e3eed4', alignSelf: 'start' }}>
              <Fact icon={FlagOutlinedIcon} label="Started" value={program.start_year} />
              <Fact icon={ScheduleOutlinedIcon} label="How often" value={program.frequency} />
              <Fact icon={HandshakeOutlinedIcon} label="Partners" value={program.partners_text} />
            </Stack>
          </Box>
        </Container>
      </Box>

      {stats.length > 0 && (
        <Box sx={{ pb: { xs: 5, md: 8 } }}>
          <Container>
            <StatGrid stats={stats} />
          </Container>
        </Box>
      )}

      {/* Next date */}
      <Box sx={{ py: { xs: 5, md: 7 }, bgcolor: myTheme.palette.blue }}>
        <Container>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: events.length ? '1fr 1.4fr' : '1fr' }, gap: 4, alignItems: 'center' }}>
            <Box>
              <SectionTitle dark eyebrow="Coming up" title={events.length ? 'Next date' : 'How to take part'} description={events.length ? undefined : program.program_key === 'eye_operations' ? 'Operations are scheduled as funds allow. Register for a consultation and our team will contact you when the next round of surgeries is arranged.' : undefined} />
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                {medical && <Button component={Link} href="/appointment" variant="contained" sx={{ bgcolor: GREEN, fontWeight: 700, boxShadow: 'none', '&:hover': { bgcolor: '#65a116' } }}>Book an appointment</Button>}
                <Button component={Link} href="/volunteer" variant={medical ? 'outlined' : 'contained'} sx={medical ? { color: '#fff', borderColor: 'rgba(255,255,255,.6)', fontWeight: 700 } : { bgcolor: GREEN, fontWeight: 700, boxShadow: 'none' }}>Volunteer</Button>
              </Stack>
            </Box>
            {events.length > 0 && (
              <Stack spacing={1.5}>
                {events.map((e) => (
                  <Box key={e.key} sx={{ p: 2.5, borderRadius: 3, bgcolor: 'rgba(255,255,255,.1)', border: '1px solid rgba(255,255,255,.18)' }}>
                    <Typography sx={{ color: '#fff', fontWeight: 700, fontSize: '1.1rem' }}>{e.title}</Typography>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 0.75, sm: 3 }} sx={{ mt: 1, color: 'rgba(255,255,255,.88)' }}>
                      <Stack direction="row" spacing={1} alignItems="center"><EventAvailableOutlinedIcon fontSize="small" /><Typography sx={{ fontSize: '.95rem' }}>{longDate(e.effective_date) || 'Date to be announced'}</Typography></Stack>
                      <Stack direction="row" spacing={1} alignItems="center"><PlaceOutlinedIcon fontSize="small" /><Typography sx={{ fontSize: '.95rem' }}>{e.location || 'Location to be announced'}</Typography></Stack>
                    </Stack>
                  </Box>
                ))}
              </Stack>
            )}
          </Box>
        </Container>
      </Box>

      {/* How it works */}
      {program.steps?.length > 0 && (
        <Box sx={{ py: { xs: 6, md: 9 } }}>
          <Container>
            <SectionTitle align="center" eyebrow="How it works" title={`${program.steps.length} simple steps`} />
            <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0,1fr))', md: `repeat(${program.steps.length}, minmax(0,1fr))` } }}>
              {program.steps.map((step, i) => (
                <Box component="li" key={step} sx={{ p: 2.5, borderRadius: 3, border: '1px solid #e9ecef', textAlign: 'center' }}>
                  <Box sx={{ width: 40, height: 40, borderRadius: '50%', bgcolor: GREEN, color: '#fff', fontWeight: 800, display: 'grid', placeItems: 'center', mx: 'auto', mb: 1.5 }}>{i + 1}</Box>
                  <Typography sx={{ fontWeight: 700, color: INK }}>{step}</Typography>
                </Box>
              ))}
            </Box>
          </Container>
        </Box>
      )}

      {/* Timeline */}
      {timeline.length > 0 && (
        <Box sx={{ py: { xs: 6, md: 9 }, bgcolor: '#f6f7f9' }}>
          <Container maxWidth="md">
            <SectionTitle eyebrow="Our work so far" title={`${program.name} through the years`} />
            <Timeline entries={timeline} showProgram={false} />
          </Container>
        </Box>
      )}

      {/* Photos */}
      {gallery.length > 0 && (
        <Box sx={{ py: { xs: 6, md: 9 } }}>
          <Container>
            <SectionTitle eyebrow="Photos" title="From the field" />
            <ImageGallery images={gallery.slice(0, 24)} alt={program.name} variant="feature" columns={{ xs: 2, sm: 3, md: 4 }} />
          </Container>
        </Box>
      )}

      {/* Stories */}
      {stories.length > 0 && (
        <Box sx={{ py: { xs: 6, md: 9 }, bgcolor: '#f6f7f9' }}>
          <Container>
            <SectionTitle eyebrow="Stories" title={`News from ${program.name}`} />
            <ArticleGrid items={stories} />
          </Container>
        </Box>
      )}

      {/* Other programmes */}
      {others.length > 0 && (
        <Box sx={{ py: { xs: 6, md: 9 } }}>
          <Container>
            <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'flex-end' }}>
              <SectionTitle eyebrow="More of our work" title="Other programmes" />
              <Button onClick={() => setDonateOpen(true)} variant="contained" sx={{ mb: { md: 4 }, bgcolor: GREEN, fontWeight: 700, boxShadow: 'none', alignSelf: { xs: 'flex-start', md: 'auto' } }}>Support this work</Button>
            </Stack>
            <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: `repeat(${others.length}, minmax(0,1fr))` } }}>
              {others.map((p) => <ProgramCard key={p.id} program={p} stat={otherStats[p.program_key]} />)}
            </Box>
          </Container>
        </Box>
      )}
    </>
  );
}
