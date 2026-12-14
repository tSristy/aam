'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { DonateButton } from './Donate';
import { LogoMark, cx } from './ui';

const PRIMARY = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Our Work', href: '/our-work' },
  { label: 'Moments', href: '/moments' },
  { label: 'News & Articles', href: '/news-articles', match: ['/news-articles', '/top-news'] },
  { label: 'Contact', href: '/contact' },
];

function isActive(pathname, item) {
  const prefixes = item.match || [item.href];
  return prefixes.some((p) => (p === '/' ? pathname === '/' : pathname === p || pathname.startsWith(`${p}/`)));
}

export default function SiteHeader({ programs = [] }) {
  const pathname = usePathname() || '/';
  const [open, setOpen] = useState(false);

  const mobileLinks = [
    ...PRIMARY.slice(0, 3),
    ...programs.map((p) => ({ label: p.name, href: `/our-work/${encodeURIComponent(p.slug)}`, sub: true })),
    ...PRIMARY.slice(3, 5),
    { label: 'Top News', href: '/top-news' },
    { label: 'Appointment', href: '/appointment' },
    { label: 'Volunteer', href: '/volunteer' },
    PRIMARY[5],
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:px-3 focus:py-2 focus:rounded-md focus:bg-white focus:text-slate-950 focus:shadow">
        Skip to content
      </a>
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        <Link href="/" className="flex items-center gap-2.5 sm:gap-3 min-w-0 shrink rounded-md">
          <LogoMark className="w-8 h-8 sm:w-9 sm:h-9" />
          <span className="font-display text-sm sm:text-base lg:text-[17px] font-bold tracking-[-0.02em] text-slate-950 truncate">
            Amzad Ali Memorial Foundation
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-6 xl:gap-7 h-full" aria-label="Main">
          {PRIMARY.map((item) => {
            const active = isActive(pathname, item);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cx(
                  'h-full inline-flex items-center text-[13.5px] transition-colors whitespace-nowrap border-b-2',
                  active ? 'text-slate-950 font-semibold border-blue-700' : 'text-slate-600 hover:text-slate-950 border-transparent font-medium'
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <DonateButton size="xs" className="sm:px-4 sm:text-[13px]" />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="lg:hidden p-2 rounded-md border border-slate-200 bg-white text-slate-900 hover:bg-slate-50 transition-colors"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-menu" className="lg:hidden border-t border-slate-200 bg-white px-5 py-4 max-h-[calc(100dvh-4rem)] overflow-y-auto">
          <nav className="grid grid-cols-2 gap-x-4 gap-y-1" aria-label="Mobile">
            {mobileLinks.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setOpen(false)}
                  className={cx(
                    'py-2.5 text-sm border-b border-slate-100',
                    item.sub && 'pl-3 text-[13px]',
                    active ? 'text-blue-700 font-semibold' : 'text-slate-700 hover:text-slate-950 font-medium'
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
