import { NewsListPage } from '@/components/site/content/ListPages';
import { PROGRAM_LABELS } from '@/lib/site-data';
import { getContentPage } from '@/lib/api-server';
import { createPageMetadata, jsonLd, siteConfig } from '@/lib/site';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ searchParams }) {
  const page = Math.max(Number((await searchParams)?.page) || 1, 1);
  return createPageMetadata({
    title: page > 1 ? `News & Articles — Page ${page}` : 'News & Articles',
    description: 'Read the latest news, stories, notices and community updates from Amzad Ali Memorial Foundation.',
    path: page > 1 ? `/news-articles?page=${page}` : '/news-articles',
  });
}

export default async function NewsPage({ searchParams }) {
  const params = (await searchParams) || {};
  const page = Math.max(Number(params.page) || 1, 1);
  const topic = PROGRAM_LABELS[params.topic] ? params.topic : '';
  let list = { items: [], meta: { page, total_pages: 1, total: 0 } };
  let error = '';

  try {
    list = await getContentPage({ type: 'news', page, limit: 12, placement: topic || undefined });
  } catch (err) {
    console.error('Unable to load public news:', err);
    error = 'News is temporarily unavailable. Please try again shortly.';
  }

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'News & Articles',
    url: `${siteConfig.url}/news-articles`,
    isPartOf: { '@type': 'WebSite', name: siteConfig.name, url: siteConfig.url },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: list.items.map((item, index) => ({
        '@type': 'ListItem',
        position: (page - 1) * 12 + index + 1,
        url: `${siteConfig.url}/news-articles/${encodeURIComponent(item.slug || item.id)}`,
        name: item.title,
      })),
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(collectionSchema) }} />
      <NewsListPage items={list.items} meta={list.meta} topic={topic} error={error} />
    </>
  );
}
