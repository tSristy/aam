'use client';

import Link from 'next/link';
import { Avatar, Box, Chip, Stack, Typography } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import { myTheme } from '@/assets/Theme/myTheme';
import ImageGallery from './ImageGallery';
import healthcareImg from '@/img/Embaded/1.jpg';
import eyeImg from '@/img/Embaded/15.jpg';
import reliefImg from '@/img/Embaded/5.jpg';

// Shown until a programme has photos uploaded in Admin → Programmes.
export const PROGRAM_FALLBACK_IMAGES = { healthcare: healthcareImg, eye_operations: eyeImg, relief_welfare: reliefImg };

const GREEN = myTheme.palette.green;
const INK = myTheme.palette.textColor;
const MUTED = myTheme.palette.miniText;

export const PROGRAM_LABELS = {
  healthcare: { name: 'Healthcare', slug: 'healthcare' },
  eye_operations: { name: 'Free Eye Operations', slug: 'free-eye-operations' },
  relief_welfare: { name: 'Relief & Welfare', slug: 'relief-and-welfare' }
};

export function formatStat(stat) {
  return `${Number(stat.display_value || 0).toLocaleString('en-US')}${stat.suffix || ''}`;
}

/** Small uppercase label + heading used to open every section. */
export function SectionTitle({ eyebrow, title, description, align = 'left', id, dark }) {
  return (
    <Box sx={{ textAlign: align, mb: { xs: 3, md: 4 }, maxWidth: align === 'center' ? 720 : undefined, mx: align === 'center' ? 'auto' : undefined }}>
      {eyebrow && (
        <Typography sx={{ color: dark ? '#b7e07a' : GREEN, fontWeight: 700, letterSpacing: '.12em !important', textTransform: 'uppercase', fontSize: '.78rem' }}>
          {eyebrow}
        </Typography>
      )}
      <Typography id={id} component="h2" sx={{ fontWeight: 700, fontSize: { xs: '1.6rem', md: '2.1rem' }, lineHeight: 1.25, color: dark ? '#fff' : INK, mt: 0.75 }}>
        {title}
      </Typography>
      {description && <Typography sx={{ color: dark ? 'rgba(255,255,255,.8)' : MUTED, mt: 1.25, lineHeight: 1.7 }}>{description}</Typography>}
    </Box>
  );
}

/** Big numbers row. */
export function StatGrid({ stats, dark = false }) {
  if (!stats?.length) return null;
  return (
    <Box sx={{ display: 'grid', gap: { xs: 1.5, md: 2 }, gridTemplateColumns: { xs: 'repeat(2, minmax(0,1fr))', md: `repeat(${Math.min(stats.length, 3)}, minmax(0,1fr))`, lg: `repeat(${Math.min(stats.length, 6)}, minmax(0,1fr))` } }}>
      {stats.map((s) => (
        <Box key={s.id} sx={{ p: { xs: 2, md: 2.5 }, borderRadius: 3, bgcolor: dark ? 'rgba(255,255,255,.08)' : '#f3f8ec', border: dark ? '1px solid rgba(255,255,255,.12)' : '1px solid #e3eed4' }}>
          <Typography component="p" sx={{ fontSize: { xs: '1.6rem', md: '2rem' }, fontWeight: 700, color: dark ? '#fff' : INK, lineHeight: 1.1, letterSpacing: '0 !important' }}>
            {formatStat(s)}
          </Typography>
          <Typography sx={{ color: dark ? 'rgba(255,255,255,.8)' : MUTED, fontSize: '.88rem', mt: 0.75, letterSpacing: '.5px !important' }}>
            {s.label}{s.is_approx ? ' (approx.)' : ''}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}

/** Year-by-year story, newest first, grouped by year. */
export function Timeline({ entries, showProgram = true }) {
  if (!entries?.length) return null;
  const years = [...new Set(entries.map((e) => e.year))].sort((a, b) => b - a);
  return (
    <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0, position: 'relative', '&::before': { content: '""', position: 'absolute', top: 8, bottom: 8, left: { xs: 7, md: 87 }, width: 2, bgcolor: '#dfe8d2' } }}>
      {years.map((year) => (
        <Box component="li" key={year} sx={{ position: 'relative', display: 'grid', gridTemplateColumns: { xs: '1fr', md: '72px 1fr' }, columnGap: { md: 4 }, pl: { xs: 4, md: 0 }, pb: 3.5 }}>
          <Box sx={{ position: 'absolute', left: { xs: 0, md: 80 }, top: 6, width: 16, height: 16, borderRadius: '50%', bgcolor: '#fff', border: `3px solid ${GREEN}` }} />
          <Typography component="h3" sx={{ fontWeight: 800, fontSize: { xs: '1.25rem', md: '1.4rem' }, color: INK, lineHeight: 1.2, mb: { xs: 1, md: 0 }, letterSpacing: '0 !important' }}>
            {year}
          </Typography>
          <Stack spacing={1.5} sx={{ pl: { md: 2 } }}>
            {entries.filter((e) => e.year === year).map((e) => (
              <Box key={e.id} sx={{ p: { xs: 2, md: 2.5 }, bgcolor: '#fff', border: '1px solid #e9ecef', borderRadius: 3 }}>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 0.75 }}>
                  {e.is_milestone && <Chip size="small" label="Milestone" sx={{ bgcolor: '#fff3e0', color: '#b45309', fontWeight: 700, height: 22 }} />}
                  {showProgram && e.program_key && (
                    <Chip size="small" label={PROGRAM_LABELS[e.program_key]?.name} component={Link} href={`/our-work/${PROGRAM_LABELS[e.program_key]?.slug}`} clickable sx={{ bgcolor: '#f0f7e6', color: '#4d7c0f', fontWeight: 600, height: 22 }} />
                  )}
                </Stack>
                <Typography sx={{ fontWeight: 700, color: INK, fontSize: '1.02rem', lineHeight: 1.45 }}>{e.title}</Typography>
                {(e.numbers || e.location) && (
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 0.5, sm: 2 }} sx={{ mt: 0.75, color: MUTED }}>
                    {e.numbers && <Typography sx={{ fontWeight: 600, color: '#4d7c0f', fontSize: '.92rem' }}>{e.numbers}</Typography>}
                    {e.location && (
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <PlaceOutlinedIcon sx={{ fontSize: 16 }} />
                        <Typography sx={{ fontSize: '.9rem' }}>{e.location}</Typography>
                      </Stack>
                    )}
                  </Stack>
                )}
                {e.description && <Typography sx={{ color: MUTED, mt: 1, fontSize: '.93rem', lineHeight: 1.7, whiteSpace: 'pre-line' }}>{e.description}</Typography>}
                {e.images?.length > 0 && (
                  <Box sx={{ mt: 1.5 }}>
                    <ImageGallery images={e.images} alt={e.title} columns={{ xs: 3, sm: 4, md: 6 }} />
                  </Box>
                )}
              </Box>
            ))}
          </Stack>
        </Box>
      ))}
    </Box>
  );
}

/** Card linking to a programme page. */
export function ProgramCard({ program, stat }) {
  const fallback = PROGRAM_FALLBACK_IMAGES[program.program_key];
  const cover = program.images?.[0] || (fallback ? { url: fallback.src } : null);
  return (
    <Box
      component={Link}
      href={`/our-work/${program.slug}`}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        borderRadius: 3,
        overflow: 'hidden',
        bgcolor: '#fff',
        border: '1px solid #e9ecef',
        textDecoration: 'none',
        color: 'inherit',
        transition: 'box-shadow .2s, transform .2s',
        '&:hover': { boxShadow: '0 14px 34px rgba(0,0,0,.1)', transform: 'translateY(-2px)' },
        '&:hover .go': { transform: 'translateX(4px)' },
        '&:focus-visible': { outline: `3px solid ${GREEN}`, outlineOffset: 2 }
      }}
    >
      <Box sx={{ height: 190, bgcolor: '#e9efe2', overflow: 'hidden' }}>
        {cover && <Box component="img" src={cover.url} srcSet={cover.srcset || undefined} sizes="(min-width: 900px) 33vw, 100vw" alt="" loading="lazy" sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
      </Box>
      <Stack spacing={1} sx={{ p: 2.5, flex: 1 }}>
        {program.start_year && <Typography sx={{ color: GREEN, fontWeight: 700, fontSize: '.78rem', letterSpacing: '.1em !important', textTransform: 'uppercase' }}>Since {program.start_year}</Typography>}
        <Typography component="h3" sx={{ fontWeight: 700, fontSize: '1.25rem', color: INK }}>{program.name}</Typography>
        {program.tagline && <Typography sx={{ color: MUTED, fontSize: '.93rem', lineHeight: 1.6 }}>{program.tagline}</Typography>}
        <Stack direction="row" justifyContent="space-between" alignItems="flex-end" sx={{ mt: 'auto !important', pt: 1.5 }}>
          {stat ? (
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: '1.4rem', color: INK, lineHeight: 1, letterSpacing: '0 !important' }}>{formatStat(stat)}</Typography>
              <Typography sx={{ color: MUTED, fontSize: '.8rem' }}>{stat.label}</Typography>
            </Box>
          ) : <span />}
          <ArrowForwardRoundedIcon className="go" sx={{ color: GREEN, transition: 'transform .2s' }} />
        </Stack>
      </Stack>
    </Box>
  );
}

function initials(name = '') {
  return name
    .replace(/\b(Advocate|Brigadier|Colonel|Retd\.?|Professor|Dr\.|Engr\.|Md\.|Mst\.)\s*/gi, '')
    .replace(/[()]/g, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

const GROUP_TITLES = { founder: 'Founders', advisor: 'Advisors', executive: 'Executive committee', volunteer: 'Volunteers' };

/** People grouped by role group; initials until a photo is uploaded. */
export function PeopleGrid({ people }) {
  if (!people?.length) return null;
  const groups = ['founder', 'advisor', 'executive', 'volunteer'].filter((g) => people.some((p) => p.member_group === g));
  return (
    <Stack spacing={4}>
      {groups.map((group) => (
        <Box key={group}>
          {groups.length > 1 && <Typography component="h3" sx={{ fontWeight: 700, color: INK, mb: 2 }}>{GROUP_TITLES[group]}</Typography>}
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: 'repeat(2, minmax(0,1fr))', sm: 'repeat(3, minmax(0,1fr))', md: 'repeat(4, minmax(0,1fr))' } }}>
            {people.filter((p) => p.member_group === group).map((p, i) => (
              <Stack key={p.id} alignItems="center" spacing={1} sx={{ textAlign: 'center', p: 2, borderRadius: 3, bgcolor: '#fff', border: '1px solid #e9ecef' }}>
                <Avatar src={p.images?.[0]?.thumb_url} alt={p.name} sx={{ width: i < 4 && group === 'executive' ? 88 : 72, height: i < 4 && group === 'executive' ? 88 : 72, bgcolor: '#eef6e4', color: '#4d7c0f', fontWeight: 700, fontSize: '1.2rem' }}>
                  {initials(p.name)}
                </Avatar>
                <Box>
                  <Typography sx={{ fontWeight: 700, color: INK, fontSize: '.95rem', lineHeight: 1.35, letterSpacing: '.3px !important' }}>{p.name}</Typography>
                  {p.role && <Typography sx={{ color: GREEN, fontWeight: 600, fontSize: '.82rem', mt: 0.25, letterSpacing: '.3px !important' }}>{p.role}</Typography>}
                </Box>
                {p.bio && <Typography sx={{ color: MUTED, fontSize: '.82rem', lineHeight: 1.55, letterSpacing: '.2px !important', display: { xs: 'none', sm: 'block' } }}>{p.bio}</Typography>}
              </Stack>
            ))}
          </Box>
        </Box>
      ))}
    </Stack>
  );
}

/** Partner logos (name card when no logo yet). */
export function PartnerStrip({ partners }) {
  if (!partners?.length) return null;
  return (
    <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: 'repeat(2, minmax(0,1fr))', sm: 'repeat(3, minmax(0,1fr))', md: `repeat(${Math.min(partners.length, 5)}, minmax(0,1fr))` } }}>
      {partners.map((p) => {
        const logo = p.images?.[0];
        const inner = (
          <Stack alignItems="center" justifyContent="center" spacing={1} sx={{ height: '100%', minHeight: 110, p: 2, borderRadius: 3, bgcolor: '#fff', border: '1px solid #e9ecef', textAlign: 'center' }}>
            {logo ? (
              <Box component="img" src={logo.thumb_url || logo.url} alt={p.name} loading="lazy" sx={{ maxWidth: '100%', maxHeight: 56, objectFit: 'contain' }} />
            ) : (
              <Typography sx={{ fontWeight: 700, color: INK }}>{p.name}</Typography>
            )}
            {p.contribution && <Typography sx={{ color: MUTED, fontSize: '.78rem', letterSpacing: '.2px !important' }}>{p.contribution}</Typography>}
          </Stack>
        );
        return p.website_url ? (
          <Box key={p.id} component="a" href={p.website_url} target="_blank" rel="noopener noreferrer" sx={{ textDecoration: 'none', color: 'inherit' }}>{inner}</Box>
        ) : (
          <Box key={p.id}>{inner}</Box>
        );
      })}
    </Box>
  );
}
