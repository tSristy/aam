import FormLayout, { FormAside } from '@/components/site/forms/FormLayout';
import VolunteerForm from '@/components/site/forms/VolunteerForm';
import { getEvents, getSite, getSiteImages } from '@/lib/api-server';
import { siteImage } from '@/lib/media';
import { createPageMetadata } from '@/lib/site';
import { findStat, statValue } from '@/lib/site-data';
import photoImg from '@/img/Embaded/3.jpg';

export const dynamic = 'force-dynamic';

export const metadata = createPageMetadata({
  title: 'Volunteer Registration',
  description: 'Volunteer with Amzad Ali Memorial Foundation at health camps, eye operation drives and relief distributions in Mymensingh.',
  path: '/volunteer',
});

export default async function VolunteerPage() {
  const [events, site, siteImages] = await Promise.all([getEvents(), getSite(), getSiteImages()]);
  const volunteers = findStat(site.stats, 'volunteers');
  return (
    <FormLayout
      eyebrow={volunteers ? `${statValue(volunteers)} volunteers · Doctors, engineers & community leaders` : 'Volunteer with us'}
      title="Become a volunteer"
      lead="Volunteers help run our monthly health camps, eye operation drives and relief distributions. Register once and our team will contact you before the next activity."
      aside={
        <FormAside
          image={siteImage(siteImages, 'forms.photo', photoImg)}
          imageAlt="Volunteers at a foundation programme"
          settings={site.settings}
          event={events.join_program}
          eventLabel="Next activity"
          links={[{ label: 'See our work', href: '/our-work' }]}
        />
      }
    >
      <VolunteerForm />
    </FormLayout>
  );
}
