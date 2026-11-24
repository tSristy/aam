'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Box, Button, Chip, Container, Stack, Typography } from '@mui/material';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import Banner from '../../assets/Banner/Banner';
import { myTheme } from '../../assets/Theme/myTheme';
import DonateModal from '../../assets/Modal/DonateModal';
import { ProgramCard, SectionTitle, StatGrid, Timeline } from '../../components/public/SiteSections';
import { siteImage } from '../../lib/media';
import bannerImg from '../../img/Embaded/12.jpg';

const INK = myTheme.palette.textColor;
const GREEN = myTheme.palette.green;

export default function OurWorkPage({ site = {}, siteImages = {} }) {
  const [donateOpen, setDonateOpen] = useState(false);
  const s = site.settings || {};
  const founded = s.founded_year || 2005;
  const featured = (site.stats || []).filter((x) => x.is_featured);
  // Each programme card shows its first featured number.
  const statFor = (key) => featured.find((x) => x.program_key === key) || (site.stats || []).find((x) => x.program_key === key);

  return (
    <>
      <DonateModal open={donateOpen} onClose={() => setDonateOpen(false)} />
      <Banner
        bannerHeight="28rem"
        img={siteImage(siteImages, 'community.banner', bannerImg)}
        alt="Amzad Ali Memorial Foundation relief distribution"
        text={{ supportTitle: `Since ${founded}`, mainTitle: 'Our work', descriptionText: 'Free healthcare, sight-restoring surgery and relief for rural families in northern Mymensingh.' }}
      />

      {/* Impact numbers */}
      <Box sx={{ py: { xs: 6, md: 9 } }}>
        <Container>
          <SectionTitle align="center" eyebrow="Our impact so far" title={`${new Date().getFullYear() - founded} years, in numbers`} description={s.mission} />
          <StatGrid stats={featured} />
        </Container>
      </Box>

      {/* Programmes */}
      {site.programs?.length > 0 && (
        <Box sx={{ py: { xs: 6, md: 9 }, bgcolor: '#f6f7f9' }}>
          <Container>
            <SectionTitle eyebrow="Our programmes" title="What we do" description="Each programme has its own page with its numbers, next date, photos and stories." />
            <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0,1fr))', md: `repeat(${Math.min(site.programs.length, 3)}, minmax(0,1fr))` } }}>
              {site.programs.map((p) => <ProgramCard key={p.id} program={p} stat={statFor(p.program_key)} />)}
            </Box>
          </Container>
        </Box>
      )}

      {/* Timeline */}
      {site.timeline?.length > 0 && (
        <Box id="timeline" sx={{ py: { xs: 6, md: 10 }, scrollMarginTop: '80px' }}>
          <Container maxWidth="md">
            <SectionTitle eyebrow="Our work so far" title={`From ${founded} to today`} description="What we have done, year by year." />
            <Timeline entries={site.timeline} />
          </Container>
        </Box>
      )}

      {/* Areas served */}
      {s.areas_served?.length > 0 && (
        <Box sx={{ py: { xs: 6, md: 9 }, bgcolor: '#f6f7f9' }}>
          <Container>
            <SectionTitle eyebrow="Where we work" title="Areas we serve" />
            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0,1fr))', md: `repeat(${Math.min(s.areas_served.length, 4)}, minmax(0,1fr))` } }}>
              {s.areas_served.map((area) => (
                <Box key={area.district} sx={{ p: 2.5, borderRadius: 3, bgcolor: '#fff', border: '1px solid #e9ecef' }}>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                    <PlaceOutlinedIcon sx={{ color: GREEN }} />
                    <Typography component="h3" sx={{ fontWeight: 700, color: INK }}>{area.district} district</Typography>
                  </Stack>
                  <Stack direction="row" spacing={0.75} useFlexGap flexWrap="wrap">
                    {area.places.map((p) => <Chip key={p} label={p} size="small" sx={{ bgcolor: '#f3f8ec', color: INK }} />)}
                  </Stack>
                </Box>
              ))}
            </Box>
          </Container>
        </Box>
      )}

      {/* Call to action */}
      <Box sx={{ py: { xs: 6, md: 9 }, bgcolor: myTheme.palette.blue }}>
        <Container maxWidth="md" sx={{ textAlign: 'center' }}>
          <SectionTitle dark align="center" eyebrow="Be part of it" title="Help us reach the next family" description="Book a free consultation, volunteer at a camp, or support the work with a donation." />
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent="center">
            <Button component={Link} href="/appointment" variant="contained" sx={{ bgcolor: GREEN, fontWeight: 700, boxShadow: 'none', '&:hover': { bgcolor: '#65a116' } }}>Book an appointment</Button>
            <Button component={Link} href="/volunteer" variant="outlined" sx={{ color: '#fff', borderColor: 'rgba(255,255,255,.6)', fontWeight: 700 }}>Volunteer</Button>
            <Button onClick={() => setDonateOpen(true)} variant="outlined" sx={{ color: '#fff', borderColor: 'rgba(255,255,255,.6)', fontWeight: 700 }}>Donate</Button>
          </Stack>
        </Container>
      </Box>
    </>
  );
}
