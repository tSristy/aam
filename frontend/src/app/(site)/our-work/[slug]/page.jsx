import { notFound } from 'next/navigation';
import ProgramPage from '@/page/OurWork/ProgramPage';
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
    getContentPage({ type: 'news', placement: key, limit: 6 }).then((r) => r.items).catch(() => []),
    getContentPage({ type: 'moment', placement: key, limit: 12 }).then((r) => r.items).catch(() => []),
  ]);

  const others = site.programs.filter((p) => p.program_key !== key);
  const otherStats = Object.fromEntries(
    others.map((p) => [p.program_key, site.stats.find((s) => s.program_key === p.program_key && s.is_featured) || site.stats.find((s) => s.program_key === p.program_key)])
  );

  return (
    <ProgramPage
      program={program}
      stats={site.stats.filter((s) => s.program_key === key)}
      timeline={site.timeline.filter((t) => t.program_key === key)}
      events={PROGRAM_EVENTS[key].map((k) => events[k]).filter(Boolean)}
      photos={moments.flatMap((m) => m.images || [])}
      stories={stories}
      others={others}
      otherStats={otherStats}
    />
  );
}
