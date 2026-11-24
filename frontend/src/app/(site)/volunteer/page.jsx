import VolunteerForm from '@/page/Volunteer/VolunteerForm';
import { getEvents } from '@/lib/api-server';
import { createPageMetadata } from '@/lib/site';

export const dynamic = 'force-dynamic';

export const metadata = createPageMetadata({
  title: 'Volunteer Registration',
  description: 'Volunteer with Amzad Ali Memorial Foundation at health camps, eye operation drives and relief distributions in Mymensingh.',
  path: '/volunteer',
});

export default async function VolunteerPage() {
  const events = await getEvents();
  return <VolunteerForm nextProgram={events.join_program} />;
}
