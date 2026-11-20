import AppointmentForm from '@/page/Appointment/AppointmentForm';
import { getDepartments, getEvents } from '@/lib/api-server';
import { createPageMetadata } from '@/lib/site';

export const dynamic = 'force-dynamic';

export const metadata = createPageMetadata({
  title: 'Patient Appointment Registration',
  description: 'Register a patient for a free medical consultation with Amzad Ali Memorial Foundation in Phulpur, Mymensingh.',
  path: '/appointment',
});

export default async function AppointmentPage() {
  const [departments, events] = await Promise.all([getDepartments(), getEvents()]);
  return <AppointmentForm departments={departments} nextProgram={events.join_program} />;
}
