import { Suspense } from 'react';
import { ContentList } from '@/admin/pages/Content';
export const metadata = { title: 'Articles' };
export default function Page() { return <Suspense fallback={null}><ContentList type="news" /></Suspense>; }
