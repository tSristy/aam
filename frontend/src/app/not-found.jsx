import Link from 'next/link';
import '@fontsource-variable/outfit';
import '@fontsource-variable/plus-jakarta-sans';
import '@/styles/site.css';
import { LogoMark, buttonClass } from '@/components/site/ui';

export const metadata = {
  title: 'Page Not Found',
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="min-h-[80vh] grid place-items-center px-6 py-16 bg-slate-50 font-sans text-slate-900">
      <section className="max-w-lg text-center">
        <Link href="/" className="inline-flex items-center gap-2.5" aria-label="Amzad Ali Memorial Foundation home">
          <LogoMark className="w-10 h-10" />
        </Link>
        <p className="mt-8 font-mono text-sm font-semibold text-blue-700 tabular-nums">404</p>
        <h1 className="font-display text-4xl font-bold tracking-[-0.03em] text-slate-950 mt-2">Page not found</h1>
        <p className="mt-3 text-slate-600 leading-relaxed">The page you requested does not exist or may have moved.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className={buttonClass('primary', 'sm')}>Go to homepage</Link>
          <Link href="/our-work" className={buttonClass('outline', 'sm')}>See our work</Link>
        </div>
      </section>
    </main>
  );
}
