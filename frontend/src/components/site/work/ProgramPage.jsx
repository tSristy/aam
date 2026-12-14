import Link from 'next/link';
import { ArrowLeft, ArrowRight, CalendarCheck, CalendarDays, CheckCircle2, MapPin, Users } from 'lucide-react';
import { DonateButton } from '../Donate';
import { ButtonLink, Container, Eyebrow, Photo, SectionHeader, TextLink, cx } from '../ui';
import { ArticleCard } from '../content/Cards';
import { eventDateText, momentHref, postYear, programHref, statValue } from '@/lib/site-data';
import { programImage } from '@/lib/program-images';

export default function ProgramPage({ program, programs = [], stats = [], timeline = [], events = [], moments = [], stories = [], areas = [] }) {
  const medical = program.program_key !== 'relief_welfare';
  const headline = stats.find((s) => s.is_featured) || stats[0];
  const extraPhotos = (program.images || []).slice(1);
  const milestones = [...timeline].sort((a, b) => a.year - b.year);

  const facts = [
    program.start_year && `Running since ${program.start_year}`,
    program.frequency && `How often: ${program.frequency}`,
    ...stats.map((s) => `${statValue(s)} — ${s.label}`),
    program.partners_text && `Partners: ${program.partners_text}`,
  ].filter(Boolean);

  return (
    <>
      {/* Hero */}
      <section className="bg-slate-50 border-b border-slate-200">
        <Container className="pt-8 pb-12 sm:pt-12 sm:pb-16">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200">
            <Link href="/our-work" className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 hover:text-blue-700 whitespace-nowrap">
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Back to Our Work</span>
            </Link>
            {programs.length > 1 && (
              <nav className="flex items-center gap-1 p-1 bg-slate-200/75 border border-slate-200 rounded-lg max-w-full overflow-x-auto" aria-label="Programmes">
                {programs.map((p) => {
                  const active = p.id === program.id;
                  return (
                    <Link
                      key={p.id}
                      href={programHref(p)}
                      aria-current={active ? 'page' : undefined}
                      className={cx(
                        'px-3.5 py-2 rounded-md text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 border',
                        active ? 'bg-white text-slate-950 border-slate-200/80 font-semibold' : 'text-slate-600 hover:text-slate-950 border-transparent font-medium'
                      )}
                    >
                      {p.name}
                    </Link>
                  );
                })}
              </nav>
            )}
          </div>

          <div className="pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="flex flex-wrap items-center gap-2 text-xs font-semibold text-blue-700 uppercase tracking-[0.08em]">
                <span>Programme</span>
                {program.start_year && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">Since {program.start_year}</span>
                  </>
                )}
              </p>
              <h1 className="font-display text-[clamp(2.25rem,4vw,3.4rem)] font-bold tracking-[-0.035em] leading-[1.06] text-slate-950 mt-3">{program.name}</h1>
              {program.tagline && <p className="text-base sm:text-lg text-slate-600 leading-relaxed mt-4">{program.tagline}</p>}
              {program.description && <p className="text-sm sm:text-[15px] text-slate-600 leading-[1.75] mt-4 pt-4 border-t border-slate-200 whitespace-pre-line">{program.description}</p>}

              {(headline || program.frequency) && (
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-lg bg-white border border-slate-200">
                  {headline && (
                    <div>
                      <span className="text-xs text-slate-500">So far</span>
                      <div className="font-display text-2xl sm:text-3xl font-bold text-blue-700 tabular-nums mt-0.5">{statValue(headline)}</div>
                      <div className="text-xs font-medium text-slate-700 mt-0.5">{headline.label}</div>
                    </div>
                  )}
                  {program.frequency && (
                    <div>
                      <span className="text-xs text-slate-500">How often</span>
                      <div className="text-sm font-semibold text-slate-950 mt-1 flex items-start gap-1.5">
                        <CalendarDays className="w-4 h-4 shrink-0 text-blue-700 mt-0.5" aria-hidden="true" />
                        <span>{program.frequency}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="mt-8 flex flex-wrap gap-3">
                {medical && (
                  <ButtonLink href="/appointment">
                    <CalendarCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Book an Appointment</span>
                  </ButtonLink>
                )}
                <ButtonLink href="/volunteer" variant="outline">
                  <Users className="w-4 h-4 shrink-0 text-blue-700" aria-hidden="true" />
                  <span>Volunteer</span>
                </ButtonLink>
                <DonateButton variant="dark" />
              </div>
            </div>

            <Photo image={programImage(program)} alt={program.name} priority className="lg:col-span-6 rounded-lg border border-slate-200 min-h-[290px] lg:min-h-[420px]">
              {(program.frequency || program.start_year) && (
                <div className="absolute inset-x-0 bottom-0 px-5 py-4 border-t border-slate-200 bg-white/95 flex items-center justify-between gap-4">
                  <span className="text-xs font-semibold text-slate-900">{program.frequency}</span>
                  {program.start_year && <span className="font-mono text-xs text-blue-700 font-semibold tabular-nums shrink-0">Since {program.start_year}</span>}
                </div>
              )}
            </Photo>
          </div>
        </Container>
      </section>

      {/* Next date (Event Management) */}
      <section className="bg-navy-900 text-white">
        <Container className="py-12 sm:py-14">
          <div className={cx('grid grid-cols-1 gap-8 items-center', events.length > 0 && 'lg:grid-cols-12')}>
            <div className={events.length > 0 ? 'lg:col-span-5' : ''}>
              <Eyebrow dark>Coming up</Eyebrow>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-white mt-2">{events.length ? 'Next date' : 'How to take part'}</h2>
              {!events.length && (
                <p className="mt-3 text-base text-blue-50/85 leading-relaxed max-w-2xl">
                  {program.program_key === 'eye_operations'
                    ? 'Operations are scheduled as funds allow. Register for a consultation and our team will contact you when the next round of surgeries is arranged.'
                    : 'Contact the foundation office to find out when the next distribution takes place.'}
                </p>
              )}
              <div className="mt-6 flex flex-wrap gap-3">
                {medical && <ButtonLink href="/appointment" variant="white">Book an Appointment</ButtonLink>}
                <ButtonLink href="/volunteer" variant={medical ? 'ghostDark' : 'white'}>Volunteer</ButtonLink>
              </div>
            </div>
            {events.length > 0 && (
              <ul className="lg:col-span-7 space-y-3">
                {events.map((e) => (
                  <li key={e.key} className="p-5 rounded-lg bg-white/[0.06] border border-white/15">
                    <p className="font-display text-lg font-bold text-white">{e.title}</p>
                    <p className="mt-2 flex flex-col sm:flex-row sm:flex-wrap gap-x-6 gap-y-1.5 text-sm text-blue-50/90">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="w-4 h-4 text-blue-300 shrink-0" aria-hidden="true" />
                        <span className="font-semibold">{eventDateText(e)}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-blue-300 shrink-0" aria-hidden="true" />
                        <span>{e.location || 'Location to be announced'}</span>
                      </span>
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Container>
      </section>

      {/* How it works */}
      {program.steps?.length > 0 && (
        <section className="bg-white border-b border-slate-200">
          <Container className="py-16 sm:py-20">
            <SectionHeader eyebrow="How it works" title={`${program.steps.length} simple steps`} />
            <ol className={cx('grid grid-cols-1 sm:grid-cols-2 gap-4', program.steps.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3')}>
              {program.steps.map((step, i) => (
                <li key={step} className="rounded-lg border border-slate-200 bg-slate-50 p-6">
                  <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums">Step 0{i + 1}</span>
                  <p className="font-display text-lg font-bold tracking-[-0.015em] text-slate-950 mt-2">{step}</p>
                </li>
              ))}
            </ol>
          </Container>
        </section>
      )}

      {/* Facts + milestones */}
      <section className="bg-slate-50 border-b border-slate-200">
        <Container className="py-16 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 bg-white rounded-lg border border-slate-200 p-6 sm:p-8">
            <Eyebrow>At a glance</Eyebrow>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-slate-950 mt-2">Programme facts</h2>
            <ul className="mt-6 space-y-4">
              {facts.map((f) => (
                <li key={f} className="flex items-start gap-3 text-sm sm:text-[15px] text-slate-700 leading-relaxed">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-blue-700 mt-1" aria-hidden="true" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6 bg-white rounded-lg border border-slate-200 p-6 sm:p-8">
            <Eyebrow>Year by year</Eyebrow>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-slate-950 mt-2">{program.name} through the years</h2>
            {milestones.length ? (
              <ol className="mt-6 divide-y divide-slate-200 border-t border-slate-200">
                {milestones.map((t) => (
                  <li key={t.id} className="py-4 flex items-start justify-between gap-4">
                    <div>
                      <div className="font-mono text-sm font-bold text-slate-950 tabular-nums">{t.year}</div>
                      <div className="font-display text-base font-bold text-slate-800 mt-0.5">{t.title}</div>
                      {t.location && <div className="text-xs text-slate-500 mt-1">{t.location}</div>}
                    </div>
                    {t.numbers && <span className="font-mono text-xs font-semibold text-blue-700 shrink-0 tabular-nums text-right max-w-[45%]">{t.numbers}</span>}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-6 text-sm text-slate-500">Years will appear here once they are added in the admin panel.</p>
            )}
          </div>
        </Container>
      </section>

      {/* Areas + moments */}
      {(areas.length > 0 || moments.length > 0 || extraPhotos.length > 0) && (
        <section className="bg-white border-b border-slate-200">
          <Container className="py-16 sm:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {areas.length > 0 && (
                <div className={moments.length || extraPhotos.length ? 'lg:col-span-5' : 'lg:col-span-12'}>
                  <Eyebrow>Where we work</Eyebrow>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-slate-950 mt-2">Districts &amp; areas served</h2>
                  <ul className={cx('mt-6 gap-4', moments.length || extraPhotos.length ? 'space-y-4' : 'grid sm:grid-cols-2 lg:grid-cols-4')}>
                    {areas.map((d) => (
                      <li key={d.district} className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display font-bold text-slate-950">{d.district}</span>
                          <span className="font-mono text-xs text-blue-700 tabular-nums">
                            {d.places?.length || 0} {d.places?.length === 1 ? 'area' : 'areas'}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{(d.places || []).join(' · ')}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {(moments.length > 0 || extraPhotos.length > 0) && (
                <div className={areas.length ? 'lg:col-span-7' : 'lg:col-span-12'}>
                  <div className="flex items-center justify-between gap-4 pb-6">
                    <div>
                      <Eyebrow>From the field</Eyebrow>
                      <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-slate-950 mt-1">Programme moments</h2>
                    </div>
                    <TextLink href="/moments">
                      <span>All moments</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </TextLink>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {moments.map((m) => (
                      <Link key={m.id} href={momentHref(m)} className="group rounded-lg border border-slate-200 overflow-hidden bg-white hover:border-blue-400 transition-colors">
                        <Photo image={m.images?.[0]} alt={m.title} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw" className="aspect-[16/10] border-b border-slate-200" />
                        <span className="block p-4">
                          <span className="font-mono text-xs text-blue-700 font-semibold tabular-nums">
                            {[postYear(m), m.location].filter(Boolean).join(' · ')}
                          </span>
                          <span className="block font-display text-base font-bold text-slate-950 mt-1 group-hover:text-blue-700">{m.title}</span>
                        </span>
                      </Link>
                    ))}
                    {extraPhotos.map((img) => (
                      <a key={img.id || img.url} href={img.url} target="_blank" rel="noopener noreferrer" className="block rounded-lg border border-slate-200 overflow-hidden hover:border-blue-400">
                        <Photo image={img} alt={`${program.name} photo`} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw" className="aspect-[16/10]" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Container>
        </section>
      )}

      {/* Stories */}
      {stories.length > 0 && (
        <section className="bg-slate-50 border-b border-slate-200">
          <Container className="py-16 sm:py-20">
            <SectionHeader eyebrow="Stories" title={`News from ${program.name}`} aside={<TextLink href="/news-articles">All news <ArrowRight className="w-4 h-4" aria-hidden="true" /></TextLink>} />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {stories.map((item) => (
                <ArticleCard key={item.id} item={item} />
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* Other programmes */}
      {programs.length > 1 && (
        <section className="bg-white">
          <Container className="py-16 sm:py-20">
            <SectionHeader eyebrow="More of our work" title="Other programmes" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {programs
                .filter((p) => p.id !== program.id)
                .map((p) => (
                  <Link key={p.id} href={programHref(p)} className="group grid grid-cols-5 rounded-lg border border-slate-200 bg-slate-50 overflow-hidden hover:border-blue-400 transition-colors">
                    <Photo image={programImage(p)} alt="" sizes="20vw" className="col-span-2 min-h-[160px]" />
                    <span className="col-span-3 p-5 sm:p-6 flex flex-col justify-between gap-4">
                      <span>
                        {p.start_year && <span className="font-mono text-xs text-blue-700 font-semibold tabular-nums">Since {p.start_year}</span>}
                        <span className="block font-display text-xl font-bold tracking-[-0.02em] text-slate-950 mt-1 group-hover:text-blue-700">{p.name}</span>
                        {p.tagline && <span className="block mt-1.5 text-sm text-slate-600 leading-relaxed line-clamp-2">{p.tagline}</span>}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
                        Open programme <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </span>
                  </Link>
                ))}
            </div>
          </Container>
        </section>
      )}
    </>
  );
}
