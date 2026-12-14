import Link from 'next/link';

// Shared building blocks for the public website (Tailwind).

export function cx(...parts) {
  return parts.filter(Boolean).join(' ');
}

export function Container({ className, children, narrow = false }) {
  const width = /(^|\s)max-w-/.test(className || '') ? '' : narrow ? 'max-w-4xl' : 'max-w-7xl';
  return <div className={cx(width, 'mx-auto px-5 sm:px-8', className)}>{children}</div>;
}

export function Eyebrow({ children, dark = false, className }) {
  return (
    <p className={cx('text-xs font-semibold tracking-[0.08em] uppercase', dark ? 'text-blue-300' : 'text-blue-700', className)}>
      {children}
    </p>
  );
}

/** Section header: eyebrow + title on the left, optional text/action on the right. */
export function SectionHeader({ eyebrow, title, aside, dark = false, as: Heading = 'h2', id, className, rule = false }) {
  return (
    <div className={cx('flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-8', rule && 'border-b border-slate-200 mb-8 sm:mb-10', className)}>
      <div className="max-w-2xl">
        {eyebrow && <Eyebrow dark={dark}>{eyebrow}</Eyebrow>}
        <Heading id={id} className={cx('font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] mt-2', dark ? 'text-white' : 'text-slate-950')}>
          {title}
        </Heading>
      </div>
      {aside && (typeof aside === 'string' ? <p className={cx('text-sm max-w-md leading-relaxed', dark ? 'text-blue-100/75' : 'text-slate-600')}>{aside}</p> : aside)}
    </div>
  );
}

/** Large page title block used at the top of inner pages. */
export function PageIntro({ eyebrow, title, lead, children, className }) {
  return (
    <div className={cx('max-w-2xl', className)}>
      {eyebrow && <p className="text-xs sm:text-[13px] font-semibold uppercase tracking-[0.06em] text-blue-700">{eyebrow}</p>}
      <h1 className="font-display text-[clamp(2.1rem,4vw,3.5rem)] font-bold tracking-[-0.035em] leading-[1.06] text-slate-950 mt-2">{title}</h1>
      {lead && <p className="text-base sm:text-lg text-slate-600 leading-relaxed mt-3">{lead}</p>}
      {children}
    </div>
  );
}

const BUTTON_BASE = 'inline-flex items-center justify-center gap-2 rounded-md text-sm font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 disabled:cursor-not-allowed';
const BUTTON_SIZES = { md: 'px-5 py-3', sm: 'px-4 py-2.5', xs: 'px-3.5 py-2 text-xs' };
export const BUTTON_VARIANTS = {
  primary: 'bg-blue-700 hover:bg-blue-800 text-white',
  bright: 'bg-blue-600 hover:bg-blue-500 text-white',
  dark: 'bg-slate-950 hover:bg-blue-800 text-white',
  outline: 'border border-slate-300 bg-white hover:bg-slate-50 text-slate-900',
  white: 'bg-white hover:bg-blue-50 text-slate-950',
  ghostDark: 'border border-white/25 hover:border-white/50 hover:bg-white/10 text-white',
};

export function buttonClass(variant = 'primary', size = 'md', className) {
  return cx(BUTTON_BASE, BUTTON_SIZES[size], BUTTON_VARIANTS[variant], className);
}

export function ButtonLink({ href, variant = 'primary', size = 'md', className, children, ...rest }) {
  return (
    <Link href={href} className={buttonClass(variant, size, className)} {...rest}>
      {children}
    </Link>
  );
}

export function TextLink({ href, children, className, dark = false }) {
  return (
    <Link
      href={href}
      className={cx('inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap', dark ? 'text-blue-300 hover:text-white' : 'text-blue-700 hover:text-blue-800', className)}
    >
      {children}
    </Link>
  );
}

/** Square logo tile. */
export function LogoMark({ className = 'w-9 h-9', onDark = false }) {
  return (
    <span className={cx('inline-flex items-center justify-center shrink-0 rounded-md', onDark && 'bg-white p-1', className)}>
      <img src="/aamf-logo.svg" alt="" width={36} height={36} className="w-full h-full object-contain" />
    </span>
  );
}

/**
 * A real photo (managed image or bundled fallback). When there is no image at
 * all, a quiet slate panel is shown instead of a broken image.
 */
export function Photo({ image, alt = '', className, imgClassName, sizes = '(min-width: 1024px) 50vw, 100vw', priority = false, dark = false, children }) {
  const src = image?.url;
  return (
    <div className={cx('relative overflow-hidden', dark ? 'bg-navy-800' : 'bg-slate-100', className)}>
      {src ? (
        <img
          src={src}
          srcSet={image.srcset || undefined}
          sizes={image.srcset ? sizes : undefined}
          alt={alt || image.alt_text || ''}
          width={image.width || undefined}
          height={image.height || undefined}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
          decoding="async"
          className={cx('absolute inset-0 w-full h-full object-cover', imgClassName)}
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
          <LogoMark className="w-12 h-12 opacity-30 grayscale" />
        </div>
      )}
      {children}
    </div>
  );
}

/** Caption strip under a photo (white bar). */
export function PhotoCaption({ label, title, meta }) {
  return (
    <div className="absolute inset-x-0 bottom-0 px-5 py-4 bg-white/95 backdrop-blur border-t border-slate-200 flex items-center justify-between gap-4">
      <div className="min-w-0">
        {label && <p className="text-xs font-semibold text-blue-700">{label}</p>}
        {title && <p className="font-display text-sm sm:text-base font-bold text-slate-950 truncate">{title}</p>}
      </div>
      {meta && <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">{meta}</span>}
    </div>
  );
}

/** Segmented control made of links (server-rendered filters). */
export function SegmentLinks({ items, label, className, tone = 'light' }) {
  return (
    <nav aria-label={label} className={cx('flex items-center gap-1 p-1 border border-slate-200 rounded-lg w-fit max-w-full overflow-x-auto', tone === 'light' ? 'bg-slate-200/75' : 'bg-slate-100', className)}>
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          scroll={false}
          aria-current={item.active ? 'page' : undefined}
          className={cx(
            'px-3.5 py-2 rounded-md text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 border flex items-center gap-2',
            item.active ? 'bg-white text-slate-950 border-slate-200/80 font-semibold' : 'text-slate-600 hover:text-slate-950 border-transparent font-medium'
          )}
        >
          <span>{item.label}</span>
          {item.count !== undefined && <span className={cx('font-mono text-xs tabular-nums', item.active ? 'text-blue-700 font-semibold' : 'text-slate-400')}>{item.count}</span>}
        </Link>
      ))}
    </nav>
  );
}

export function Pagination({ meta, basePath, params = {} }) {
  if (!meta || meta.total_pages <= 1) return null;
  const href = (page) => {
    const q = new URLSearchParams({ ...params, ...(page > 1 ? { page: String(page) } : {}) });
    const s = q.toString();
    return s ? `${basePath}?${s}` : basePath;
  };
  const pages = Array.from({ length: meta.total_pages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === meta.total_pages || Math.abs(p - meta.page) <= 1
  );
  return (
    <nav aria-label="Pages" className="mt-12 pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
      <span className="text-xs text-slate-500 font-mono tabular-nums">
        Page {meta.page} of {meta.total_pages}
      </span>
      <div className="flex items-center gap-1.5">
        {meta.page > 1 && <Link href={href(meta.page - 1)} className={buttonClass('outline', 'xs')}>← Previous</Link>}
        {pages.map((p, i) => (
          <span key={p} className="flex items-center gap-1.5">
            {i > 0 && pages[i - 1] !== p - 1 && <span className="text-slate-400 text-xs">…</span>}
            <Link
              href={href(p)}
              aria-current={p === meta.page ? 'page' : undefined}
              className={cx('min-w-9 h-9 px-2 inline-flex items-center justify-center rounded-md text-xs font-semibold font-mono tabular-nums border', p === meta.page ? 'bg-slate-950 text-white border-slate-950' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50')}
            >
              {p}
            </Link>
          </span>
        ))}
        {meta.page < meta.total_pages && <Link href={href(meta.page + 1)} className={buttonClass('outline', 'xs')}>Next →</Link>}
      </div>
    </nav>
  );
}

export function EmptyState({ title, text, action }) {
  return (
    <div className="border border-dashed border-slate-300 rounded-lg bg-slate-50 p-10 text-center">
      <p className="font-display text-xl font-semibold text-slate-950">{title}</p>
      {text && <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorNote({ children }) {
  if (!children) return null;
  return <div role="alert" className="px-4 py-3 rounded-md bg-rose-50 border border-rose-200 text-sm font-medium text-rose-700">{children}</div>;
}
