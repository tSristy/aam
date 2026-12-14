import Link from 'next/link';
import { ArrowLeft, ArrowRight, Calendar, MapPin } from 'lucide-react';
import { DonateButton } from '../Donate';
import { Container, Photo, TextLink, buttonClass } from '../ui';
import { MomentCard } from './Cards';
import Gallery from './Gallery';
import { PROGRAM_LABELS, PROGRAM_LINKS, newsHref, postCategory, postDate, postYear } from '@/lib/site-data';

function programLinks(item) {
  return (item.placements || []).filter((p) => PROGRAM_LINKS[p]).map((p) => ({ key: p, label: PROGRAM_LABELS[p], href: PROGRAM_LINKS[p] }));
}

export function ArticleDetail({ item, shareUrl, more = [] }) {
  const [cover, ...photos] = item.images || [];
  const programs = programLinks(item);
  const date = postDate(item);

  return (
    <>
      <article className="bg-slate-50 border-b border-slate-200">
        <Container narrow className="pt-8 pb-14 sm:pt-12 sm:pb-20">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200">
            <Link href="/news-articles" className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 hover:text-blue-700 whitespace-nowrap">
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>All News &amp; Articles</span>
            </Link>
            <Link href="/top-news" className="text-xs font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap">
              View Top News →
            </Link>
          </div>

          <header className="mt-8">
            <p className="flex flex-wrap items-center gap-2.5 text-xs font-semibold text-blue-700">
              {item.is_top_news && (
                <>
                  <span className="uppercase tracking-[0.08em]">Top News</span>
                  <span aria-hidden="true">·</span>
                </>
              )}
              <span>{postCategory(item)}</span>
              {date && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                    <time dateTime={item.published_at || item.created_at}>{date}</time>
                  </span>
                </>
              )}
              {item.location && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-slate-500 font-normal">
                    <MapPin className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
                    {item.location}
                  </span>
                </>
              )}
            </p>
            <h1 className="font-display text-[clamp(2rem,3.8vw,3rem)] font-bold tracking-[-0.03em] leading-[1.1] text-slate-950 mt-3">{item.title}</h1>
            {item.excerpt && <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">{item.excerpt}</p>}
          </header>

          {cover && <Photo image={cover} alt={cover.alt_text || item.title} priority sizes="(min-width: 900px) 860px, 100vw" className="mt-8 rounded-lg aspect-[16/9] border border-slate-200" />}

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 min-w-0">
              <div className="rich-text" dangerouslySetInnerHTML={{ __html: item.content || '' }} />
              {photos.length > 0 && (
                <div className="mt-10">
                  <h2 className="font-display text-xl font-bold text-slate-950 mb-4">Photos</h2>
                  <Gallery images={photos} alt={item.title} cols="grid-cols-2 sm:grid-cols-3" />
                </div>
              )}
              {item.tags?.length > 0 && (
                <ul className="mt-8 flex flex-wrap gap-2" aria-label="Tags">
                  {item.tags.map((t) => (
                    <li key={t} className="px-2.5 py-1 rounded-md border border-slate-200 bg-white text-xs text-slate-600">
                      {t}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <aside className="lg:col-span-4 rounded-lg bg-white border border-slate-200 p-5 space-y-4 lg:sticky lg:top-24">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-blue-700">About this story</p>
              <dl className="divide-y divide-slate-200/80 text-xs">
                {date && (
                  <div className="py-2.5">
                    <dt className="text-slate-500">Published</dt>
                    <dd className="font-mono font-semibold text-slate-950 mt-0.5 tabular-nums">{date}</dd>
                  </div>
                )}
                {item.source && (
                  <div className="py-2.5">
                    <dt className="text-slate-500">Source</dt>
                    <dd className="font-medium text-slate-900 mt-0.5">{item.source}</dd>
                  </div>
                )}
                {programs.length > 0 && (
                  <div className="py-2.5">
                    <dt className="text-slate-500">Programme</dt>
                    <dd className="font-medium text-slate-900 mt-0.5">{programs.map((p) => p.label).join(', ')}</dd>
                  </div>
                )}
              </dl>
              {programs[0] && (
                <Link href={programs[0].href} className={buttonClass('dark', 'sm', 'w-full text-xs')}>
                  Open {programs[0].label}
                </Link>
              )}
              <DonateButton variant="outline" size="sm" className="w-full text-xs">Support this work</DonateButton>
              {shareUrl && (
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-center text-xs font-semibold text-slate-600 hover:text-blue-700"
                >
                  Share on Facebook ↗
                </a>
              )}
            </aside>
          </div>
        </Container>
      </article>

      {more.length > 0 && (
        <section className="bg-white border-b border-slate-200">
          <Container className="py-14 sm:py-16">
            <div className="flex items-center justify-between gap-4 pb-6">
              <h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-slate-950">More News &amp; Articles</h2>
              <TextLink href="/news-articles">All articles →</TextLink>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {more.map((o) => (
                <Link key={o.id} href={newsHref(o)} className="bg-slate-50 rounded-lg border border-slate-200 p-5 hover:border-blue-400 transition-colors flex flex-col justify-between gap-4">
                  <span>
                    <span className="font-mono text-xs text-blue-700 font-semibold tabular-nums">
                      {postCategory(o)} · {postDate(o)}
                    </span>
                    <span className="block font-display text-lg font-bold tracking-[-0.02em] text-slate-950 mt-2 leading-snug">{o.title}</span>
                  </span>
                  <span className="text-xs font-semibold text-blue-700">Read article →</span>
                </Link>
              ))}
            </div>
          </Container>
        </section>
      )}
    </>
  );
}

export function MomentDetail({ item, more = [] }) {
  const images = item.images || [];
  const [cover, ...rest] = images;
  const programs = programLinks(item);
  const year = postYear(item);

  return (
    <>
      <section className="bg-slate-50 border-b border-slate-200">
        <Container className="max-w-5xl pt-8 pb-16 sm:pt-12 sm:pb-20">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200">
            <Link href="/moments" className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 hover:text-blue-700 whitespace-nowrap">
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Back to Moments</span>
            </Link>
            <span className="font-mono text-xs text-slate-500 tabular-nums">{images.length} {images.length === 1 ? 'photo' : 'photos'}</span>
          </div>

          <div className="mt-8">
            <p className="flex flex-wrap items-center gap-2.5 text-xs font-semibold text-blue-700">
              <span>{postCategory(item)}</span>
              {year && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                    {year}
                  </span>
                </>
              )}
              {item.location && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-slate-500 font-normal">
                    <MapPin className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
                    {item.location}
                  </span>
                </>
              )}
            </p>
            <h1 className="font-display text-[clamp(2rem,3.8vw,3rem)] font-bold tracking-[-0.03em] leading-[1.1] text-slate-950 mt-3">{item.title}</h1>
          </div>

          {cover && <Photo image={cover} alt={cover.alt_text || item.title} priority sizes="(min-width: 1024px) 960px, 100vw" className="mt-7 rounded-lg aspect-[16/9] border border-slate-200" />}

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 min-w-0">
              {(item.excerpt || item.content) && (
                <>
                  <h2 className="font-display text-xl font-bold text-slate-950">About this moment</h2>
                  {item.content ? <div className="rich-text mt-3" dangerouslySetInnerHTML={{ __html: item.content }} /> : <p className="mt-3 text-base leading-[1.8] text-slate-700">{item.excerpt}</p>}
                </>
              )}
              {rest.length > 0 && (
                <div className={item.excerpt || item.content ? 'mt-8' : ''}>
                  <h2 className="font-display text-xl font-bold text-slate-950 mb-4">All photos</h2>
                  <Gallery images={images} alt={item.title} cols="grid-cols-2 sm:grid-cols-3" />
                </div>
              )}
              {programs.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-3">
                  {programs.map((p) => (
                    <Link key={p.key} href={p.href} className={buttonClass('primary', 'sm')}>
                      <span>View {p.label}</span>
                      <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <aside className="lg:col-span-4 rounded-lg bg-white border border-slate-200 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-blue-700">Details</p>
              <dl className="mt-3 divide-y divide-slate-200/80 text-xs">
                {year && (
                  <div className="py-2.5">
                    <dt className="text-slate-500">Year</dt>
                    <dd className="font-mono font-semibold text-slate-950 mt-0.5 tabular-nums">{year}</dd>
                  </div>
                )}
                {item.location && (
                  <div className="py-2.5">
                    <dt className="text-slate-500">Location</dt>
                    <dd className="font-medium text-slate-950 mt-0.5">{item.location}</dd>
                  </div>
                )}
                <div className="py-2.5">
                  <dt className="text-slate-500">Photos</dt>
                  <dd className="font-mono font-semibold text-blue-700 mt-0.5 tabular-nums">{images.length}</dd>
                </div>
              </dl>
            </aside>
          </div>
        </Container>
      </section>

      {more.length > 0 && (
        <section className="bg-white border-b border-slate-200">
          <Container className="py-14 sm:py-16">
            <div className="flex items-center justify-between gap-4 pb-6">
              <h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-slate-950">More moments</h2>
              <TextLink href="/moments">All moments →</TextLink>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {more.map((m) => (
                <MomentCard key={m.id} item={m} />
              ))}
            </div>
          </Container>
        </section>
      )}
    </>
  );
}
