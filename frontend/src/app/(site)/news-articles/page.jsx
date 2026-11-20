import NewsArticlesPage from '@/page/News_articles/NewsArticlesPage';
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
  const page = Math.max(Number((await searchParams)?.page) || 1, 1);
  let topNews = [];
  let list = { items: [], meta: { page, total_pages: 1, total: 0 } };
  let error = '';

  try {
    [list, topNews] = await Promise.all([
      getContentPage({ type: 'news', page, limit: 12 }),
      page === 1 ? getContentPage({ type: 'news', top_news: 1, limit: 3 }).then((r) => r.items) : Promise.resolve([]),
    ]);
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
      <NewsArticlesPage topNews={topNews} items={list.items} meta={list.meta} error={error} />
    </>
  );
}
