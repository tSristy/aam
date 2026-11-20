'use client';

import Link from 'next/link';
import { Box, Button, Chip, Pagination, PaginationItem, Stack, Typography } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import { myTheme } from '@/assets/Theme/myTheme';

export function articleHref(item) {
  return `/news-articles/${encodeURIComponent(item.slug || item.id)}`;
}

export function publishedLabel(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}

function Cover({ item, height, sizes }) {
  const cover = item.images?.[0];
  return (
    <Box sx={{ position: 'relative', height, bgcolor: '#eef2ef', overflow: 'hidden' }}>
      {cover ? (
        <Box
          component="img"
          src={cover.url}
          srcSet={cover.srcset || undefined}
          sizes={sizes}
          alt={item.title}
          loading="lazy"
          decoding="async"
          className="article-cover"
          sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', transition: 'transform .5s ease' }}
        />
      ) : (
        <Box sx={{ height: '100%', display: 'grid', placeItems: 'center', color: 'rgba(118,186,27,.6)' }}>
          <ArticleOutlinedIcon sx={{ fontSize: 40 }} />
        </Box>
      )}
    </Box>
  );
}

/** Standard card used on every article listing. */
export function ArticleCard({ item, variant = 'default' }) {
  const featured = variant === 'featured';
  return (
    <Box
      component={Link}
      href={articleHref(item)}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        bgcolor: '#fff',
        borderRadius: 3,
        overflow: 'hidden',
        textDecoration: 'none',
        color: 'inherit',
        border: '1px solid #e9ecef',
        transition: 'box-shadow .2s, transform .2s',
        '&:hover': { boxShadow: '0 12px 30px rgba(0,0,0,.08)', transform: 'translateY(-2px)' },
        '&:hover .article-cover': { transform: 'scale(1.04)' },
        '&:focus-visible': { outline: `3px solid ${myTheme.palette.green}`, outlineOffset: 2 },
      }}
    >
      <Cover item={item} height={featured ? { xs: 220, md: 340 } : 190} sizes={featured ? '(min-width: 900px) 60vw, 100vw' : '(min-width: 900px) 33vw, (min-width: 600px) 50vw, 100vw'} />
      <Stack spacing={1} sx={{ p: featured ? { xs: 2.5, md: 3 } : 2.25, flex: 1 }}>
        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
          {item.category && <Chip size="small" label={item.category} sx={{ bgcolor: '#f0f7e6', color: '#4d7c0f', fontWeight: 600, height: 22 }} />}
          {item.tags?.slice(0, 2).map((t) => <Chip key={t} size="small" variant="outlined" label={t} sx={{ height: 22, color: myTheme.palette.miniText }} />)}
        </Stack>
        <Typography component="h3" sx={{ fontWeight: 700, color: myTheme.palette.textColor, fontSize: featured ? { xs: '1.3rem', md: '1.6rem' } : '1.05rem', lineHeight: 1.35, overflowWrap: 'anywhere' }}>
          {item.title}
        </Typography>
        {item.excerpt && (
          <Typography sx={{ color: myTheme.palette.miniText, fontSize: '.92rem', lineHeight: 1.65, display: '-webkit-box', WebkitLineClamp: featured ? 4 : 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {item.excerpt}
          </Typography>
        )}
        <Typography variant="caption" sx={{ mt: 'auto !important', pt: 1, color: '#8a8f98' }}>
          {publishedLabel(item.published_at)}{item.source ? ` · ${item.source}` : ''}
        </Typography>
      </Stack>
    </Box>
  );
}

export function SectionHeader({ id, eyebrow, title, description, seeMoreHref, seeMoreLabel = 'See More', dark }) {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'flex-end' }} sx={{ mb: 3.5 }}>
      <Box>
        {eyebrow && <Typography sx={{ color: myTheme.palette.green, fontWeight: 700, letterSpacing: '.12em', textTransform: 'uppercase', fontSize: '.78rem', mb: 0.75 }}>{eyebrow}</Typography>}
        <Typography id={id} component="h2" sx={{ fontWeight: 700, fontSize: { xs: '1.75rem', md: '2.25rem' }, color: dark ? '#fff' : myTheme.palette.textColor, lineHeight: 1.2 }}>{title}</Typography>
        {description && <Typography sx={{ color: dark ? 'rgba(255,255,255,.8)' : myTheme.palette.miniText, mt: 1, maxWidth: 640 }}>{description}</Typography>}
      </Box>
      {seeMoreHref && (
        <Button component={Link} href={seeMoreHref} endIcon={<ArrowForwardRoundedIcon />} sx={{ textTransform: 'none', fontWeight: 600, color: dark ? '#fff' : myTheme.palette.blue, flexShrink: 0, px: 0, '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' } }}>
          {seeMoreLabel}
        </Button>
      )}
    </Stack>
  );
}

export function ArticleGrid({ items, columns = 3 }) {
  return (
    <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', md: `repeat(${columns}, minmax(0, 1fr))` } }}>
      {items.map((item) => <ArticleCard key={item.id} item={item} />)}
    </Box>
  );
}

export function EmptyArticles({ message = 'No articles have been published here yet.' }) {
  return (
    <Box sx={{ py: 6, px: 2, textAlign: 'center', border: '1px dashed #d8dde3', borderRadius: 3, bgcolor: '#fff' }}>
      <ArticleOutlinedIcon sx={{ fontSize: 36, color: '#b6bcc5' }} />
      <Typography sx={{ color: myTheme.palette.miniText, mt: 1 }}>{message}</Typography>
    </Box>
  );
}

/** Crawlable link-based pagination (?page=N). */
export function PageLinks({ meta, basePath }) {
  if (!meta || meta.total_pages <= 1) return null;
  const href = (page) => (page <= 1 ? basePath : `${basePath}?page=${page}`);
  return (
    <Stack alignItems="center" sx={{ mt: 5 }}>
      <Pagination
        page={meta.page}
        count={meta.total_pages}
        shape="rounded"
        renderItem={(item) => <PaginationItem component={Link} href={href(item.page)} {...item} />}
      />
    </Stack>
  );
}

/** Top News block: one large featured story + smaller ones. */
export function TopNewsBlock({ items, seeMoreHref = '/top-news', title = 'Top News', description }) {
  const [lead, ...rest] = items;
  return (
    <Box component="section" aria-labelledby="top-news-heading">
      <SectionHeader id="top-news-heading" eyebrow="Latest from the foundation" title={title} description={description} seeMoreHref={seeMoreHref} />
      {!lead ? (
        <EmptyArticles message="Top News stories will appear here." />
      ) : (
        <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: rest.length ? 'minmax(0, 1.6fr) minmax(0, 1fr)' : '1fr' } }}>
          <ArticleCard item={lead} variant="featured" />
          {rest.length > 0 && (
            <Stack spacing={3}>
              {rest.slice(0, 2).map((item) => <ArticleCard key={item.id} item={item} />)}
            </Stack>
          )}
        </Box>
      )}
    </Box>
  );
}
