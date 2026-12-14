import { ArrowRight, CalendarCheck } from 'lucide-react';
import { DonateButton } from '../Donate';
import { ButtonLink, Container, Eyebrow, Photo, PhotoCaption, SectionHeader } from '../ui';
import { DistrictExplorer, ProgrammeExplorer, TimelineFilter } from './OurWorkWidgets';
import { PROGRAM_LABELS, areaCounts, featuredStats, programHref, programStat, statValue, yearsOfService } from '@/lib/site-data';
import { programImage } from '@/lib/program-images';

export function programFacts(timeline, key, max = 4) {
  return timeline
    .filter((t) => t.program_key === key)
    .sort((a, b) => a.year - b.year)
    .slice(-max)
    .map((t) => `${t.year} — ${t.title}${t.numbers ? ` (${t.numbers})` : ''}`);
}

export default function OurWorkPage({ site, heroImage }) {
  const s = site.settings || {};
  const founded = s.founded_year || 2005;
  const years = yearsOfService(s);
  const { districts, places } = areaCounts(s);
  const timeline = [...(site.timeline || [])].sort((a, b) => a.year - b.year || a.id - b.id);
  const stats = featuredStats(site.stats);

  const programs = site.programs.map((p) => {
    const stat = programStat(site.stats, p.program_key);
    return {
      id: p.id,
      program_key: p.program_key,
      name: p.name,
      href: programHref(p),
      since: p.start_year,
      tagline: p.tagline,
      description: p.description,
      frequency: p.frequency,
      image: programImage(p),
      stat: stat ? { value: statValue(stat), label: stat.label } : null,
      facts: programFacts(timeline, p.program_key),
    };
  });

  return (
    <>
      {/* Hero + impact numbers */}
      <section className="bg-slate-50 border-b border-slate-200">
        <Container className="pt-10 pb-12 sm:pt-14 sm:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center py-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs sm:text-[13px] font-semibold uppercase tracking-[0.06em] text-blue-700">Our work · Since {founded}</p>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {years} years · {districts} districts · {places} areas
                </span>
              </div>
              <h1 className="font-display text-[clamp(2.5rem,4.5vw,3.85rem)] font-bold tracking-[-0.035em] leading-[1.05] text-slate-950 mt-3">Our Work</h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mt-5">
                Free healthcare, sight-restoring surgery and relief for rural families in northern Mymensingh.
              </p>
              {s.mission && <p className="text-sm text-slate-500 leading-relaxed max-w-xl mt-4 pt-4 border-t border-slate-200">{s.mission}</p>}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <ButtonLink href="/appointment">
                  <CalendarCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Book an Appointment</span>
                </ButtonLink>
                <ButtonLink href="#programmes" variant="outline">
                  <span>Explore programmes</span>
                  <ArrowRight className="w-4 h-4 shrink-0 text-blue-700" aria-hidden="true" />
                </ButtonLink>
              </div>
            </div>
            <Photo image={heroImage} alt="Foundation relief and healthcare work in Phulpur" priority className="lg:col-span-6 rounded-lg border border-slate-200 min-h-[300px] lg:min-h-[420px]">
              <PhotoCaption label="Our impact so far" title="Free medical care, eye surgery & relief" meta={`${years} years`} />
            </Photo>
          </div>

          {stats.length > 0 && (
            <div className="mt-10 pt-8 border-t border-slate-200">
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-6">
                <Eyebrow>Our impact so far</Eyebrow>
                <span className="font-display text-base font-semibold text-slate-800">{years} years, in numbers</span>
              </div>
              <dl className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-6 gap-y-6">
                {stats.map((stat) => (
                  <div key={stat.id} className="flex flex-col">
                    <dt className="text-sm font-semibold text-slate-800 mt-1 order-2">{stat.label}</dt>
                    <dd className="font-display text-3xl sm:text-[2.1rem] font-bold text-slate-950 tabular-nums tracking-tight order-1">{statValue(stat)}</dd>
                    {stat.program_key && <dd className="text-xs text-slate-500 mt-0.5 leading-snug order-3">{PROGRAM_LABELS[stat.program_key]}</dd>}
                  </div>
                ))}
              </dl>
            </div>
          )}
        </Container>
      </section>

      {/* Programmes */}
      {programs.length > 0 && (
        <section id="programmes" className="bg-white border-b border-slate-200">
          <Container className="py-16 sm:py-20">
            <SectionHeader eyebrow="What we do" title="Our Programmes" aside="Choose a programme to see what it does, or open its own page." />
            <ProgrammeExplorer programs={programs} />
          </Container>
        </section>
      )}

      {/* Timeline */}
      {timeline.length > 0 && (
        <section id="timeline" className="bg-slate-50 border-b border-slate-200">
          <Container className="py-16 sm:py-20">
            <SectionHeader eyebrow={`From ${founded} to today`} title="Our work so far" aside="What we have done, year by year." className="pb-6" />
            <TimelineFilter entries={timeline} />
          </Container>
        </section>
      )}

      {/* Areas served */}
      {s.areas_served?.length > 0 && (
        <section id="coverage" className="bg-white border-b border-slate-200">
          <Container className="py-16 sm:py-20">
            <SectionHeader eyebrow="Areas we serve" title="Where we work" aside={`${districts} neighbouring districts, anchored by our founding centre in Imadpur, Phulpur.`} />
            <DistrictExplorer areas={s.areas_served} />
          </Container>
        </section>
      )}

      {/* Call to action */}
      <section className="bg-navy-900 text-white">
        <Container className="py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              <Eyebrow dark>Be part of it</Eyebrow>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-[-0.03em] text-white mt-2 leading-tight">Help us reach the next family</h2>
              <p className="mt-4 text-base sm:text-[17px] leading-[1.75] text-blue-50/85 max-w-2xl">Book a free consultation, volunteer at a camp, or support the work with a donation.</p>
            </div>
            <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
              <ButtonLink href="/appointment" variant="white">
                <CalendarCheck className="w-4 h-4 shrink-0 text-blue-700" aria-hidden="true" />
                <span>Book an Appointment</span>
              </ButtonLink>
              <ButtonLink href="/volunteer" variant="bright">Volunteer</ButtonLink>
              <DonateButton variant="ghostDark" icon={false} />
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
