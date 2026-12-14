'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Check, Copy, HeartHandshake, Landmark, Phone, X } from 'lucide-react';
import { BANK_DETAILS } from '@/lib/donate';
import { buttonClass, cx } from './ui';

const DonateContext = createContext({ open: () => {} });

export function useDonate() {
  return useContext(DonateContext);
}

/** Wraps the public site so any page can open the donation details. */
export function DonateProvider({ phone, registration, children }) {
  const [isOpen, setOpen] = useState(false);
  const open = useCallback(() => setOpen(true), []);
  return (
    <DonateContext.Provider value={{ open }}>
      {children}
      {isOpen && <DonateDialog onClose={() => setOpen(false)} phone={phone} registration={registration} />}
    </DonateContext.Provider>
  );
}

/** A button that opens the donation popup. */
export function DonateButton({ variant = 'primary', size = 'md', className, children = 'Donate', icon = true }) {
  const { open } = useDonate();
  return (
    <button type="button" onClick={open} className={buttonClass(variant, size, className)}>
      {icon && <HeartHandshake className="w-4 h-4 shrink-0" aria-hidden="true" />}
      <span>{children}</span>
    </button>
  );
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const el = document.createElement('textarea');
    el.value = text;
    el.setAttribute('readonly', '');
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(el);
    return ok;
  }
}

const ROWS = [
  ['Account number', 'accountNumber', true],
  ['Bank', 'bankName', false],
  ['Branch', 'branchName', false],
  ['Routing number', 'routingNumber', true],
  ['SWIFT code', 'swiftCode', true],
  ['Branch code', 'branchCode', true],
];

function DonateDialog({ onClose, phone, registration }) {
  const [copied, setCopied] = useState('');
  const panel = useRef(null);
  const closeBtn = useRef(null);

  // Escape closes; focus stays inside the dialog; page behind does not scroll.
  useEffect(() => {
    const previous = document.activeElement;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    closeBtn.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && panel.current) {
        const items = panel.current.querySelectorAll('button, a[href]');
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [onClose]);

  const copy = async (key) => {
    if (await copyText(BANK_DETAILS[key])) {
      setCopied(key);
      setTimeout(() => setCopied((c) => (c === key ? '' : c)), 2000);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-slate-950/75 backdrop-blur-xs"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="donate-title"
        className="w-full sm:max-w-lg max-h-[92dvh] overflow-y-auto overscroll-contain rounded-t-xl sm:rounded-lg bg-white border border-slate-300 shadow-2xl"
      >
        <div className="px-6 py-5 border-b border-slate-200 flex items-start justify-between gap-4 bg-slate-50">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-blue-700">
              <HeartHandshake className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Donate</span>
            </div>
            <h2 id="donate-title" className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-slate-950 mt-0.5">
              Support our work
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              Every contribution funds free healthcare, eye operations and relief. Please transfer to our bank account.
            </p>
          </div>
          <button
            ref={closeBtn}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 -mr-2 rounded-md text-slate-500 hover:text-slate-950 hover:bg-slate-200/70 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">
            <Landmark className="w-4 h-4 text-blue-700" aria-hidden="true" />
            <span>Bank details</span>
          </div>
          <dl className="mt-3 rounded-md border border-slate-200 divide-y divide-slate-200">
            {ROWS.filter(([, key]) => BANK_DETAILS[key]).map(([label, key, copyable]) => (
              <div key={key} className={cx('flex items-center justify-between gap-3 px-4', key === 'accountNumber' ? 'py-3.5 bg-blue-50/60' : 'py-2.5')}>
                <dt className="text-xs text-slate-500 shrink-0">{label}</dt>
                <dd className="flex items-center gap-2 min-w-0">
                  <span
                    className={cx(
                      'text-right text-slate-950 break-all',
                      copyable ? 'font-mono tabular-nums' : 'font-medium text-sm',
                      key === 'accountNumber' ? 'text-base sm:text-lg font-bold' : 'text-sm font-semibold'
                    )}
                  >
                    {BANK_DETAILS[key]}
                  </span>
                  {copyable && (
                    <button
                      type="button"
                      onClick={() => copy(key)}
                      aria-label={`Copy ${label.toLowerCase()}`}
                      className={cx('p-1.5 rounded-md border transition-colors shrink-0', copied === key ? 'border-blue-200 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-500 hover:text-slate-950 hover:bg-slate-50')}
                    >
                      {copied === key ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  )}
                </dd>
              </div>
            ))}
          </dl>
          <p className="sr-only" role="status" aria-live="polite">
            {copied ? 'Copied to clipboard.' : ''}
          </p>

          <div className="mt-5 p-3.5 rounded-md bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1.5">
            <p className="font-semibold text-slate-950">Strictly non-political, non-profit social welfare organisation.</p>
            {registration && <p className="font-mono text-[11px] text-slate-500 break-words">Reg. {registration}</p>}
            {phone && (
              <p className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-blue-700 shrink-0" aria-hidden="true" />
                <span>
                  Questions about donating?{' '}
                  <a href={`tel:${phone}`} className="font-mono font-semibold text-slate-950 hover:text-blue-700">{phone}</a>
                </span>
              </p>
            )}
          </div>

          <div className="mt-6 flex justify-end">
            <button type="button" onClick={onClose} className={buttonClass('dark', 'sm')}>
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
