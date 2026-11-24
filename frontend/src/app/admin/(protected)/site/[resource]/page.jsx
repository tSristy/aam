import { notFound } from 'next/navigation';
import { SiteResourcePage } from '@/admin/pages/SiteContent';

const TITLES = { stats: 'Impact Numbers', timeline: 'Timeline', programs: 'Programmes', people: 'People', partners: 'Partners' };

export async function generateMetadata({ params }) {
  const { resource } = await params;
  return { title: TITLES[resource] || 'Website' };
}

export default async function Page({ params }) {
  const { resource } = await params;
  if (!TITLES[resource]) notFound();
  return <SiteResourcePage resource={resource} />;
}
