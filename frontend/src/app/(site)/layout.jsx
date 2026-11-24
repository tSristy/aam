import CommunityHeader from '@/assets/Header/CommunityHeader';
import Footer from '@/assets/Footer/Footer';
import { getSite } from '@/lib/api-server';

export default async function SiteLayout({ children }) {
  // Contact details and programme links in the footer come from the admin panel.
  const { settings, programs } = await getSite();
  return (
    <>
      <CommunityHeader />
      <main>{children}</main>
      <Footer settings={settings} programs={programs.map(({ name, slug }) => ({ name, slug }))} />
    </>
  );
}
