import CommunityPage from '@/page/Community/CommunityPage';
import CommunityProgramSections from '@/page/Community/CommunityProgramSections';
import { COMMUNITY_SECTIONS } from '@/lib/community';
import { getContentPage, getSiteImages } from '@/lib/api-server';
import { createPageMetadata } from '@/lib/site';

export const dynamic = 'force-dynamic';

export const metadata = createPageMetadata({
  title: 'Community Programs & Social Welfare',
  description: 'Explore AAMF community programs — food distribution, clothing distribution and social works — serving families in Mymensingh and surrounding communities.',
  path: '/community',
});

export default async function CommunityProgramsPage() {
  const [siteImages, ...lists] = await Promise.all([
    getSiteImages(),
    ...COMMUNITY_SECTIONS.map((s) =>
      getContentPage({ type: 'news', placement: s.placement, limit: 3 }).catch(() => ({ items: [], meta: { total: 0 } }))
    ),
  ]);
  const sections = Object.fromEntries(COMMUNITY_SECTIONS.map((s, i) => [s.placement, lists[i]]));

  return <CommunityPage siteImages={siteImages} programSections={<CommunityProgramSections sections={sections} />} />;
}
