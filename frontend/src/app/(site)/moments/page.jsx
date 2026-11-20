import CommunityMomentsPage from '@/page/Moments/CommunityMomentsPage';
import { getContentPage, getSiteImages } from '@/lib/api-server';
import { createPageMetadata, jsonLd, siteConfig } from '@/lib/site';

export const dynamic = 'force-dynamic';

export const metadata = createPageMetadata({
  title: 'Moments of Compassion — Community Impact Gallery',
  description: 'Explore photographs from AAMF healthcare, education, relief, welfare and community programs in Bangladesh.',
  path: '/moments',
});

export default async function MomentsPage({ searchParams }) {
  const page = Math.max(Number((await searchParams)?.page) || 1, 1);
  let data = { items: [], meta: { page, total_pages: 1 } };
  let error = '';
  const siteImagesPromise = getSiteImages();

  try {
    data = await getContentPage({ type: 'moment', page, limit: 24 });
  } catch (err) {
    console.error('Unable to load public moments:', err);
    error = 'Moments are temporarily unavailable. Please try again shortly.';
  }
  const siteImages = await siteImagesPromise;

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'AAMF Moments',
    url: `${siteConfig.url}/moments`,
    isPartOf: { '@type': 'WebSite', name: siteConfig.name, url: siteConfig.url },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: data.items.map((item, index) => ({
        '@type': 'ListItem',
        position: (page - 1) * 24 + index + 1,
        url: `${siteConfig.url}/moments/${encodeURIComponent(item.slug || item.id)}`,
        name: item.title,
      })),
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(collectionSchema) }} />
      <CommunityMomentsPage items={data.items} meta={data.meta} error={error} siteImages={siteImages} />
    </>
  );
}
