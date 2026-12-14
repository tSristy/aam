import Link from 'next/link';
import { CalendarDays, Mail, MapPin, Phone } from 'lucide-react';
import { Container, PageIntro, Photo } from '../ui';
import { eventDateText } from '@/lib/site-data';

/** Intro on top, form card on the left, information on the right. */
export default function FormLayout({ eyebrow, title, lead, aside, children }) {
  return (
    <section className="bg-slate-50 border-b border-slate-200">
      <Container className="pt-10 pb-16 sm:pt-14 sm:pb-20">
        <PageIntro eyebrow={eyebrow} title={title} lead={lead} />
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 relative bg-white rounded-lg border border-slate-200 p-6 sm:p-8">{children}</div>
          <aside className="lg:col-span-5 space-y-6">{aside}</aside>
        </div>
      </Container>
    </section>
  );
}

/** Photo + next programme + offices card used beside the forms. */
export function FormAside({ image, imageAlt, settings = {}, event, eventLabel = 'Next programme', links = [] }) {
  const offices = (settings.offices || []).filter((o) => o?.address);
  return (
    <>
      {image && <Photo image={image} alt={imageAlt} sizes="(min-width: 1024px) 40vw, 100vw" className="rounded-lg aspect-[16/9] border border-slate-200" />}
      <div className="bg-white rounded-lg border border-slate-200 p-6 space-y-4">
        {event && (
          <div className="pb-4 border-b border-slate-200">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-blue-700">{eventLabel}</p>
            <p className="mt-1.5 font-display text-base font-bold text-slate-950">{event.title}</p>
            <p className="mt-1 text-sm text-slate-600 flex items-start gap-2">
              <CalendarDays className="w-4 h-4 shrink-0 text-blue-700 mt-0.5" aria-hidden="true" />
              <span>{eventDateText(event)}</span>
            </p>
            {event.location && (
              <p className="mt-1 text-sm text-slate-600 flex items-start gap-2">
                <MapPin className="w-4 h-4 shrink-0 text-blue-700 mt-0.5" aria-hidden="true" />
                <span>{event.location}</span>
              </p>
            )}
          </div>
        )}
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-blue-700">Our offices</p>
        <div className="space-y-3 text-sm text-slate-600">
          {offices.map((o) => (
            <div key={o.address} className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 shrink-0 text-blue-700 mt-0.5" aria-hidden="true" />
              <div>
                {o.label && <div className="font-semibold text-slate-950">{o.label}</div>}
                <div>{o.address}</div>
              </div>
            </div>
          ))}
          {settings.phone && (
            <a href={`tel:${settings.phone}`} className="flex items-center gap-2.5 pt-2 border-t border-slate-200 font-mono font-semibold text-slate-950 hover:text-blue-700 tabular-nums">
              <Phone className="w-4 h-4 shrink-0 text-blue-700" aria-hidden="true" />
              {settings.phone}
            </a>
          )}
          {settings.email && (
            <a href={`mailto:${settings.email}`} className="flex items-center gap-2.5 font-medium text-slate-950 hover:text-blue-700 break-all">
              <Mail className="w-4 h-4 shrink-0 text-blue-700" aria-hidden="true" />
              {settings.email}
            </a>
          )}
        </div>
        {links.length > 0 && (
          <div className="pt-3 border-t border-slate-200 flex flex-wrap gap-x-4 gap-y-2">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="text-xs font-semibold text-blue-700 hover:text-blue-800">
                {l.label} →
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
