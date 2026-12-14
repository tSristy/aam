'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, HeartPulse, Leaf, Sprout, Trophy, Users } from 'lucide-react';
import { buttonClass, cx } from '../ui';

const ICONS = { healthcare: HeartPulse, education: BookOpen, environment: Leaf, 'women-children': Users, livelihoods: Sprout, 'sports-culture': Trophy };

/** "Core Initiatives": pick an area on the left, details on the right. */
export default function InitiativeSwitcher({ items }) {
  const [activeId, setActiveId] = useState(items[0]?.id);
  const active = items.find((i) => i.id === activeId) || items[0];
  if (!active) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 border-t border-white/15" role="tablist" aria-label="Core initiatives">
        {items.map((item, idx) => {
          const Icon = ICONS[item.id] || HeartPulse;
          const selected = item.id === active.id;
          return (
            <button
              key={item.id}
              id={`initiative-tab-${item.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls="initiative-panel"
              onClick={() => setActiveId(item.id)}
              className={cx('text-left py-6 px-5 border-b border-white/15 transition-colors flex items-start gap-4', selected ? 'bg-white/[0.08]' : 'hover:bg-white/[0.04]')}
            >
              <span className={cx('w-10 h-10 rounded-md flex items-center justify-center shrink-0 transition-colors', selected ? 'bg-blue-400 text-navy-950' : 'bg-white/10 text-blue-300')}>
                <Icon className="w-5 h-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block font-mono text-[11px] text-blue-300/80 tabular-nums">0{idx + 1}</span>
                <span className="block font-display text-lg font-bold tracking-[-0.015em] text-white mt-0.5">{item.title}</span>
                <span className="block mt-1 text-xs sm:text-sm text-blue-100/75 leading-relaxed">{item.summary}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div
        id="initiative-panel"
        role="tabpanel"
        aria-labelledby={`initiative-tab-${active.id}`}
        key={active.id}
        className="lg:col-span-5 rounded-lg bg-white text-slate-950 p-6 sm:p-8 flex flex-col justify-between gap-6 border border-slate-200 motion-safe:animate-[fadeUp_.2s_ease-out]"
      >
        <div>
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <span className="text-xs font-semibold tracking-[0.08em] uppercase text-blue-700">Initiative focus</span>
            {active.metric && <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums text-right">{active.metric}</span>}
          </div>
          <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-slate-950 mt-5">{active.title}</h3>
          <p className="mt-2 text-sm font-semibold text-blue-700">{active.summary}</p>
          {active.note && <p className="mt-4 text-sm sm:text-[15px] text-slate-600 leading-[1.75]">{active.note}</p>}
        </div>
        <div className="pt-5 border-t border-slate-200">
          <Link href={active.href} className={buttonClass('primary', 'sm')}>
            <span>{active.cta}</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
