import { Container, EmptyState, ErrorNote, Pagination, SegmentLinks, buttonClass } from '../ui';
import { ArticleCard, FeaturedArticle, MomentCard, TopNewsRow } from './Cards';
import { PROGRAM_LABELS } from '@/lib/site-data';
import Link from 'next/link';

function topicLinks(basePath, topic, counts) {
  return [
    { label: 'All', href: basePath, active: !topic, count: counts?.all },
    ...Object.entries(PROGRAM_LABELS).map(([key, label]) => ({ label, href: `${basePath}?topic=${key}`, active: topic === key })),
  ];
}

function Hero({ eyebrow, title, lead, aside, children }) {
  return (
    <section className="bg-slate-50 border-b border-slate-200">
      <Container className="pt-10 pb-10 sm:pt-14 sm:pb-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-xs sm:text-[13px] font-semibold uppercase tracking-[0.06em] text-blue-700">{eyebrow}</p>
            <h1 className="font-display text-[clamp(2.2rem,4vw,3.5rem)] font-bold tracking-[-0.035em] leading-[1.06] text-slate-950 mt-2">{title}</h1>
            {lead && <p className="text-base text-slate-600 leading-relaxed max-w-2xl mt-3">{lead}</p>}
          </div>
          {aside}
        </div>
        {children}
      </Container>
    </section>
  );
}

const NEWS_TABS = (active) => [
  { label: 'News & Articles', href: '/news-articles', active: active === 'news' },
  { label: 'Top News', href: '/top-news', active: active === 'top' },
];

export function NewsListPage({ items = [], meta, topic, error }) {
  const showLead = meta?.page === 1 && items.length > 0;
  const [lead, ...rest] = showLead ? items : [null, ...items];
  return (
    <>
      <Hero
        eyebrow="Updates from the foundation · Mymensingh"
        title="News & Articles"
        lead="Reports, programme news and notices from Amzad Ali Memorial Foundation."
        aside={<SegmentLinks label="News sections" items={NEWS_TABS('news')} />}
      >
        <SegmentLinks label="Filter by programme" items={topicLinks('/news-articles', topic)} className="mt-8" />
      </Hero>
      <section className="bg-white border-b border-slate-200">
        <Container className="py-14 sm:py-16">
          <ErrorNote>{error}</ErrorNote>
          {!error && items.length === 0 && (
            <EmptyState
              title={topic ? `No ${PROGRAM_LABELS[topic] || ''} articles yet.` : 'No articles yet.'}
              text="New articles appear here as soon as they are published."
              action={topic && <Link href="/news-articles" className={buttonClass('primary', 'sm')}>Show all articles</Link>}
            />
          )}
          {lead && <FeaturedArticle item={lead} label={lead.is_top_news ? 'Top News' : 'Latest'} />}
          {rest.length > 0 && (
            <div className={`${lead ? 'mt-8' : ''} grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6`}>
              {rest.map((item) => (
                <ArticleCard key={item.id} item={item} />
              ))}
            </div>
          )}
          <Pagination meta={meta} basePath="/news-articles" params={topic ? { topic } : {}} />
        </Container>
      </section>
    </>
  );
}

export function TopNewsListPage({ items = [], meta, error }) {
  const offset = ((meta?.page || 1) - 1) * (meta?.limit || 12);
  return (
    <>
      <Hero
        eyebrow="Featured highlights"
        title="Top News"
        lead="The most important announcements and stories from our healthcare camps, eye operations and relief work."
        aside={<SegmentLinks label="News sections" items={NEWS_TABS('top')} />}
      />
      <section className="bg-white border-b border-slate-200">
        <Container className="py-14 sm:py-16 space-y-6">
          <ErrorNote>{error}</ErrorNote>
          {!error && items.length === 0 && <EmptyState title="No top news yet." text="Stories marked as Top News in the admin panel appear here." />}
          {items.map((item, i) => (
            <TopNewsRow key={item.id} item={item} index={offset + i} />
          ))}
          <Pagination meta={meta} basePath="/top-news" />
        </Container>
      </section>
    </>
  );
}

export function MomentsListPage({ items = [], meta, topic, error }) {
  return (
    <>
      <Hero
        eyebrow="Photo stories from the field · Northern Mymensingh"
        title="Moments"
        lead="Photos from our health camps, eye operations, relief distributions and community events."
        aside={meta?.total ? <span className="font-mono text-xs text-slate-500 tabular-nums">{meta.total} moments</span> : null}
      >
        <SegmentLinks label="Filter by programme" items={topicLinks('/moments', topic)} className="mt-8" />
      </Hero>
      <section className="bg-white border-b border-slate-200">
        <Container className="py-14 sm:py-16">
          <ErrorNote>{error}</ErrorNote>
          {!error && items.length === 0 && (
            <EmptyState
              title={topic ? `No ${PROGRAM_LABELS[topic] || ''} moments yet.` : 'No moments yet.'}
              text="New photo stories appear here as soon as they are published."
              action={topic && <Link href="/moments" className={buttonClass('primary', 'sm')}>Show all moments</Link>}
            />
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => (
              <MomentCard key={item.id} item={item} />
            ))}
          </div>
          <Pagination meta={meta} basePath="/moments" params={topic ? { topic } : {}} />
        </Container>
      </section>
    </>
  );
}
