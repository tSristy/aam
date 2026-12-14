import FormLayout, { FormAside } from '@/components/site/forms/FormLayout';
import AppointmentForm from '@/components/site/forms/AppointmentForm';
import { getDepartments, getEvents, getSite, getSiteImages } from '@/lib/api-server';
import { siteImage } from '@/lib/media';
import { createPageMetadata } from '@/lib/site';
import photoImg from '@/img/Embaded/3.jpg';

export const dynamic = 'force-dynamic';

export const metadata = createPageMetadata({
  title: 'Patient Appointment Registration',
  description: 'Register a patient for a free medical consultation with Amzad Ali Memorial Foundation in Phulpur, Mymensingh.',
  path: '/appointment',
});

export default async function AppointmentPage() {
  const [departments, events, site, siteImages] = await Promise.all([getDepartments(), getEvents(), getSite(), getSiteImages()]);
  return (
    <FormLayout
      eyebrow="Free consultation · Phulpur, Mymensingh"
      title="Book an appointment"
      lead="Register a patient for the foundation’s free medical consultation. Each registration gets its own Patient ID — returning patients simply register again."
      aside={
        <FormAside
          image={siteImage(siteImages, 'forms.photo', photoImg)}
          imageAlt="Patients at a foundation health camp"
          settings={site.settings}
          event={events.join_program}
          links={[
            { label: 'Healthcare programme', href: '/our-work/healthcare' },
            { label: 'Free eye operations', href: '/our-work/free-eye-operations' },
          ]}
        />
      }
    >
      <AppointmentForm departments={departments} />
    </FormLayout>
  );
}
