import HomePage from '@/components/site/home/HomePage';
import { getContentPage, getEvents, getSite, getSiteImages } from '@/lib/api-server';
import { siteImage } from '@/lib/media';
import { createPageMetadata } from '@/lib/site';
import bannerImg from '@/img/Embaded/DSC04953.jpg';
import eyeImg from '@/img/Embaded/15.jpg';
import floodImg from '@/img/Embaded/10.jpg';
import winterImg from '@/img/Embaded/5.jpg';
import founderImg from '@/img/Embaded/dada.png';

export const dynamic = 'force-dynamic';

export const metadata = createPageMetadata({
  title: 'Free Healthcare, Eye Operations & Relief in Mymensingh',
  description: 'Amzad Ali Memorial Foundation provides free healthcare camps, free eye operations and relief for rural families in Mymensingh, Bangladesh, since 2005.',
  path: '/',
});

export default async function Page() {
  const [siteImages, events, site, topNews, moments] = await Promise.all([
    getSiteImages(),
    getEvents(),
    getSite(),
    getContentPage({ type: 'news', top_news: 1, limit: 4 }).then((r) => r.items).catch(() => []),
    getContentPage({ type: 'moment', limit: 4 }).catch(() => ({ items: [], meta: { total: 0 } })),
  ]);

  // Managed images (admin → Page Images); bundled photos are only a fallback.
  const images = {
    banner: siteImage(siteImages, 'home.banner', bannerImg),
    eyeCare: siteImage(siteImages, 'home.welfare.visually_impaired', eyeImg),
    floodRelief: siteImage(siteImages, 'home.welfare.flood_relief', floodImg),
    winterClothing: siteImage(siteImages, 'home.welfare.winter_clothing', winterImg),
    founder: siteImage(siteImages, 'home.story.founder', founderImg),
  };

  return (
    <HomePage
      images={images}
      events={events}
      topNews={topNews}
      moments={moments.items}
      momentsTotal={moments.meta?.total || 0}
      stats={site.stats}
      settings={site.settings}
      teamCount={site.people.length}
    />
  );
}
