'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Button } from '@mui/material';
import BlockRoundedIcon from '@mui/icons-material/BlockRounded';
import { useAuth } from '../context/AuthContext';
import { EmptyState, FullPageLoader } from './ui/Feedback';

export default function ProtectedRoute({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isLoggedIn, loading } = useAuth();

  useEffect(() => {
    if (!loading && !isLoggedIn) {
      router.replace(`/admin/login${pathname && pathname !== '/admin' ? `?next=${encodeURIComponent(pathname)}` : ''}`);
    }
  }, [isLoggedIn, loading, router, pathname]);

  if (loading || !isLoggedIn) return <FullPageLoader />;
  return children;
}

/** Page-level guard for display. The API independently rejects the request. */
export function RequirePermission({ permission, children }) {
  const { can } = useAuth();
  if (can(permission)) return children;
  return (
    <EmptyState
      icon={BlockRoundedIcon}
      title="You don't have access to this page"
      message="Your administrator role does not include this section. Contact a Super Admin if you need access."
      action={<Button component={Link} href="/admin" variant="contained">Back to dashboard</Button>}
    />
  );
}
