import { Suspense } from 'react';
import { PatientList } from '@/admin/pages/Patients';
export const metadata = { title: 'Patient Records' };
export default function Page() { return <Suspense fallback={null}><PatientList /></Suspense>; }
