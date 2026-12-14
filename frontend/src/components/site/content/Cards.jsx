import Link from 'next/link';
import { ArrowRight, Bookmark, MapPin } from 'lucide-react';
import { Photo, buttonClass } from '../ui';
import { momentHref, newsHref, postCategory, postDate, postYear } from '@/lib/site-data';

function Meta({ item, className = '' }) {
  return (
    <p className={`flex flex-wrap items-center gap-2 text-xs font-semibold text-blue-700 ${className}`}>
      <span>{postCategory(item)}</span>
      <span aria-hidden="true">·</span>
      <time className="font-mono tabular-nums font-medium" dateTime={item.published_at || item.created_at}>
        {postDate(item)}
      </time>
    </p>
  );
}

/** Grid card for a news article. */
export function ArticleCard({ item }) {
  return (
    <article className="group relative bg-slate-50 rounded-lg border border-slate-200 overflow-hidden flex flex-col justify-between hover:border-blue-400 transition-colors">
      <div>
        <Photo image={item.images?.[0]} alt="" sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" className="aspect-[16/9] border-b border-slate-200" />
        <div className="p-6">
          <Meta item={item} />
          <h3 className="font-display text-lg sm:text-xl font-bold tracking-[-0.02em] text-slate-950 mt-2 leading-snug group-hover:text-blue-700 transition-colors">
            <Link href={newsHref(item)} className="after:absolute after:inset-0">
              {item.title}
            </Link>
          </h3>
          {item.excerpt && <p className="mt-2.5 text-sm text-slate-600 leading-relaxed line-clamp-3">{item.excerpt}</p>}
        </div>
      </div>
      <div className="px-6 pb-5 pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
        {item.is_top_news ? <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">Top News</span> : <span />}
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
          Read article <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </span>
      </div>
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
          {label && <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500 mb-2">{label}</p>}
          <Meta item={item} />
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-slate-950 mt-3 leading-snug">{item.title}</h2>
          {item.excerpt && <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">{item.excerpt}</p>}
        </div>
        <div className="pt-4 border-t border-slate-200 flex justify-end">
          <Link href={newsHref(item)} className={buttonClass('dark', 'sm')}>
            <span>Read article</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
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
          <div className="flex items-center justify-between gap-4">
            <p className="flex flex-wrap items-center gap-2 text-xs font-semibold text-blue-700">
              <span className="font-mono tabular-nums">{String(index + 1).padStart(2, '0')}</span>
              <span aria-hidden="true">·</span>
              <span>{postCategory(item)}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums font-medium">{postDate(item)}</span>
            </p>
            <Bookmark className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
          </div>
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
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

/** Grid card for a moment (photo story). */
export function MomentCard({ item }) {
  const count = item.images?.length || 0;
  return (
    <Link href={momentHref(item)} className="group bg-slate-50 rounded-lg border border-slate-200 hover:border-blue-400 overflow-hidden flex flex-col justify-between transition-colors">
      <span className="block">
        <Photo image={item.images?.[0]} alt="" sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" className="aspect-[16/10] border-b border-slate-200">
          {count > 1 && <span className="absolute top-3 right-3 px-2 py-1 rounded bg-slate-950/70 text-white text-[11px] font-mono tabular-nums">{count} photos</span>}
        </Photo>
        <span className="block p-6">
          <span className="flex flex-wrap items-center gap-2 text-xs font-semibold text-blue-700">
            {postYear(item) && <span className="font-mono tabular-nums">{postYear(item)}</span>}
            {postYear(item) && <span aria-hidden="true">·</span>}
            <span>{postCategory(item)}</span>
          </span>
          <span className="block font-display text-lg sm:text-xl font-bold tracking-[-0.02em] text-slate-950 mt-2 group-hover:text-blue-700 transition-colors leading-snug">{item.title}</span>
          {item.excerpt && <span className="block mt-2 text-sm text-slate-600 leading-relaxed line-clamp-3">{item.excerpt}</span>}
        </span>
      </span>
      <span className="px-6 pb-5 pt-3 border-t border-slate-200 flex items-center justify-between gap-3 w-full">
        <span className="text-xs text-slate-500 flex items-center gap-1.5 truncate min-w-0">
          {item.location && (
            <>
              <MapPin className="w-3.5 h-3.5 shrink-0 text-blue-700" aria-hidden="true" />
              <span className="truncate">{item.location}</span>
            </>
          )}
        </span>
        <span className="text-xs font-semibold text-blue-700 shrink-0">Open →</span>
      </span>
    </Link>
  );
}
