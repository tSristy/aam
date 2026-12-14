'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { TEAM_GROUP_ORDER, initials, teamGroup } from '@/lib/site-data';
import { cx } from '../ui';

/** Year tabs showing one milestone at a time (About → Milestones). */
export function MilestoneSwitcher({ milestones }) {
  const [activeId, setActiveId] = useState(milestones[0]?.id);
  const active = milestones.find((m) => m.id === activeId) || milestones[0];
  if (!active) return null;

  return (
    <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
      <div className="flex overflow-x-auto border-b border-slate-200 bg-slate-50" role="tablist" aria-label="Milestone years">
        {milestones.map((m) => {
          const selected = m.id === active.id;
          return (
            <button
              key={m.id}
              id={`milestone-${m.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls="milestone-panel"
              onClick={() => setActiveId(m.id)}
              className={cx(
                'relative flex-1 min-w-[5.5rem] py-4 px-3 sm:px-5 text-left transition-colors border-r last:border-r-0 border-slate-200',
                selected ? 'bg-white text-slate-950' : 'text-slate-500 hover:bg-white/80 hover:text-slate-950'
              )}
            >
              <span className="block font-mono text-sm sm:text-lg font-bold tabular-nums">{m.year}</span>
              {m.numbers && <span className="hidden md:block text-xs text-slate-500 truncate mt-0.5">{m.numbers}</span>}
              {selected && <span className="absolute bottom-0 inset-x-0 h-0.5 bg-blue-700" aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      <div id="milestone-panel" role="tabpanel" aria-labelledby={`milestone-${active.id}`} className="p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7">
          <p className="flex flex-wrap items-center gap-2 text-xs font-semibold text-blue-700">
            {active.location && (
              <>
                <span>{active.location}</span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span className="font-mono tabular-nums">{active.year}</span>
          </p>
          <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-slate-950 mt-2 leading-snug">{active.title}</h3>
          {active.description && <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl whitespace-pre-line">{active.description}</p>}
        </div>
        {active.numbers && (
          <div className="lg:col-span-5 bg-slate-50 rounded-md border border-slate-200 p-6">
            <span className="text-xs font-semibold uppercase tracking-[0.06em] text-slate-500">In numbers</span>
            <span className="block font-display text-2xl sm:text-3xl font-bold text-blue-700 mt-2 tabular-nums">{active.numbers}</span>
            <Link href="/our-work#timeline" className="block text-xs font-semibold text-slate-600 hover:text-blue-700 mt-3 pt-3 border-t border-slate-200">
              See every year on Our Work →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

function PersonCard({ person, group }) {
  const photo = person.images?.[0];
  return (
    <article className="bg-slate-50 border border-slate-200 rounded-lg p-6 flex flex-col justify-between hover:border-blue-400 transition-colors">
      <div>
        <div className="flex items-start gap-3.5">
          {photo ? (
            <img src={photo.thumb_url || photo.url} alt="" loading="lazy" className="w-12 h-12 rounded-md object-cover border border-slate-200 shrink-0" />
          ) : (
            <span className="w-10 h-10 rounded-md bg-white border border-slate-200 text-blue-700 font-display text-xs font-bold flex items-center justify-center shrink-0" aria-hidden="true">
              {initials(person.name)}
            </span>
          )}
          <div className="min-w-0">
            <h3 className="font-display text-base sm:text-lg font-bold tracking-[-0.015em] text-slate-950 leading-snug">{person.name}</h3>
            {person.role && <p className="text-xs font-semibold text-blue-700 mt-0.5">{person.role}</p>}
          </div>
        </div>
        {person.bio && <p className="mt-4 text-sm leading-relaxed text-slate-600">{person.bio}</p>}
      </div>
      <p className="mt-5 pt-3.5 border-t border-slate-200 text-[11px] font-mono text-slate-400">{group}</p>
    </article>
  );
}

/** Searchable, filterable team directory (About → Our team). */
export function TeamDirectory({ people }) {
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');

  const withGroups = useMemo(() => people.map((p) => ({ ...p, group: teamGroup(p) })), [people]);
  const groups = TEAM_GROUP_ORDER.filter((g) => withGroups.some((p) => p.group === g));
  const filtered = withGroups.filter((p) => {
    if (filter !== 'All' && p.group !== filter) return false;
    const q = query.trim().toLowerCase();
    return !q || `${p.name} ${p.role || ''} ${p.bio || ''}`.toLowerCase().includes(q);
  });
  const tabs = [{ value: 'All', label: 'All members', count: withGroups.length }, ...groups.map((g) => ({ value: g, label: g, count: withGroups.filter((p) => p.group === g).length }))];

  return (
    <>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 border border-slate-200 rounded-lg w-fit max-w-full overflow-x-auto" role="group" aria-label="Filter by committee role">
          {tabs.map((t) => {
            const selected = filter === t.value;
            return (
              <button
                key={t.value}
                type="button"
                aria-pressed={selected}
                onClick={() => setFilter(t.value)}
                className={cx(
                  'px-3.5 py-2 rounded-md text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 border',
                  selected ? 'bg-white text-slate-950 border-slate-200/80 font-semibold' : 'text-slate-600 hover:text-slate-950 border-transparent font-medium'
                )}
              >
                <span>{t.label}</span>
                <span className={cx('font-mono text-xs tabular-nums', selected ? 'text-blue-700 font-semibold' : 'text-slate-400')}>{t.count}</span>
              </button>
            );
          })}
        </div>
        <div className="relative w-full md:w-72 shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or role…"
            aria-label="Search the team"
            className="w-full pl-9 pr-4 py-2.5 rounded-md border border-slate-300 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700 focus:bg-white"
          />
        </div>
      </div>

      <p className="sr-only" aria-live="polite">{filtered.length} people shown.</p>

      {filtered.length === 0 ? (
        <div className="mt-8 border border-slate-200 rounded-lg bg-slate-50 p-10 text-center">
          <p className="font-display text-xl font-semibold text-slate-950">No one matches that search.</p>
          <button type="button" onClick={() => { setFilter('All'); setQuery(''); }} className="mt-4 px-4 py-2 rounded-md bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium">
            Show everyone
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((p) => (
            <PersonCard key={p.id} person={p} group={p.group} />
          ))}
        </div>
      )}
    </>
  );
}
