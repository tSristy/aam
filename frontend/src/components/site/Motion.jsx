'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Fades in every element marked data-reveal the first time it scrolls into
 * view. Elements already on screen when the page opens are shown at once.
 */
export function ScrollReveal() {
  const pathname = usePathname();
  useIsoLayoutEffect(() => {
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) return undefined;
    const root = document.documentElement;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    // Content already on screen is shown at once; the rest waits for scroll.
    const track = (els) => {
      const fold = window.innerHeight * 0.92;
      for (const el of els) {
        if (el.classList.contains('is-revealed')) continue;
        if (el.getBoundingClientRect().top < fold) el.classList.add('is-revealed');
        else io.observe(el);
      }
    };
    track(document.querySelectorAll('[data-reveal]'));
    root.classList.add('reveal-ready');

    // Pick up rows added later, such as a filtered list, so they never stay hidden.
    const mo = new MutationObserver((mutations) => {
      const added = [];
      for (const m of mutations) {
        for (const node of m.addedNodes) {
          if (node.nodeType !== 1) continue;
          if (node.matches('[data-reveal]')) added.push(node);
          added.push(...node.querySelectorAll('[data-reveal]'));
        }
      }
      if (added.length) track(added);
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);
  return null;
}

/**
 * A number that counts up from zero when it first comes into view.
 * `value` is the final text, e.g. "35,001+" or "2,500+"; the digits count,
 * anything else (commas, "+") is kept as it is.
 */
export function CountUp({ value, duration = 1400, className }) {
  const text = String(value ?? '');
  const match = text.match(/^([^\d]*)([\d,]+)(.*)$/);
  const target = match ? Number(match[2].replace(/,/g, '')) : NaN;
  const ref = useRef(null);
  const [shown, setShown] = useState(text);

  useEffect(() => {
    if (!Number.isFinite(target) || target < 10 || prefersReducedMotion() || !('IntersectionObserver' in window)) return undefined;
    const el = ref.current;
    if (!el) return undefined;
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now) => {
          const t = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - t, 3);
          setShown(`${match[1]}${Math.round(target * eased).toLocaleString('en-US')}${match[3]}`);
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        setShown(`${match[1]}0${match[3]}`);
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{shown}</span>
    </span>
  );
}
