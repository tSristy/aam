import { MomentsListPage } from '@/components/site/content/ListPages';
import { getContentPage } from '@/lib/api-server';
import { PROGRAM_LABELS } from '@/lib/site-data';
import { createPageMetadata, jsonLd, siteConfig } from '@/lib/site';

export const dynamic = 'force-dynamic';

export const metadata = createPageMetadata({
  title: 'Moments — Photos From Our Work',
  description: 'Photos from Amzad Ali Memorial Foundation health camps, free eye operations, relief distributions and community events in Mymensingh.',
  path: '/moments',
});

export default async function MomentsPage({ searchParams }) {
  const params = (await searchParams) || {};
  const page = Math.max(Number(params.page) || 1, 1);
  const topic = PROGRAM_LABELS[params.topic] ? params.topic : '';
  let data = { items: [], meta: { page, total_pages: 1 } };
  let error = '';

  try {
    data = await getContentPage({ type: 'moment', page, limit: 24, placement: topic || undefined });
  } catch (err) {
    console.error('Unable to load public moments:', err);
    error = 'Moments are temporarily unavailable. Please try again shortly.';
  }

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
      <MomentsListPage items={data.items} meta={data.meta} topic={topic} error={error} />
    </>
  );
}
