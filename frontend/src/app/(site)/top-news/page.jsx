import ArticleCollectionPage from '@/components/public/ArticleCollectionPage';
import { getContentPage } from '@/lib/api-server';
import { createPageMetadata } from '@/lib/site';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ searchParams }) {
  const page = Math.max(Number((await searchParams)?.page) || 1, 1);
  return createPageMetadata({
    title: page > 1 ? `Top News — Page ${page}` : 'Top News',
    description: 'Top stories and announcements from Amzad Ali Memorial Foundation.',
    path: page > 1 ? `/top-news?page=${page}` : '/top-news',
  });
}

export default async function TopNewsPage({ searchParams }) {
  const page = Math.max(Number((await searchParams)?.page) || 1, 1);
  let data = { items: [], meta: { page, total_pages: 1 } };
  let error = '';
  try {
    data = await getContentPage({ type: 'news', top_news: 1, page, limit: 12 });
  } catch (err) {
    console.error('Unable to load top news:', err);
    error = 'Top News is temporarily unavailable. Please try again shortly.';
  }
  return (
    <ArticleCollectionPage
      title="Top News"
      description="Featured stories and announcements, newest first."
      items={data.items}
      meta={data.meta}
      basePath="/top-news"
      error={error}
      crumbs={[{ label: 'News & Articles', href: '/news-articles' }]}
    />
  );
}
