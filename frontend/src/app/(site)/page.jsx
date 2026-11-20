import CommunityHomepage from '@/page/Home/CommunityHomepage';
import { getContentPage, getEvents, getSiteImages } from '@/lib/api-server';
import { createPageMetadata } from '@/lib/site';

export const dynamic = 'force-dynamic';

export const metadata = createPageMetadata({
  title: 'Healthcare, Education & Community Welfare',
  description: 'Amzad Ali Memorial Foundation supports healthcare, education, disaster relief, family welfare and community development in Mymensingh, Bangladesh.',
  path: '/',
});

export default async function HomePage() {
  const [siteImages, events, topNews] = await Promise.all([
    getSiteImages(),
    getEvents(),
    getContentPage({ type: 'news', top_news: 1, limit: 3 }).then((r) => r.items).catch(() => []),
  ]);
  return <CommunityHomepage siteImages={siteImages} events={events} topNews={topNews} />;
}
