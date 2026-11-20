'use client';

import { Box, Container } from '@mui/material';
import { ArticleGrid, EmptyArticles, SectionHeader } from '../../components/public/Articles';
import { COMMUNITY_SECTIONS } from '../../lib/community';


/**
 * The three programme sections share the /community URL; each has its own
 * anchor (#food-distribution, …) and a "See More" page at /community/<slug>.
 */
export default function CommunityProgramSections({ sections = {} }) {
  return (
    <Box sx={{ bgcolor: '#f6f7f9', py: { xs: 6, md: 9 } }}>
      <Container maxWidth="lg">
        {COMMUNITY_SECTIONS.map((section, i) => {
          const data = sections[section.placement] || { items: [], meta: { total: 0 } };
          return (
            <Box
              key={section.slug}
              id={section.slug}
              component="section"
              aria-labelledby={`${section.slug}-heading`}
              sx={{ scrollMarginTop: '96px', mb: i < COMMUNITY_SECTIONS.length - 1 ? { xs: 7, md: 9 } : 0 }}
            >
              <SectionHeader
                id={`${section.slug}-heading`}
                eyebrow="Community programme"
                title={section.title}
                description={section.description}
                seeMoreHref={data.meta?.total > 0 ? `/community/${section.slug}` : undefined}
                seeMoreLabel={data.meta?.total > 3 ? `See More (${data.meta.total})` : 'See More'}
              />
              {data.items.length ? <ArticleGrid items={data.items} /> : <EmptyArticles message={`Stories from ${section.title.toLowerCase()} will appear here.`} />}
            </Box>
          );
        })}
      </Container>
    </Box>
  );
}
