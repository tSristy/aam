'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { cx } from '../ui';

/** Photo grid (saved order) with a keyboard-friendly full-screen viewer. */
export default function Gallery({ images = [], alt = 'Photo', className, cols = 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4' }) {
  const [index, setIndex] = useState(null);
  const closeRef = useRef(null);
  const open = index !== null;
  const prev = useCallback(() => setIndex((i) => (i - 1 + images.length) % images.length), [images.length]);
  const next = useCallback(() => setIndex((i) => (i + 1) % images.length), [images.length]);

  useEffect(() => {
    if (!open) return undefined;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
      if (e.key === 'Escape') setIndex(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [open, prev, next]);

  if (!images.length) return null;
  const current = open ? images[index] : null;

  return (
    <>
      <div className={cx('grid gap-2.5', cols, className)}>
        {images.map((img, i) => (
          <button
            key={img.id || img.url || i}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`Open photo ${i + 1} of ${images.length}`}
            className="group relative aspect-[4/3] overflow-hidden rounded-md bg-slate-100 border border-slate-200 hover:border-blue-500"
          >
            <img
              src={img.thumb_url || img.url}
              alt={img.alt_text || `${alt} — photo ${i + 1}`}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </button>
        ))}
      </div>

      {current && (
        <div role="dialog" aria-modal="true" aria-label={`Photo ${index + 1} of ${images.length}`} className="fixed inset-0 z-50 bg-slate-950/95 flex items-center justify-center p-4" onClick={(e) => e.target === e.currentTarget && setIndex(null)}>
          <img src={current.url} srcSet={current.srcset || undefined} sizes="100vw" alt={current.alt_text || alt} className="max-w-full max-h-[85dvh] object-contain rounded" />
          <button ref={closeRef} type="button" onClick={() => setIndex(null)} aria-label="Close" className="absolute top-4 right-4 p-2 rounded-md bg-white/10 hover:bg-white/20 text-white">
            <X className="w-5 h-5" />
          </button>
          {images.length > 1 && (
            <>
              <button type="button" onClick={prev} aria-label="Previous photo" className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-md bg-white/10 hover:bg-white/20 text-white">
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button type="button" onClick={next} aria-label="Next photo" className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-md bg-white/10 hover:bg-white/20 text-white">
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}
          <p className="absolute bottom-4 inset-x-0 text-center text-xs font-mono text-white/70 tabular-nums">
            {index + 1} / {images.length}
          </p>
        </div>
      )}
    </>
  );
}
