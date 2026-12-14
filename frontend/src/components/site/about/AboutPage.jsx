import { ArrowRight, ArrowUpRight, BookOpen, MapPin, ShieldCheck } from 'lucide-react';
import { PreFooter } from '../SiteFooter';
import { ButtonLink, Container, Eyebrow, Photo, PhotoCaption, SectionHeader } from '../ui';
import { MilestoneSwitcher, TeamDirectory } from './AboutWidgets';
import { areaCounts, findStat, splitAuthority, splitRegistration, statValue, yearsOfService } from '@/lib/site-data';
import { formatDate } from '@/lib/format';

/** Round "REG. NO." seal built from the registration number (no image). */
function RegistrationSeal({ number }) {
  const parts = String(number || '').split('/').map((x) => x.trim()).filter(Boolean);
  const short = parts.length >= 2 ? `${parts[parts.length - 2]} / ${parts[parts.length - 1]}` : parts[0] || '';
  if (!short) return null;
  return (
    <svg viewBox="0 0 80 80" fill="none" className="w-16 h-16 shrink-0" role="img" aria-label={`Registration number ${short}`}>
      <circle cx="40" cy="40" r="37" stroke="#1D4ED8" strokeWidth="1.25" strokeDasharray="3 2" />
      <circle cx="40" cy="40" r="30" stroke="#1E3A8A" strokeWidth="1.25" />
      <text x="40" y="37" textAnchor="middle" fill="#090D16" fontSize="8.5" fontWeight="600" fontFamily="var(--font-mono)">
        REG. NO.
      </text>
      <text x="40" y="49" textAnchor="middle" fill="#1D4ED8" fontSize="10" fontWeight="700" fontFamily="var(--font-mono)">
        {short}
      </text>
    </svg>
  );
}

function BookPlate({ book, year }) {
  return (
    <div className="relative w-36 sm:w-44 shrink-0 select-none" aria-hidden="true">
      <div className="aspect-[3/4] rounded-r-lg rounded-l-xs bg-gradient-to-br from-navy-900 via-[#103460] to-[#051021] border border-blue-500/45 shadow-xl p-4 sm:p-5 flex flex-col justify-between relative overflow-hidden">
        <div className="absolute inset-y-0 left-0 w-2.5 bg-gradient-to-r from-black/55 to-transparent" />
        <div className="pl-2">
          <div className="font-mono text-[10px] tracking-[0.14em] uppercase text-blue-300">AAMF{year ? ` · ${year}` : ''}</div>
          <div className="h-px w-8 bg-blue-400/60 my-3" />
          <div className="font-display text-xl leading-tight font-bold text-white">{book.title}</div>
        </div>
        <div className="pl-2 pt-3 border-t border-white/15">
          {book.author && <div className="text-[11px] text-white font-medium">{book.author}</div>}
          {book.isbn && <div className="font-mono text-[10px] text-blue-300/85 mt-0.5 tabular-nums">ISBN {book.isbn}</div>}
        </div>
      </div>
    </div>
  );
}

export default function AboutPage({ site, images }) {
  const s = site.settings || {};
  const founded = s.founded_year || 2005;
  const years = yearsOfService(s);
  const { districts } = areaCounts(s);
  const districtNames = (s.areas_served || []).map((d) => d.district).join(', ');
  const registeredYear = s.registration?.date ? String(s.registration.date).slice(0, 4) : '';
  const patients = findStat(site.stats, 'patients_treated');
  const milestones = [...(site.timeline || [])].filter((t) => t.is_milestone).sort((a, b) => a.year - b.year || a.id - b.id);
  const bookYear = (site.timeline || []).find((t) => /shasthyo kotha/i.test(t.title))?.year;
  const permanentOffice = (s.offices || []).find((o) => /permanent/i.test(o.label || '')) || (s.offices || [])[1];
  const reg = splitRegistration(s.registration?.number);
  const authority = splitAuthority(s.registration?.authority);
  const values = Array.isArray(s.values) ? s.values : [];

  const ledger = [
    { value: founded, label: 'Year established', note: 'Village Imadpur, Phulpur' },
    registeredYear && { value: registeredYear, label: 'Government registered', note: 'Department of Social Services' },
    districts > 0 && { value: districts, label: 'Districts served', note: districtNames },
    patients && { value: statValue(patients), label: patients.label, note: 'Free consultations and medicine' },
  ].filter(Boolean);

  const pillars = [
    s.mission && { title: 'Mission', text: s.mission },
    s.vision && { title: 'Vision', text: s.vision },
    values.length > 0 && { title: 'Values', text: values.join(' · '), sub: 'Strictly non-political, non-profit social welfare organisation.' },
  ].filter(Boolean);

  return (
    <>
      {/* Hero */}
      <section className="bg-slate-50 border-b border-slate-200">
        <Container className="pt-10 pb-12 sm:pt-14 sm:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center py-2">
              <p className="text-xs sm:text-[13px] font-semibold uppercase tracking-[0.06em] text-blue-700">About us · Since {founded} · Phulpur, Mymensingh</p>
              <h1 className="font-display text-[clamp(2.25rem,4.1vw,3.6rem)] font-bold tracking-[-0.035em] leading-[1.05] text-slate-950 mt-3">
                Amzad Ali Memorial Foundation — serving rural Mymensingh since {founded}.
              </h1>
              {s.mission && <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mt-5">{s.mission}</p>}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <ButtonLink href="#milestones">
                  <span>Explore milestones</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </ButtonLink>
                <ButtonLink href="/volunteer" variant="outline">
                  <span>Become a volunteer</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0 text-blue-700" aria-hidden="true" />
                </ButtonLink>
              </div>
            </div>
            <Photo image={images.banner} alt="Foundation community programme in Phulpur" priority className="lg:col-span-6 rounded-lg border border-slate-200 min-h-[290px] lg:min-h-[420px]">
              <PhotoCaption label="Community health outreach" title="Imadpur & Phulpur" meta={`Since ${founded}`} />
            </Photo>
          </div>

          <dl className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {ledger.map((item) => (
              <div key={item.label} className="flex flex-col">
                <dt className="text-sm font-semibold text-slate-800 mt-1 order-2">{item.label}</dt>
                <dd className="font-display text-3xl sm:text-4xl font-bold text-slate-950 tabular-nums tracking-tight order-1">{item.value}</dd>
                {item.note && <dd className="text-xs text-slate-500 mt-0.5 order-3">{item.note}</dd>}
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* Story + memorial */}
      <section id="story" className="bg-white border-b border-slate-200">
        <Container className="py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 bg-slate-50 rounded-lg border border-slate-200 p-6 sm:p-8 flex flex-col justify-between gap-8">
              <div>
                <Eyebrow>Founded {founded}</Eyebrow>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-slate-950 mt-2">How it began</h2>
                <div className="mt-5 space-y-4 text-[15px] sm:text-base leading-[1.75] text-slate-600 max-w-2xl">
                  {(s.story || []).map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              </div>
              <Photo image={images.family} alt="The family of Amzad Ali Miah" className="rounded-md aspect-[16/9] border border-slate-200" />
            </div>

            <aside className="lg:col-span-5 bg-navy-950 text-white rounded-lg overflow-hidden flex flex-col justify-between border border-slate-900">
              <div className="p-6 sm:p-8">
                <Eyebrow dark>In loving memory</Eyebrow>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-white mt-2">
                  {s.founder?.name || 'Amzad Ali Miah'}
                  {s.founder?.years && <span className="block text-base font-medium text-blue-300 mt-1">{s.founder.years}</span>}
                </h2>
                <Photo image={images.founder} alt={s.founder?.name || 'Amzad Ali Miah'} dark className="mt-5 rounded-md aspect-square border border-white/10" imgClassName="object-[50%_20%]" />
                {s.founder?.bio && <p className="mt-6 text-sm sm:text-[15px] leading-[1.75] text-blue-50/85">{s.founder.bio}</p>}
              </div>
              {permanentOffice?.address && (
                <div className="bg-navy-850 border-t border-white/10 px-6 sm:px-8 py-4 flex items-start gap-2.5 text-xs text-blue-100">
                  <MapPin className="w-4 h-4 shrink-0 text-blue-300 mt-0.5" aria-hidden="true" />
                  <span>{permanentOffice.address}</span>
                </div>
              )}
            </aside>
          </div>
        </Container>
      </section>

      {/* Mission, vision, values */}
      {pillars.length > 0 && (
        <section id="purpose" className="bg-slate-50 border-b border-slate-200">
          <Container className="py-16 sm:py-20">
            <div className="max-w-2xl">
              <Eyebrow>What drives us</Eyebrow>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-slate-950 mt-2">Mission, vision and values</h2>
            </div>
            <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <Photo image={images.purpose} alt="Free healthcare at a foundation camp" className="lg:col-span-5 rounded-lg border border-slate-200 min-h-[280px]">
                <PhotoCaption label="What we do" title="Free healthcare, eye operations & relief" />
              </Photo>
              <div className="lg:col-span-7 divide-y divide-slate-200 border-y border-slate-200 flex flex-col justify-center">
                {pillars.map((p, idx) => (
                  <div key={p.title} className="py-6 grid grid-cols-12 gap-4 items-start">
                    <div className="col-span-3 sm:col-span-2 font-mono text-xs font-semibold text-blue-700 pt-1 tabular-nums">0{idx + 1}</div>
                    <div className="col-span-9 sm:col-span-10">
                      <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-slate-950">{p.title}</h3>
                      <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-slate-600">{p.text}</p>
                      {p.sub && <p className="mt-2 text-xs text-slate-500 leading-relaxed">{p.sub}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Container>
        </section>
      )}

      {/* Milestones */}
      {milestones.length > 0 && (
        <section id="milestones" className="bg-white border-b border-slate-200">
          <Container className="py-16 sm:py-20">
            <SectionHeader eyebrow="Milestones" title={`${years} years of service`} aside={`Key moments since ${founded}. Choose a year.`} />
            <MilestoneSwitcher milestones={milestones} />
          </Container>
        </section>
      )}

      {/* Registration + publication */}
      <section id="credentials" className="bg-slate-50 border-b border-slate-200">
        <Container className="py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {s.registration?.number && (
              <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-5">
                    <div>
                      <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.08em] uppercase text-blue-700">
                        <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Government registered</span>
                      </p>
                      <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-slate-950 mt-2">
                        Registered non-profit{registeredYear ? ` since ${registeredYear}` : ''}
                      </h2>
                    </div>
                    <RegistrationSeal number={reg.primary} />
                  </div>
                  <dl className="mt-5 divide-y divide-slate-200/80 text-sm">
                    {authority.primary && (
                      <div className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4">
                        <dt className="sm:col-span-4 text-xs font-medium text-slate-500">Authority</dt>
                        <dd className="sm:col-span-8 text-slate-950 leading-relaxed font-medium">
                          <div>{authority.primary}</div>
                          {authority.secondary && <div className="text-slate-500 text-xs font-normal mt-1">{authority.secondary}</div>}
                        </dd>
                      </div>
                    )}
                    <div className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4">
                      <dt className="sm:col-span-4 text-xs font-medium text-slate-500">Registration no.</dt>
                      <dd className="sm:col-span-8">
                        <div className="font-mono text-xs sm:text-[13px] font-semibold text-slate-950 tabular-nums">{reg.primary}</div>
                        {reg.secondary && <div className="text-xs text-slate-500 mt-1">{reg.secondary}</div>}
                      </dd>
                    </div>
                    {s.registration?.date && (
                      <div className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4">
                        <dt className="sm:col-span-4 text-xs font-medium text-slate-500">Date</dt>
                        <dd className="sm:col-span-8 font-mono text-xs font-semibold text-blue-700 tabular-nums">{formatDate(s.registration.date)}</dd>
                      </div>
                    )}
                  </dl>
                </div>
                <p className="mt-4 pt-4 border-t border-slate-200 text-xs text-slate-500">Strictly non-political, non-profit social welfare organisation.</p>
              </div>
            )}

            {s.book?.title && (
              <div className="lg:col-span-6 bg-navy-950 text-white rounded-lg p-6 sm:p-8 flex flex-col sm:flex-row gap-6 sm:gap-8 items-start sm:items-center justify-between border border-slate-900">
                <div className="flex-1 min-w-0">
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.08em] uppercase text-blue-300">
                    <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Foundation publication</span>
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-white mt-2">{s.book.title}</h2>
                  {s.book.author && <p className="text-sm font-medium text-blue-300 mt-1">by {s.book.author}</p>}
                  {s.book.description && <p className="mt-4 text-sm sm:text-[15px] leading-[1.7] text-blue-50/85">{s.book.description}</p>}
                  <dl className="mt-6 pt-4 border-t border-white/10 grid grid-cols-2 gap-4 text-xs">
                    {bookYear && (
                      <div>
                        <dt className="text-blue-200/70">Published</dt>
                        <dd className="font-mono text-sm font-semibold text-white mt-0.5 tabular-nums">{bookYear}</dd>
                      </div>
                    )}
                    {s.book.isbn && (
                      <div>
                        <dt className="text-blue-200/70">ISBN</dt>
                        <dd className="font-mono text-xs sm:text-sm font-medium text-white mt-0.5 tabular-nums">{s.book.isbn}</dd>
                      </div>
                    )}
                  </dl>
                </div>
                <BookPlate book={s.book} year={bookYear} />
              </div>
            )}
          </div>
        </Container>
      </section>

      {/* Team */}
      {site.people?.length > 0 && (
        <section id="team" className="bg-white border-b border-slate-200">
          <Container className="py-16 sm:py-20">
            <SectionHeader eyebrow="Our team" title="The people behind AAMF" aside="Volunteers, doctors, engineers and community leaders who give their time to the foundation." className="pb-6" />
            <TeamDirectory people={site.people} />
          </Container>
        </section>
      )}

      <PreFooter partners={site.partners} futureVision={s.future_vision} />
    </>
  );
}
