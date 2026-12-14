import ThemeRegistry from '@/providers/ThemeRegistry';
import { AuthProvider } from '@/context/AuthContext';
import { AdminThemeProvider } from '@/admin/AdminLayout';

export const metadata = {
  title: { default: 'AAMF Admin', template: '%s | AAMF Admin' },
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminRootLayout({ children }) {
  return (
    // MUI (Emotion) is only used by the admin panel; the public site uses Tailwind.
    <ThemeRegistry>
      <AuthProvider>
        <AdminThemeProvider>{children}</AdminThemeProvider>
      </AuthProvider>
    </ThemeRegistry>
  );
}
