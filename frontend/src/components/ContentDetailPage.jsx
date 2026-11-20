'use client';

import Link from 'next/link';
import { Box, Button, Chip, Container, Divider, Stack, Typography } from '@mui/material';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import FacebookIcon from '@mui/icons-material/Facebook';
import { myTheme } from '@/assets/Theme/myTheme';
import ImageGallery from './public/ImageGallery';

function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dhaka', year: 'numeric', month: 'long', day: 'numeric' }).format(date);
}

const PLACEMENT_LINKS = {
  food_distribution: { label: 'Food Distribution', href: '/community/food-distribution' },
  clothing_distribution: { label: 'Clothing Distribution', href: '/community/clothing-distribution' },
  social_works: { label: 'Social Works', href: '/community/social-works' },
};

/** Article detail. `item.content` is HTML sanitised by the API (allow-list). */
export default function ContentDetailPage({ item, shareUrl }) {
  const facebookShareHref = shareUrl ? `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}` : '';
  const date = formatDate(item.published_at || item.created_at);
  const [cover, ...more] = item.images || [];

  return (
    <Box sx={{ bgcolor: '#f6f7f9', minHeight: '70vh', py: { xs: 4, md: 7 } }}>
      <Container maxWidth="md">
        <Button component={Link} href="/news-articles" startIcon={<ArrowBackRoundedIcon />} sx={{ mb: 2.5, textTransform: 'none', color: '#4d7c0f', fontWeight: 700 }}>
          Back to News &amp; Articles
        </Button>

        <Box component="article" sx={{ bgcolor: '#fff', overflow: 'hidden', borderRadius: { xs: 3, md: 4 }, border: '1px solid #e9ecef' }}>
          <Stack spacing={2} sx={{ p: { xs: 3, md: 5 }, pb: { xs: 2, md: 3 } }}>
            <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" alignItems="center">
              {item.is_top_news && <Chip size="small" label="Top News" component={Link} href="/top-news" clickable sx={{ bgcolor: '#fff3e0', color: '#b45309', fontWeight: 600 }} />}
              {item.category && <Chip size="small" label={item.category} sx={{ bgcolor: '#f0f7e6', color: '#4d7c0f', fontWeight: 600 }} />}
              {item.tags?.map((t) => <Chip key={t} size="small" variant="outlined" label={t} />)}
            </Stack>
            <Typography component="h1" sx={{ fontSize: { xs: '1.75rem', md: '2.6rem' }, lineHeight: 1.25, fontWeight: 800, color: myTheme.palette.textColor, overflowWrap: 'anywhere' }}>
              {item.title}
            </Typography>
            <Typography variant="body2" sx={{ color: myTheme.palette.miniText }}>
              {date && <time dateTime={item.published_at || item.created_at}>{date}</time>}
              {item.source ? ` · ${item.source}` : ''}
            </Typography>
          </Stack>

          {cover && (
            <Box component="img" src={cover.url} srcSet={cover.srcset || undefined} sizes="(min-width: 900px) 860px, 100vw" alt={item.title} fetchPriority="high" sx={{ width: '100%', maxHeight: 560, objectFit: 'cover', display: 'block' }} />
          )}

          <Box sx={{ p: { xs: 3, md: 5 } }}>
            <Box
              className="article-body"
              dangerouslySetInnerHTML={{ __html: item.content || '' }}
              sx={{
                fontSize: { xs: '1rem', md: '1.06rem' },
                lineHeight: 1.85,
                color: '#374151',
                overflowWrap: 'anywhere',
                '& p': { m: '0 0 1.1em' },
                '& h2': { fontSize: '1.6rem', fontWeight: 700, color: myTheme.palette.textColor, m: '1.4em 0 .5em', lineHeight: 1.3 },
                '& h3': { fontSize: '1.3rem', fontWeight: 700, color: myTheme.palette.textColor, m: '1.3em 0 .5em' },
                '& h4': { fontSize: '1.1rem', fontWeight: 700, color: myTheme.palette.textColor, m: '1.2em 0 .5em' },
                '& ul, & ol': { pl: 3, m: '0 0 1.1em' },
                '& li': { mb: '.35em' },
                '& blockquote': { borderLeft: `4px solid ${myTheme.palette.green}`, m: '1.2em 0', pl: 2.5, color: myTheme.palette.miniText, fontStyle: 'italic' },
                '& a': { color: myTheme.palette.blue, textDecoration: 'underline' },
                '& hr': { border: 0, borderTop: '1px solid #e5e7eb', my: 3 },
              }}
            />

            {more.length > 0 && (
              <Box sx={{ mt: 4 }}>
                <Typography component="h2" sx={{ fontWeight: 700, mb: 1.5, color: myTheme.palette.textColor }}>Photos</Typography>
                <ImageGallery images={more} alt={item.title} columns={{ xs: 2, sm: 3 }} />
              </Box>
            )}

            {item.placements?.length > 0 && (
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center" sx={{ mt: 4 }}>
                <Typography variant="body2" sx={{ color: myTheme.palette.miniText }}>More in:</Typography>
                {item.placements.map((p) => PLACEMENT_LINKS[p] && (
                  <Chip key={p} label={PLACEMENT_LINKS[p].label} component={Link} href={PLACEMENT_LINKS[p].href} clickable size="small" sx={{ bgcolor: '#f0f7e6', color: '#4d7c0f', fontWeight: 600 }} />
                ))}
              </Stack>
            )}

            {facebookShareHref && (
              <>
                <Divider sx={{ my: 4 }} />
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ alignItems: { xs: 'stretch', sm: 'center' } }}>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: myTheme.palette.textColor }}>Share this article</Typography>
                  <Button component="a" href={facebookShareHref} target="_blank" rel="noopener noreferrer" variant="contained" startIcon={<FacebookIcon />} aria-label="Share this article on Facebook"
                    sx={{ bgcolor: '#1877F2', color: '#fff', textTransform: 'none', fontWeight: 700, boxShadow: 'none', '&:hover': { bgcolor: '#166FE5', boxShadow: 'none' } }}>
                    Share on Facebook
                  </Button>
                </Stack>
              </>
            )}
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
