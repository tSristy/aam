import { Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import ContactForm from '@/components/site/forms/ContactForm';
import { PreFooter } from '@/components/site/SiteFooter';
import { Container, PageIntro, Photo } from '@/components/site/ui';
import { getMessageTopics, getSite, getSiteImages } from '@/lib/api-server';
import { siteImage } from '@/lib/media';
import { createPageMetadata, jsonLd, siteConfig } from '@/lib/site';
import { splitAuthority, splitRegistration } from '@/lib/site-data';
import { formatDate } from '@/lib/format';
import photoImg from '@/img/Embaded/4.jpg';

export const metadata = createPageMetadata({
  title: 'Contact Us — Mymensingh, Bangladesh',
  description: 'Contact Amzad Ali Memorial Foundation in Mymensingh and Phulpur about healthcare camps, free eye operations, relief support or partnerships.',
  path: '/contact',
});

export const dynamic = 'force-dynamic';

export default async function ContactPage() {
  const [siteImages, site, topics] = await Promise.all([getSiteImages(), getSite(), getMessageTopics()]);
  const s = site.settings;
  const offices = (s.offices || []).filter((o) => o?.address);
  const reg = splitRegistration(s.registration?.number);
  const authority = splitAuthority(s.registration?.authority);

  const contactSchema = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: `Contact ${siteConfig.name}`,
    url: `${siteConfig.url}/contact`,
    mainEntity: { '@type': 'NGO', name: siteConfig.name, email: s.email || siteConfig.contact.email, telephone: s.phone || siteConfig.contact.phone },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(contactSchema) }} />
      <section className="bg-slate-50 border-b border-slate-200">
        <Container className="pt-10 pb-16 sm:pt-14 sm:pb-20">
          <PageIntro
            eyebrow="Mymensingh & Phulpur offices"
            title="Contact us"
            lead="Get in touch about healthcare camps, free eye operations, relief support or anything else about the foundation."
          />
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 bg-white rounded-lg border border-slate-200 p-6 sm:p-8 relative">
              <ContactForm topics={topics.length ? topics : undefined} />
            </div>
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-white rounded-lg border border-slate-200 p-6 space-y-5">
                {offices.map((o, i) => (
                  <div key={o.address} className={i ? 'pt-4 border-t border-slate-200' : ''}>
                    <p className="text-xs font-semibold uppercase tracking-[0.08em] text-blue-700">{o.label || 'Office'}</p>
                    <p className="mt-1.5 text-sm font-medium text-slate-950 flex items-start gap-2">
                      <MapPin className="w-4 h-4 shrink-0 text-blue-700 mt-0.5" aria-hidden="true" />
                      <span>{o.address}</span>
                    </p>
                    {o.map_url && /^https?:\/\//.test(o.map_url) && (
                      <a href={o.map_url} target="_blank" rel="noopener noreferrer" className="mt-1.5 ml-6 inline-block text-xs font-semibold text-blue-700 hover:text-blue-800">
                        Open in Google Maps ↗
                      </a>
                    )}
                  </div>
                ))}
                <div className="pt-4 border-t border-slate-200 space-y-3 text-sm">
                  {s.phone && (
                    <a href={`tel:${s.phone}`} className="flex items-center gap-2.5 font-mono font-semibold text-slate-950 hover:text-blue-700 tabular-nums">
                      <Phone className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
                      <span>{s.phone}</span>
                    </a>
                  )}
                  {s.email && (
                    <a href={`mailto:${s.email}`} className="flex items-center gap-2.5 font-medium text-slate-950 hover:text-blue-700 break-all">
                      <Mail className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
                      <span>{s.email}</span>
                    </a>
                  )}
                </div>
                {reg.primary && (
                  <div className="pt-4 border-t border-slate-200 text-xs text-slate-500 space-y-1">
                    <div className="inline-flex items-start gap-1.5 font-semibold text-slate-800">
                      <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
                      <span>Registered with the {authority.primary.split(',')[0] || 'Department of Social Services'}</span>
                    </div>
                    <div className="font-mono tabular-nums break-words">
                      {reg.primary}
                      {s.registration?.date ? ` · ${formatDate(s.registration.date)}` : ''}
                    </div>
                  </div>
                )}
              </div>
              <Photo image={siteImage(siteImages, 'contact.banner', photoImg)} alt="Foundation programme in Mymensingh" className="rounded-lg aspect-[16/9] border border-slate-200" />
            </div>
          </div>
        </Container>
      </section>
      <PreFooter partners={site.partners} futureVision={s.future_vision} />
    </>
  );
}
