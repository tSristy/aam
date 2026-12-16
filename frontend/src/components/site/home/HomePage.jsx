import Link from 'next/link';
import { CalendarCheck, CalendarDays, Droplets, GraduationCap, MapPin, MoonStar, Users, Wallet } from 'lucide-react';
import { DonateButton } from '../Donate';
import { ButtonLink, Container, Eyebrow, Photo, SectionHeader, TextLink } from '../ui';
import InitiativeSwitcher from './InitiativeSwitcher';
import { CountUp } from '../Motion';
import { PostMeta } from '../content/Cards';
import {
  PROGRAM_LINKS,
  areaCounts,
  findStat,
  eventDateText,
  lastHeldText,
  momentHref,
  newsHref,
  postCategory,
  postDate,
  postYear,
  statValue,
} from '@/lib/site-data';

const PILLARS = [
  { title: 'Scholarship', text: 'We help funding the education of struggling children, ensuring they have a brighter future.', Icon: GraduationCap },
  { title: 'Eid Zakat', text: 'During Eid, we distribute Zakat funds, meat, and food packages to poor and orphaned families.', Icon: MoonStar },
  { title: 'Tube-Well Installation', text: 'We install and repair tube-wells to ensure clean and safe drinking water in rural areas.', Icon: Droplets },
  { title: 'Monthly Financial Support', text: 'We regularly support health camps and small business grants for struggling families.', Icon: Wallet },
];

const EYE_CARE_POINTS = [
  ['Free Eye Operations', 'We sponsor and arrange cataract and other vision-restoring surgeries for those who cannot afford treatment.'],
  ['Medical Equipment', 'We supply glasses, walking aids, and other necessary tools to help them live more independently, bringing light back to people who have lost their vision due to poverty and lack of medical access.'],
  ['Financial Assistance', 'We provide transportation costs, medicine, hospital expenses, and post-surgery care.'],
];

function initiatives(stats, settings) {
  const metric = (key, label) => {
    const s = findStat(stats, key);
    return s ? `${statValue(s)} ${label}` : '';
  };
  const { districts } = areaCounts(settings);
  return [
    { id: 'healthcare', title: 'Healthcare', summary: 'Clinics, Health Camps, Hospital Development', note: 'Free monthly health camps, specialist consultations and free medicine distribution in Phulpur and surrounding areas.', metric: metric('patients_treated', 'patients treated'), href: PROGRAM_LINKS.healthcare, cta: 'Explore Healthcare' },
    { id: 'education', title: 'Education', summary: 'Scholarships, School Establishment, Library Setup', note: 'Supporting underprivileged students with scholarships and educational assistance, and promoting preventive health education.', metric: metric('students_supported', 'students supported'), href: '/our-work', cta: 'See our work' },
    { id: 'environment', title: 'Environment', summary: 'Tree Plantation, Natural Disaster Relief', note: 'Clean drinking water from tube-well installations, alongside tree plantation and natural disaster relief.', metric: metric('tube_wells', 'tube wells installed'), href: PROGRAM_LINKS.relief_welfare, cta: 'Explore Relief & Welfare' },
    { id: 'women-children', title: 'Women & Children', summary: 'Rights protection, empowerment programs', note: 'Rights protection and empowerment programmes for women and children in the communities we serve.', metric: districts ? `${districts} districts served` : '', href: '/our-work', cta: 'See our work' },
    { id: 'livelihoods', title: 'Livelihoods', summary: 'Microcredit, Vocational Training, Agriculture & Fisheries', note: 'Supporting struggling households through microcredit, vocational training, agriculture and fisheries, and seasonal family relief.', metric: metric('relief_families', 'families helped'), href: '/our-work', cta: 'See our work' },
    { id: 'sports-culture', title: 'Sports & Culture', summary: 'Cultural Events, Sports Activities, Awareness Campaigns', note: 'Cultural events, sports activities and community awareness campaigns, including our health awareness book Shasthyo Kotha.', metric: settings.founded_year ? `Since ${settings.founded_year}` : '', href: '/moments', cta: 'Browse Moments' },
  ];
}

function EventLine({ event, dark = false }) {
  if (!event) return null;
  return (
    <p className={`mt-2 text-xs sm:text-sm flex flex-wrap items-center gap-x-3 gap-y-1 ${dark ? 'text-blue-100' : 'text-slate-600'}`}>
      <span className="inline-flex items-center gap-1.5">
        <CalendarDays className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
        <span className="font-medium">{eventDateText(event, { prefix: 'Next: ' })}</span>
      </span>
    </p>
  );
}

export default function HomePage({ images, events = {}, topNews = [], moments = [], momentsTotal = 0, stats = [], settings = {}, teamCount = 0 }) {
  const [lead, ...rest] = topNews;
  const joinProgram = events.join_program;
  const founded = settings.founded_year || 2005;

  return (
    <>
      {/* 1. Hero: full-width photo, then the next free camp right under it */}
      <section className="relative isolate overflow-hidden bg-navy-900 text-white">
        <Photo image={images.banner} alt="" priority dark sizes="100vw" className="!absolute inset-0 -z-10 animate-settle" />
        {/* Ink wash keeps the text readable on any photo. */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-950/90 via-navy-900/60 to-transparent" aria-hidden="true" />
        <Container className="min-h-[32rem] sm:min-h-[36rem] lg:min-h-[40rem] flex items-end pt-28 pb-14 sm:pb-16">
          <div className="max-w-3xl">
            <h1 className="font-display text-[clamp(2.6rem,6vw,5rem)] font-bold leading-[1.02] tracking-[-0.03em] text-white animate-rise">
              Amzad Ali Memorial Foundation
            </h1>
            <p className="mt-5 text-lg sm:text-xl text-white/90 leading-snug max-w-xl animate-rise [animation-delay:150ms]">
              Serving humanity with compassion and dedication. Empowering society through education, health and development.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3 animate-rise [animation-delay:300ms]">
              <DonateButton variant="bright" />
              <ButtonLink href="/about" variant="ghostDark" className="bg-navy-950/30 backdrop-blur-sm">
                Our story
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-white border-b border-slate-200" aria-label="Next free health camp">
        <Container className="py-6 sm:py-7">
          <div className="flex flex-col lg:flex-row lg:items-center gap-5 lg:gap-10">
            <div className="flex items-start gap-4 flex-1 min-w-0">
              <span className="mt-1.5 w-3 h-3 rounded-full bg-leaf shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-sm text-leaf font-semibold">Next free health camp</p>
                <p className="font-display text-xl sm:text-2xl font-bold text-slate-950 leading-tight">
                  {eventDateText(joinProgram)}
                  {joinProgram?.location ? <span className="font-normal text-slate-600">, {joinProgram.location}</span> : null}
                </p>
                {lastHeldText(joinProgram) && <p className="mt-0.5 text-sm text-slate-500">{lastHeldText(joinProgram)}</p>}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <ButtonLink href="/appointment" size="sm">
                <CalendarCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Book a free appointment</span>
              </ButtonLink>
              <ButtonLink href="/volunteer" variant="outline" size="sm">
                Volunteer at the camp
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>

      {/* 3. Top News */}
      {lead && (
        <section className="bg-white border-b border-slate-200" aria-labelledby="top-news-heading">
          <Container className="py-16 sm:py-20">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
              <div>
                <h2 id="top-news-heading" className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-slate-950 mt-1.5">Top News</h2>
              </div>
              <TextLink href="/top-news">
                <span>See more</span>
              </TextLink>
            </div>

            <Link data-reveal href={newsHref(lead)} className="group py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center border-b border-slate-200">
              <Photo image={lead.images?.[0]} alt={lead.title} className="lg:col-span-6 rounded-lg aspect-[16/10]" />
              <div className="lg:col-span-6">
                <PostMeta item={lead} />
                <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-slate-950 mt-2.5 group-hover:text-blue-700 transition-colors leading-tight">{lead.title}</h3>
                {lead.excerpt && <p className="mt-3.5 text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">{lead.excerpt}</p>}
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-950 group-hover:text-blue-700 transition-colors">
                  <span>Read article</span>
                </span>
              </div>
            </Link>

            {rest.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200 pt-8">
                {rest.map((item) => (
                  <Link key={item.id} href={newsHref(item)} className="group py-5 md:py-0 md:px-7 md:first:pl-0 md:last:pr-0 flex flex-col justify-between gap-4">
                    <span>
                      <PostMeta item={item} />
                      <span className="block font-display text-lg font-bold tracking-[-0.02em] text-slate-950 mt-2 group-hover:text-blue-700 transition-colors leading-snug">{item.title}</span>
                      {item.excerpt && <span className="block mt-2 text-sm text-slate-600 leading-relaxed line-clamp-2">{item.excerpt}</span>}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-800 group-hover:text-blue-700">
                      <span>Read more</span>
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </Container>
        </section>
      )}

      {/* 4. Core initiatives */}
      <section className="bg-navy-950 text-white border-b border-slate-900">
        <Container className="py-16 sm:py-20">
          <SectionHeader dark eyebrow="Focus areas" title="Core Initiatives" aside="Committed to making a lasting positive impact across rural communities in Mymensingh and beyond." className="pb-10" />
          <InitiativeSwitcher items={initiatives(stats, settings)} />
        </Container>
      </section>

      {/* 5. Welfare activities */}
      <section className="bg-white border-b border-slate-200">
        <Container className="py-16 sm:py-20">
          <SectionHeader eyebrow="Direct community support" title="Welfare Activities" aside="Working together to build a stronger, more compassionate community." rule />

          <div data-reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <Photo image={images.eyeCare} alt="Eye care support for visually impaired people" className="lg:col-span-5 rounded-lg aspect-[4/3]" />
            <div className="lg:col-span-7">
              <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-slate-950">Support for Visually Impaired Individuals</h3>
              <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                Our community organises and funds eye care initiatives for underprivileged individuals suffering from vision problems.
              </p>
              <ul className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
                {EYE_CARE_POINTS.map(([title, detail]) => (
                  <li key={title} className="py-5 flex gap-4 items-start">
                    <span className="mt-2 w-2.5 h-2.5 rounded-full bg-sky shrink-0" aria-hidden="true" />
                    <span>
                      <span className="block font-display text-base font-bold text-slate-950">{title}</span>
                      <span className="block mt-1 text-sm text-slate-600 leading-relaxed">{detail}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-6">
                <ButtonLink href={PROGRAM_LINKS.eye_operations} variant="dark" size="sm">
                  <span>Explore Free Eye Operations</span>
                </ButtonLink>
              </div>
            </div>
          </div>

          <div data-reveal className="mt-16 pt-12 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-14">
            {[
              { title: events.flood_relief?.title || 'Flood and Disaster Relief Food Distribution', image: images.floodRelief, event: events.flood_relief, stat: findStat(stats, 'relief_families'), statLabel: 'Families helped' },
              { title: events.winter_clothing?.title || 'Winter Clothing Distribution', image: images.winterClothing, event: events.winter_clothing, stat: findStat(stats, 'relief_last_year'), statLabel: 'Families last year' },
            ].map((card) => (
              <article key={card.title} className="flex flex-col">
                <Photo image={card.image} alt={card.title} className="rounded-lg aspect-[16/10]" />
                <div className="mt-5 flex items-start justify-between gap-6">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-500 inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-blue-700 shrink-0" aria-hidden="true" />
                      <span>{card.event?.location || 'Phulpur, Mymensingh'}</span>
                    </p>
                    <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-slate-950 mt-1.5">{card.title}</h3>
                    <EventLine event={card.event} />
                    <TextLink href={PROGRAM_LINKS.relief_welfare} className="mt-4">
                      <span>Learn more</span>
                    </TextLink>
                  </div>
                  {card.stat && (
                    <div className="text-right shrink-0">
                      <CountUp value={statValue(card.stat)} className="block font-display text-2xl sm:text-3xl font-bold text-slate-950 tabular-nums" />
                      <div className="text-xs text-slate-500 mt-0.5">{card.statLabel}</div>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </Container>
      </section>

      {/* 6. Donation, Eid Zakat & Collaboration */}
      <section className="bg-slate-50 border-b border-slate-200">
        <Container className="py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end pb-10 border-b border-slate-200">
            <div className="lg:col-span-6">
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-slate-950 mt-2">Donation, Eid Zakat &amp; Collaboration</h2>
            </div>
            <div className="lg:col-span-6">
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                We believe in building a stronger, more compassionate society by standing beside those who need help the most. Every project is fueled by community donations, volunteer work, and the belief that small acts of kindness can create lasting change.
              </p>
              <DonateButton variant="primary" size="sm" className="mt-5" />
            </div>
          </div>
          <ul data-reveal className="pt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-10 gap-y-10">
            {PILLARS.map(({ title, text, Icon }) => (
              <li key={title}>
                <Icon className="w-7 h-7 text-blue-700 mb-4" strokeWidth={1.75} aria-hidden="true" />
                <h3 className="font-display text-lg font-bold tracking-[-0.015em] text-slate-950">{title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{text}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* 7. Join our program (date and place from Event Management) + recent moments */}
      <section id="join-our-program" className="bg-white border-b border-slate-200" aria-labelledby="join-heading">
        <Container className="py-16 sm:py-20">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-slate-200">
            <div>
              <Eyebrow>Join our program</Eyebrow>
              <h2 id="join-heading" className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-slate-950 mt-2">
                {joinProgram?.title || 'Monthly Patient Consultation Activities'}
              </h2>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-700">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
                  <span className="font-semibold">{eventDateText(joinProgram)}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
                  <span>{joinProgram?.location || 'Location to be announced'}</span>
                </span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <ButtonLink href="/appointment" size="sm">
                <CalendarCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Book an Appointment</span>
              </ButtonLink>
              <ButtonLink href="/volunteer" variant="outline" size="sm">
                <Users className="w-4 h-4 shrink-0 text-blue-700" aria-hidden="true" />
                <span>Volunteer with Us</span>
              </ButtonLink>
            </div>
          </div>

          {moments.length > 0 && (
            <>
              <div data-reveal className="pt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {moments.map((m) => (
                  <Link key={m.id} href={momentHref(m)} className="group flex flex-col">
                    <Photo image={m.images?.[0]} alt={m.title} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="rounded-lg aspect-[4/3]" />
                    <span className="mt-3.5 flex items-center gap-2 text-xs text-slate-500 min-w-0">
                      <span className="truncate">{[m.location, postYear(m)].filter(Boolean).join(', ')}</span>
                    </span>
                    <span className="font-display text-base font-bold tracking-[-0.015em] text-slate-950 mt-1 group-hover:text-blue-700 transition-colors leading-snug">{m.title}</span>
                  </Link>
                ))}
              </div>
              <div className="mt-10 pt-6 border-t border-slate-200 flex justify-end">
                <TextLink href="/moments">
                  <span>View all {momentsTotal || ''} Moments</span>
                </TextLink>
              </div>
            </>
          )}
        </Container>
      </section>

      {/* 8. Our story */}
      <section className="bg-navy-900 text-white">
        <Container className="py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-7">
              <Eyebrow dark>Since {founded}</Eyebrow>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-[-0.03em] text-white mt-3 leading-tight">Our Story</h2>
              <p className="mt-2 text-lg sm:text-xl font-medium text-blue-300">A man who dedicated his life to serving the community</p>
              <p className="mt-5 text-base sm:text-[17px] text-blue-50/85 leading-[1.75] max-w-2xl">
                Amzad Ali Memorial Foundation was established to honour the memory of Amzad Ali Miah, a man who dedicated his life to serving the community. Inspired by his humanitarian values, the foundation focuses on education, healthcare, social welfare, and community development. Since {founded}, it has been working to bring positive change to rural communities in Mymensingh and beyond.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <ButtonLink href="/about" variant="white">
                  <span>Learn more about us</span>
                </ButtonLink>
                {teamCount > 0 && (
                  <ButtonLink href="/about#team" variant="ghostDark">
                    Meet our {teamCount}-member team
                  </ButtonLink>
                )}
              </div>
            </div>
            <div className="lg:col-span-5">
              <Photo image={images.founder} alt="Amzad Ali Miah, whose humanitarian legacy inspired the foundation" dark className="rounded-lg aspect-[4/3] max-w-md lg:max-w-none mx-auto border border-white/10" imgClassName="object-[50%_20%]" />
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
