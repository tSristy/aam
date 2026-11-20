import { notFound } from 'next/navigation';
import ArticleCollectionPage from '@/components/public/ArticleCollectionPage';
import { COMMUNITY_SECTIONS } from '@/lib/community';
import { getContentPage } from '@/lib/api-server';
import { createPageMetadata } from '@/lib/site';

export const dynamic = 'force-dynamic';

function findSection(slug) {
  return COMMUNITY_SECTIONS.find((s) => s.slug === slug) || null;
}

export async function generateMetadata({ params, searchParams }) {
  const { section: slug } = await params;
  const section = findSection(slug);
  if (!section) return { title: 'Not Found', robots: { index: false } };
  const page = Math.max(Number((await searchParams)?.page) || 1, 1);
  return createPageMetadata({
    title: page > 1 ? `${section.title} — Page ${page}` : section.title,
    description: section.description,
    path: `/community/${section.slug}${page > 1 ? `?page=${page}` : ''}`,
  });
}

export default async function CommunitySectionPage({ params, searchParams }) {
  const { section: slug } = await params;
  const section = findSection(slug);
  if (!section) notFound();
  const page = Math.max(Number((await searchParams)?.page) || 1, 1);

  let data = { items: [], meta: { page, total_pages: 1 } };
  let error = '';
  try {
    data = await getContentPage({ type: 'news', placement: section.placement, page, limit: 12 });
  } catch (err) {
    console.error(`Unable to load ${section.slug}:`, err);
    error = 'These stories are temporarily unavailable. Please try again shortly.';
  }

  return (
    <ArticleCollectionPage
      title={section.title}
      description={section.description}
      items={data.items}
      meta={data.meta}
      basePath={`/community/${section.slug}`}
      error={error}
      crumbs={[{ label: 'Community', href: '/community' }]}
    />
  );
}
