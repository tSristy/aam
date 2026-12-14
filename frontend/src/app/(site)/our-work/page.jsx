import OurWorkPage from '@/components/site/work/OurWorkPage';
import { getSite, getSiteImages } from '@/lib/api-server';
import { siteImage } from '@/lib/media';
import { createPageMetadata, jsonLd, siteConfig } from '@/lib/site';
import heroImg from '@/img/Embaded/12.jpg';

export const dynamic = 'force-dynamic';

export const metadata = createPageMetadata({
  title: 'Our Work — Healthcare, Eye Operations & Relief Since 2005',
  description: 'Free healthcare camps, sight-restoring eye operations and relief for rural families in northern Mymensingh — our impact and our story year by year since 2005.',
  path: '/our-work',
});

export default async function Page() {
  const [site, siteImages] = await Promise.all([getSite(), getSiteImages()]);
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Our work',
    url: `${siteConfig.url}/our-work`,
    hasPart: site.programs.map((p) => ({ '@type': 'WebPage', name: p.name, url: `${siteConfig.url}/our-work/${p.slug}` })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
      <OurWorkPage site={site} heroImage={siteImage(siteImages, 'community.banner', heroImg)} />
    </>
  );
}
