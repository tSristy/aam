import { ContentEditor } from '@/admin/pages/Content';
export const metadata = { title: 'New Article' };
export default function Page() { return <ContentEditor type="news" />; }
