'use client';

import { Alert, Box, Container, Typography } from '@mui/material';
import { myTheme } from '../../assets/Theme/myTheme';
import { ArticleGrid, EmptyArticles, PageLinks, SectionHeader, TopNewsBlock } from '../../components/public/Articles';

/**
 * News & Articles. The former "Top Headline / Latest Headlines" area is now
 * "Top News" (articles flagged "Add to Top News"); every published article is
 * listed below, newest first, with crawlable pagination.
 */
const NewsArticlesPage = ({ topNews = [], items = [], meta, error = '' }) => {
  const firstPage = !meta || meta.page <= 1;
  return (
    <Box sx={{ bgcolor: '#f6f7f9', minHeight: '70vh', py: { xs: 4, md: 7 } }}>
      <Container maxWidth="lg">
        <Typography component="h1" sx={{ fontSize: { xs: '2rem', md: '2.75rem' }, fontWeight: 700, color: myTheme.palette.textColor }}>
          News &amp; Articles
        </Typography>
        <Typography sx={{ color: myTheme.palette.miniText, mt: 1, mb: { xs: 4, md: 6 }, maxWidth: 640 }}>
          Updates, field stories and resources from Amzad Ali Memorial Foundation.
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 4 }}>{error}</Alert>}

        {firstPage && !error && (
          <Box sx={{ mb: { xs: 6, md: 8 } }}>
            <TopNewsBlock items={topNews} />
          </Box>
        )}

        <Box component="section" aria-labelledby="all-articles-heading">
          <SectionHeader
            id="all-articles-heading"
            eyebrow="Newest first"
            title={firstPage ? 'Latest articles' : `Latest articles — page ${meta.page}`}
          />
          {!items.length && !error ? <EmptyArticles /> : <ArticleGrid items={items} />}
          <PageLinks meta={meta} basePath="/news-articles" />
        </Box>
      </Container>
    </Box>
  );
};

export default NewsArticlesPage;
