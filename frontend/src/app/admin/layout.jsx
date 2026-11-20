import { AuthProvider } from '@/context/AuthContext';
import { AdminThemeProvider } from '@/admin/AdminLayout';

export const metadata = {
  title: { default: 'AAMF Admin', template: '%s | AAMF Admin' },
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminRootLayout({ children }) {
  return (
    <AuthProvider>
      <AdminThemeProvider>{children}</AdminThemeProvider>
    </AuthProvider>
  );
}
