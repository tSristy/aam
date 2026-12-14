'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, CheckCircle2, MapPin, Users } from 'lucide-react';
import { PROGRAM_LABELS } from '@/lib/site-data';
import { Photo, buttonClass, cx } from '../ui';

/**
 * Programme cards; choosing one shows its details below.
 * `programs` items: { id, program_key, name, href, since, tagline, description,
 * frequency, image, stat: { value, label }, facts: string[] }
 */
export function ProgrammeExplorer({ programs }) {
  const [activeId, setActiveId] = useState(programs[0]?.id);
  const active = programs.find((p) => p.id === activeId) || programs[0];
  if (!active) return null;
  const medical = active.program_key !== 'relief_welfare';

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5" role="tablist" aria-label="Programmes">
        {programs.map((p, idx) => {
          const selected = p.id === active.id;
          return (
            <button
              key={p.id}
              id={`programme-tab-${p.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls="programme-panel"
              onClick={() => setActiveId(p.id)}
              className={cx(
                'text-left rounded-lg border p-6 flex flex-col justify-between transition-colors',
                selected ? 'bg-slate-50 border-blue-700' : 'bg-white border-slate-200 hover:border-blue-400 hover:bg-slate-50/70'
              )}
            >
              <span>
                <span className="flex items-center justify-between gap-3 font-mono text-xs tabular-nums">
                  <span className={selected ? 'text-blue-700 font-semibold' : 'text-slate-500'}>
                    0{idx + 1}
                    {p.since ? ` · Since ${p.since}` : ''}
                  </span>
                  <ArrowUpRight className={cx('w-4 h-4 shrink-0', selected ? 'text-blue-700' : 'text-slate-400')} aria-hidden="true" />
                </span>
                <span className="block font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-slate-950 mt-3">{p.name}</span>
                {p.tagline && <span className="block mt-2.5 text-sm text-slate-600 leading-relaxed">{p.tagline}</span>}
              </span>
              {p.stat && (
                <span className="mt-6 pt-4 border-t border-slate-200 flex items-baseline justify-between gap-3">
                  <span className="font-display text-2xl font-bold text-blue-700 tabular-nums">{p.stat.value}</span>
                  <span className="text-xs text-slate-500 text-right">{p.stat.label}</span>
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div
        id="programme-panel"
        role="tabpanel"
        aria-labelledby={`programme-tab-${active.id}`}
        key={active.id}
        className="mt-6 bg-slate-50 rounded-lg border border-slate-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch motion-safe:animate-[fadeUp_.22s_ease-out]"
      >
        <Photo image={active.image} alt={active.name} sizes="(min-width: 1024px) 40vw, 100vw" className="lg:col-span-5 min-h-[260px] lg:min-h-[380px] border-b lg:border-b-0 lg:border-r border-slate-200">
          <div className="absolute inset-x-0 bottom-0 px-5 py-4 border-t border-slate-200 bg-white/95">
            {active.since && <p className="font-mono text-xs text-blue-700 font-semibold tabular-nums">Since {active.since}</p>}
            {active.frequency && <p className="font-display text-base font-bold text-slate-950 mt-0.5">{active.frequency}</p>}
          </div>
        </Photo>

        <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
          <div>
            <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-slate-950">{active.name}</h3>
            {active.description && <p className="mt-3 text-sm sm:text-[15px] leading-[1.75] text-slate-600 max-w-2xl whitespace-pre-line">{active.description}</p>}
            {active.facts.length > 0 && (
              <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-5 border-t border-slate-200">
                {active.facts.map((fact) => (
                  <li key={fact} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-snug">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-blue-700 mt-0.5" aria-hidden="true" />
                    <span>{fact}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center gap-2.5">
            <Link href={active.href} className={buttonClass('dark', 'sm')}>
              <span>Open programme page</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Link>
            {medical && (
              <Link href="/appointment" className={buttonClass('primary', 'sm')}>
                Book appointment
              </Link>
            )}
            <Link href="/volunteer" className={buttonClass('outline', 'sm')}>
              <Users className="w-4 h-4 shrink-0 text-blue-700" aria-hidden="true" />
              <span>Volunteer</span>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

/** Year-by-year record with programme filters. */
export function TimelineFilter({ entries }) {
  const [filter, setFilter] = useState('all');
  const keys = Object.keys(PROGRAM_LABELS).filter((k) => entries.some((e) => e.program_key === k));
  const tabs = [
    { value: 'all', label: 'All years', count: entries.length },
    ...keys.map((k) => ({ value: k, label: PROGRAM_LABELS[k], count: entries.filter((e) => e.program_key === k).length })),
    { value: 'milestones', label: 'Milestones', count: entries.filter((e) => e.is_milestone).length },
  ];
  const shown = useMemo(
    () => entries.filter((e) => filter === 'all' || (filter === 'milestones' ? e.is_milestone : e.program_key === filter)),
    [entries, filter]
  );

  return (
    <>
      <div className="flex items-center gap-1 p-1 bg-slate-200/75 border border-slate-200 rounded-lg w-fit max-w-full overflow-x-auto mb-8" role="group" aria-label="Filter the timeline">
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

      <ol className="border-y border-slate-200 divide-y divide-slate-200">
        {shown.map((e) => (
          <li key={e.id} className="py-5 sm:py-6 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-start md:items-center hover:bg-white transition-colors px-3 -mx-3">
            <div className="md:col-span-2 flex md:flex-col items-baseline md:items-start gap-3 md:gap-0.5">
              <span className="font-mono text-2xl sm:text-[1.75rem] font-bold text-slate-950 tabular-nums">{e.year}</span>
              {e.is_milestone && <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-blue-700">Milestone</span>}
            </div>
            <div className="md:col-span-7">
              <h3 className="font-display text-lg sm:text-xl font-bold tracking-[-0.02em] text-slate-950 leading-snug">{e.title}</h3>
              {(e.location || e.program_key) && (
                <p className="mt-1.5 text-xs sm:text-sm text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1">
                  {e.location && <span>{e.location}</span>}
                  {e.location && e.program_key && <span aria-hidden="true">·</span>}
                  {e.program_key && <span className="font-medium text-slate-700">{PROGRAM_LABELS[e.program_key]}</span>}
                </p>
              )}
              {e.description && <p className="mt-2 text-sm text-slate-600 leading-relaxed whitespace-pre-line">{e.description}</p>}
            </div>
            <div className="md:col-span-3 md:text-right">
              {e.numbers && <span className="font-mono text-xs sm:text-sm font-semibold text-blue-700 tabular-nums">{e.numbers}</span>}
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

// Rough relative positions for the schematic map (not to scale).
const MAP_POSITIONS = {
  mymensingh: { x: 168, y: 156 },
  sherpur: { x: 92, y: 92 },
  netrokona: { x: 266, y: 120 },
  kishoreganj: { x: 270, y: 228 },
};

function slug(name) {
  return String(name).toLowerCase().replace(/\s+district$/, '').trim();
}

/** Districts and areas served, with a schematic map. */
export function DistrictExplorer({ areas }) {
  const districts = areas.map((d, i) => {
    const key = slug(d.district);
    const fallbackAngle = (i / Math.max(areas.length, 1)) * Math.PI * 2;
    return {
      ...d,
      key: `${key}-${i}`,
      hub: (d.places || []).some((p) => /phulpur|imadpur/i.test(p)),
      pos: MAP_POSITIONS[key] || { x: 180 + Math.cos(fallbackAngle) * 100, y: 140 + Math.sin(fallbackAngle) * 90 },
    };
  });
  const hub = districts.find((d) => d.hub) || districts[0];
  const [activeKey, setActiveKey] = useState(hub?.key);
  const active = districts.find((d) => d.key === activeKey) || hub;
  if (!active) return null;
  const areaWord = (n) => `${n} ${n === 1 ? 'area' : 'areas'}`;
  const totalPlaces = districts.reduce((n, d) => n + (d.places?.length || 0), 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-5 bg-navy-950 text-white rounded-lg p-6 sm:p-7 flex flex-col justify-between border border-slate-900">
        <div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs font-semibold tracking-[0.08em] uppercase text-blue-300">Where we work</span>
            <span className="font-mono text-xs text-blue-200/75 tabular-nums">
              {districts.length} districts · {totalPlaces} areas
            </span>
          </div>
          <div className="mt-5 rounded-md bg-white/[0.04] border border-white/10 p-4">
            <svg viewBox="0 0 360 280" className="w-full h-auto" role="img" aria-label={`Schematic map of the districts we serve: ${districts.map((d) => d.district).join(', ')}`}>
              <defs>
                <pattern id="aamfGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                  <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="360" height="280" rx="8" fill="url(#aamfGrid)" />
              {districts
                .filter((d) => d.key !== hub.key)
                .map((d) => (
                  <line key={d.key} x1={hub.pos.x} y1={hub.pos.y} x2={d.pos.x} y2={d.pos.y} stroke={active.key === d.key ? '#60a5fa' : 'rgba(148,163,184,0.35)'} strokeWidth={active.key === d.key ? 2 : 1.5} strokeDasharray="4 4" />
                ))}
              {districts.map((d) => {
                const on = d.key === active.key;
                const isHub = d.key === hub.key;
                return (
                  <g key={d.key} onClick={() => setActiveKey(d.key)} className="cursor-pointer">
                    {on && <circle cx={d.pos.x} cy={d.pos.y} r={isHub ? 24 : 20} fill="rgba(96,165,250,0.18)" />}
                    <circle cx={d.pos.x} cy={d.pos.y} r={isHub ? 10 : 8} fill={on ? '#3b82f6' : '#132B4D'} stroke={on ? '#eff6ff' : '#60a5fa'} strokeWidth="2" />
                    <text x={d.pos.x} y={d.pos.y + 24} textAnchor="middle" fill="#fff" fontSize="11" fontWeight="600" style={{ fontFamily: 'var(--font-display)' }}>
                      {d.district}
                    </text>
                    <text x={d.pos.x} y={d.pos.y + 37} textAnchor="middle" fill="rgba(147,197,253,0.8)" fontSize="9" style={{ fontFamily: 'var(--font-mono)' }}>
                      {areaWord(d.places?.length || 0)}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
        <div className="mt-6 pt-5 border-t border-white/10" aria-live="polite">
          <p className="flex items-center gap-2 text-xs text-blue-300 font-semibold">
            <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{active.key === hub.key ? 'Founding centre' : 'Service district'}</span>
          </p>
          <h3 className="font-display text-xl font-bold text-white mt-1">{active.district} district</h3>
          {active.places?.length > 0 && <p className="mt-2 text-sm text-blue-50/85 leading-relaxed">Covers {active.places.join(', ')}.</p>}
        </div>
      </div>

      <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {districts.map((d) => {
          const on = d.key === active.key;
          return (
            <button
              key={d.key}
              type="button"
              aria-pressed={on}
              onClick={() => setActiveKey(d.key)}
              className={cx('text-left rounded-lg border p-6 flex flex-col justify-between transition-colors', on ? 'bg-slate-50 border-blue-700' : 'bg-slate-50/60 border-slate-200 hover:border-blue-400 hover:bg-slate-50')}
            >
              <span className="w-full">
                <span className="flex items-baseline justify-between gap-2 pb-3 border-b border-slate-200">
                  <span className="font-display text-lg sm:text-xl font-bold tracking-[-0.02em] text-slate-950">{d.district}</span>
                  <span className="font-mono text-xs text-blue-700 font-semibold tabular-nums shrink-0">{areaWord(d.places?.length || 0)}</span>
                </span>
                <span className="mt-3 block divide-y divide-slate-200/70">
                  {(d.places || []).map((p) => (
                    <span key={p} className="block py-2 text-sm text-slate-700 font-medium">
                      {p}
                    </span>
                  ))}
                </span>
              </span>
              <span className="mt-4 pt-3 border-t border-slate-200 text-xs text-slate-500">{d.key === hub.key ? 'Founding centre' : 'Service district'}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
