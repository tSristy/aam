import Link from 'next/link';
import { MapPin } from 'lucide-react';
import { Photo, buttonClass } from '../ui';
import { momentHref, newsHref, postCategory, postDate, postProgramKey, postYear, programTone } from '@/lib/site-data';

/** Programme (in its colour) and date of a post. */
export function PostMeta({ item, className = '' }) {
  const tone = programTone(postProgramKey(item));
  return (
    <p className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-sm ${className}`}>
      <span className={`inline-flex items-center gap-1.5 font-semibold ${tone.text}`}>
        <span className={`w-2 h-2 rounded-full ${tone.bg}`} aria-hidden="true" />
        {postCategory(item)}
      </span>
      <time className="text-slate-500 tabular-nums" dateTime={item.published_at || item.created_at}>
        {postDate(item)}
      </time>
    </p>
  );
}

/** Grid item for a news article: photo, then the words; no box around it. */
export function ArticleCard({ item }) {
  return (
    <article className="group relative flex flex-col">
      <Photo image={item.images?.[0]} alt="" sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" className="aspect-[3/2] rounded-lg" />
      <PostMeta item={item} className="mt-4" />
      <h3 className="font-display text-xl font-bold tracking-[-0.01em] text-slate-950 mt-1.5 leading-snug group-hover:text-blue-700 transition-colors">
        <Link href={newsHref(item)} className="after:absolute after:inset-0">
          {item.title}
        </Link>
      </h3>
      {item.excerpt && <p className="mt-2 text-base text-slate-600 leading-relaxed line-clamp-3">{item.excerpt}</p>}
    </article>
  );
}

/** Wide card for the first article on a list page. */
export function FeaturedArticle({ item, label }) {
  return (
    <article className="relative bg-slate-50 rounded-lg border border-slate-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
      <Photo image={item.images?.[0]} alt="" priority className="lg:col-span-6 min-h-[260px] border-b lg:border-b-0 lg:border-r border-slate-200" />
      <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
        <div>
          {label && <p className="text-[11px] font-semibold text-slate-500 mb-2">{label}</p>}
          <PostMeta item={item} />
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-slate-950 mt-3 leading-snug">{item.title}</h2>
          {item.excerpt && <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">{item.excerpt}</p>}
        </div>
        <div className="pt-4 border-t border-slate-200 flex justify-end">
          <Link href={newsHref(item)} className={buttonClass('dark', 'sm')}>
            <span>Read article</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

/** Row on the Top News page. */
export function TopNewsRow({ item, index }) {
  return (
    <article className="bg-slate-50 rounded-lg border border-slate-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
      <Photo image={item.images?.[0]} alt="" priority={index === 0} sizes="(min-width: 1024px) 40vw, 100vw" className="lg:col-span-5 min-h-[220px] border-b lg:border-b-0 lg:border-r border-slate-200" />
      <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-5">
        <div>
          <PostMeta item={item} />
          <h2 className="font-display text-2xl sm:text-[1.7rem] font-bold tracking-[-0.025em] text-slate-950 mt-2.5 leading-snug">{item.title}</h2>
          {item.excerpt && <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">{item.excerpt}</p>}
        </div>
        <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
          {item.location ? (
            <span className="text-xs text-slate-500 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-blue-700 shrink-0" aria-hidden="true" />
              {item.location}
            </span>
          ) : (
            <span />
          )}
          <Link href={newsHref(item)} className={buttonClass('dark', 'xs', 'sm:text-sm')}>
            <span>Read full story</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

/** Grid item for a moment (photo story). */
export function MomentCard({ item }) {
  const count = item.images?.length || 0;
  const tone = programTone(postProgramKey(item));
  const year = postYear(item);
  return (
    <Link href={momentHref(item)} className="group flex flex-col">
      <Photo image={item.images?.[0]} alt="" sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" className="aspect-[4/3] rounded-lg">
        {count > 1 && <span className="absolute bottom-3 right-3 px-2 py-1 rounded bg-slate-950/70 text-white text-xs tabular-nums">{count} photos</span>}
      </Photo>
      <span className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <span className={`inline-flex items-center gap-1.5 font-semibold ${tone.text}`}>
          <span className={`w-2 h-2 rounded-full ${tone.bg}`} aria-hidden="true" />
          {postCategory(item)}
        </span>
        <span className="text-slate-500">{[item.location, year].filter(Boolean).join(', ')}</span>
      </span>
      <span className="block font-display text-xl font-bold tracking-[-0.01em] text-slate-950 mt-1.5 group-hover:text-blue-700 transition-colors leading-snug">{item.title}</span>
      {item.excerpt && <span className="block mt-2 text-base text-slate-600 leading-relaxed line-clamp-2">{item.excerpt}</span>}
    </Link>
  );
}
