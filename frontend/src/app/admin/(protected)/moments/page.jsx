import { Suspense } from 'react';
import { ContentList } from '@/admin/pages/Content';
export const metadata = { title: 'Moments' };
export default function Page() { return <Suspense fallback={null}><ContentList type="moment" /></Suspense>; }
