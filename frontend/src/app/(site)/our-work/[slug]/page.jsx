import { notFound } from 'next/navigation';
import ProgramPage from '@/components/site/work/ProgramPage';
import { getContentPage, getEvents, getSite } from '@/lib/api-server';
import { absoluteUrl, createPageMetadata } from '@/lib/site';
import { safeDecode } from '@/lib/media';

export const dynamic = 'force-dynamic';

// Which Event Management entries belong to which programme.
const PROGRAM_EVENTS = {
  healthcare: ['join_program'],
  eye_operations: [],
  relief_welfare: ['winter_clothing', 'flood_relief'],
};

async function load(slug) {
  const site = await getSite();
  const program = site.programs.find((p) => p.slug === safeDecode(slug));
  return { site, program };
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { program } = await load(slug);
  if (!program) return { title: 'Not Found', robots: { index: false } };
  const meta = createPageMetadata({
    title: `${program.name} — Our Work`,
    description: program.tagline || program.description?.slice(0, 155),
    path: `/our-work/${program.slug}`,
  });
  if (program.images?.[0]) meta.openGraph = { ...meta.openGraph, images: [{ url: absoluteUrl(program.images[0].url), alt: program.name }] };
  return meta;
}

export default async function Page({ params }) {
  const { slug } = await params;
  const { site, program } = await load(slug);
  if (!program) notFound();
  const key = program.program_key;

  const [events, stories, moments] = await Promise.all([
    getEvents(),
    getContentPage({ type: 'news', placement: key, limit: 3 }).then((r) => r.items).catch(() => []),
    getContentPage({ type: 'moment', placement: key, limit: 4 }).then((r) => r.items).catch(() => []),
  ]);

  return (
    <ProgramPage
      program={program}
      programs={site.programs}
      stats={site.stats.filter((s) => s.program_key === key)}
      timeline={site.timeline.filter((t) => t.program_key === key)}
      events={(PROGRAM_EVENTS[key] || []).map((k) => events[k]).filter(Boolean)}
      moments={moments.slice(0, 4)}
      stories={stories}
      areas={site.settings.areas_served || []}
    />
  );
}
