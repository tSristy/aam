import '@fontsource-variable/outfit';
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/600.css';
import '@fontsource/jetbrains-mono/700.css';
import '@/styles/site.css';
import SiteHeader from '@/components/site/SiteHeader';
import SiteFooter from '@/components/site/SiteFooter';
import { DonateProvider } from '@/components/site/Donate';
import { getSite } from '@/lib/api-server';
import { splitRegistration } from '@/lib/site-data';

export default async function SiteLayout({ children }) {
  // Contact details, programme links and the registration number come from
  // the admin panel (Website Pages).
  const { settings, programs } = await getSite();
  const programLinks = programs.map(({ name, slug }) => ({ name, slug }));
  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900 font-sans">
      <DonateProvider phone={settings.phone} registration={splitRegistration(settings.registration?.number).primary}>
        <SiteHeader programs={programLinks} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter settings={settings} programs={programLinks} />
      </DonateProvider>
    </div>
  );
}
