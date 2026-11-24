import CommunityAboutPage from '@/page/About/CommunityAboutPage';
import { getSite, getSiteImages } from '@/lib/api-server';
import { createPageMetadata } from '@/lib/site';

export const metadata = createPageMetadata({
  title: 'About Us — Mission, Legacy & Community Service',
  description: 'Learn about the history, humanitarian values, mission and community work of Amzad Ali Memorial Foundation in Mymensingh, Bangladesh.',
  path: '/about',
});

export const dynamic = 'force-dynamic';

export default async function AboutPage() {
  const [site, siteImages] = await Promise.all([getSite(), getSiteImages()]);
  return <CommunityAboutPage site={site} siteImages={siteImages} />;
}
