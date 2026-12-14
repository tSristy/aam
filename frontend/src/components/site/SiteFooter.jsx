import Link from 'next/link';
import { ArrowUpRight, CalendarCheck, Mail, MapPin, Phone } from 'lucide-react';
import { DonateButton } from './Donate';
import { ButtonLink, Container, Eyebrow, SectionHeader } from './ui';

const QUICK_LINKS = [
  ['Home', '/'],
  ['About us', '/about'],
  ['Our work', '/our-work'],
  ['Moments', '/moments'],
  ['News & Articles', '/news-articles'],
  ['Top News', '/top-news'],
  ['Appointment', '/appointment'],
  ['Volunteer', '/volunteer'],
  ['Contact', '/contact'],
];

const SOCIAL_LABELS = { facebook: 'Facebook', youtube: 'YouTube', linkedin: 'LinkedIn' };

export default function SiteFooter({ settings = {}, programs = [] }) {
  const offices = Array.isArray(settings.offices) ? settings.offices.filter((o) => o?.address) : [];
  const socials = Object.entries(settings.social || {}).filter(([, url]) => /^https?:\/\//i.test(url || ''));
  const founded = settings.founded_year || 2005;
  const year = new Date().getFullYear();

  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-white/10">
      <Container className="py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4">
            <Link href="/" className="block w-fit rounded-md" aria-label="The Amzad Ali Memorial Foundation — home">
              <img src="/aamf-logo-full-white.svg" alt="The Amzad Ali Memorial Foundation — Humanitarian Foundation, Estd. 2005" width="286" height="100" className="h-[72px] sm:h-[84px] w-auto" />
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-slate-400 max-w-xs">
              Serving rural communities in Mymensingh since {founded} through free healthcare, eye operations and relief.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <ButtonLink href="/appointment" variant="bright" size="sm">
                <CalendarCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Appointment</span>
              </ButtonLink>
              <DonateButton variant="ghostDark" size="sm" icon={false} />
            </div>
            {socials.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-sm">
                {socials.map(([key, url]) => (
                  <li key={key}>
                    <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-slate-400 hover:text-white">
                      {SOCIAL_LABELS[key] || key}
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="lg:col-span-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-blue-400 font-sans">Quick links</h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
              {QUICK_LINKS.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="text-slate-400 hover:text-white transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-blue-400 font-sans">Programmes</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {programs.map((p) => (
                <li key={p.slug}>
                  <Link href={`/our-work/${encodeURIComponent(p.slug)}`} className="text-slate-400 hover:text-white transition-colors">
                    {p.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-blue-400 font-sans">Reach us</h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              {offices[0] && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 shrink-0 text-blue-400 mt-0.5" aria-hidden="true" />
                  <span>{offices[0].address}</span>
                </li>
              )}
              {settings.phone && (
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 shrink-0 text-blue-400" aria-hidden="true" />
                  <a href={`tel:${settings.phone}`} className="font-mono hover:text-white transition-colors tabular-nums">
                    {settings.phone}
                  </a>
                </li>
              )}
              {settings.email && (
                <li className="flex items-center gap-2.5 min-w-0">
                  <Mail className="w-4 h-4 shrink-0 text-blue-400" aria-hidden="true" />
                  <a href={`mailto:${settings.email}`} className="hover:text-white transition-colors break-all">
                    {settings.email}
                  </a>
                </li>
              )}
              {offices.slice(1).map((o) => (
                <li key={o.address} className="flex items-start gap-2.5 pt-2 border-t border-white/10">
                  <MapPin className="w-4 h-4 shrink-0 text-blue-400 mt-0.5" aria-hidden="true" />
                  <span>{o.address}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
          <span>© {year} Amzad Ali Memorial Foundation. All rights reserved.</span>
          <span>Phulpur, Mymensingh, Bangladesh</span>
        </div>
      </Container>
    </footer>
  );
}

/** Partners strip + "Looking ahead" band (About and Contact pages). */
export function PreFooter({ partners = [], futureVision }) {
  return (
    <>
      {partners.length > 0 && (
        <section id="partners" className="bg-slate-50 border-t border-b border-slate-200">
          <Container className="py-16 sm:py-20">
            <SectionHeader eyebrow="With thanks" title="Our partners" aside="Partners contributing free medicines and donations." />
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-slate-200 rounded-lg bg-white divide-y sm:divide-y-0 sm:divide-x divide-slate-200 overflow-hidden">
              {partners.map((partner) => {
                const logo = partner.images?.[0];
                const Name = partner.website_url ? 'a' : 'span';
                return (
                  <li key={partner.id} className="p-6 flex flex-col justify-between gap-5 bg-white">
                    <div className="flex items-start gap-4">
                      {logo && <img src={logo.thumb_url || logo.url} alt="" className="w-12 h-12 object-contain shrink-0" loading="lazy" />}
                      <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-slate-950">
                        <Name {...(partner.website_url ? { href: partner.website_url, target: '_blank', rel: 'noopener noreferrer', className: 'hover:text-blue-700' } : {})}>{partner.name}</Name>
                      </h3>
                    </div>
                    {partner.contribution && <p className="pt-3 border-t border-slate-200 text-xs font-semibold text-blue-700">{partner.contribution}</p>}
                  </li>
                );
              })}
            </ul>
          </Container>
        </section>
      )}

      <section className="bg-navy-900 text-white">
        <Container className="py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              <Eyebrow dark>Looking ahead</Eyebrow>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-[-0.03em] text-white mt-2 leading-tight">
                Building for the next generation
              </h2>
              {futureVision && <p className="mt-4 text-base sm:text-[17px] leading-[1.75] text-blue-50/85 max-w-2xl">{futureVision}</p>}
            </div>
            <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
              <ButtonLink href="/our-work" variant="white">
                <span>See our work</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </ButtonLink>
              <DonateButton variant="bright" icon={false} />
              <ButtonLink href="/volunteer" variant="ghostDark">Volunteer</ButtonLink>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
