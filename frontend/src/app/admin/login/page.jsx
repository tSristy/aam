import { Suspense } from 'react';
import AdminLogin from '@/admin/AdminLogin';

export const metadata = { title: 'Admin Login' };

export default function AdminLoginPage() {
  return (
    <Suspense fallback={null}>
      <AdminLogin />
    </Suspense>
  );
}
