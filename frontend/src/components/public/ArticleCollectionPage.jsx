'use client';

import Link from 'next/link';
import { Alert, Box, Breadcrumbs, Container, Typography } from '@mui/material';
import { myTheme } from '@/assets/Theme/myTheme';
import { ArticleGrid, EmptyArticles, PageLinks } from './Articles';

/** Shared layout for /top-news and the three community article collections. */
export default function ArticleCollectionPage({ title, description, items, meta, basePath, error, crumbs = [] }) {
  return (
    <Box sx={{ bgcolor: '#f6f7f9', minHeight: '70vh', py: { xs: 4, md: 7 } }}>
      <Container maxWidth="lg">
        <Breadcrumbs aria-label="Breadcrumb" sx={{ mb: 2, fontSize: '.85rem' }}>
          <Box component={Link} href="/" sx={{ color: myTheme.palette.miniText, textDecoration: 'none' }}>Home</Box>
          {crumbs.map((c) => (
            <Box key={c.href} component={Link} href={c.href} sx={{ color: myTheme.palette.miniText, textDecoration: 'none' }}>{c.label}</Box>
          ))}
          <Typography sx={{ fontSize: 'inherit', color: myTheme.palette.textColor }}>{title}</Typography>
        </Breadcrumbs>
        <Typography component="h1" sx={{ fontSize: { xs: '2rem', md: '2.75rem' }, fontWeight: 700, color: myTheme.palette.textColor }}>{title}</Typography>
        {description && <Typography sx={{ color: myTheme.palette.miniText, mt: 1, mb: { xs: 4, md: 5 }, maxWidth: 640 }}>{description}</Typography>}
        {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
        {!items.length && !error ? <EmptyArticles /> : <ArticleGrid items={items} />}
        <PageLinks meta={meta} basePath={basePath} />
      </Container>
    </Box>
  );
}
