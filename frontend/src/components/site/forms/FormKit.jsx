import { CheckCircle2 } from 'lucide-react';
import { cx } from '../ui';

// Form building blocks for the public forms (no hooks: usable anywhere).

const INPUT = 'w-full px-3.5 py-2.5 rounded-md border bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700/15 disabled:bg-slate-50 disabled:text-slate-500';

export function inputClass(error) {
  return cx(INPUT, error ? 'border-rose-400 focus:border-rose-500' : 'border-slate-300 focus:border-blue-700');
}

export function Field({ id, label, required, error, hint, children, className }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-xs font-semibold text-slate-800 mb-1.5">
        {label}
        {required && <span className="text-rose-600" aria-hidden="true"> *</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-rose-700">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="mt-1.5 text-xs text-slate-500">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

/** Props for an input inside <Field>: id, aria-invalid, aria-describedby. */
export function fieldProps(id, error, hint) {
  return {
    id,
    name: id,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? `${id}-error` : hint ? `${id}-hint` : undefined,
    className: inputClass(error),
  };
}

/** Hidden field that only bots fill in. */
export function Honeypot({ id, value, onChange }) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
      <label htmlFor={id}>Website</label>
      <input id={id} tabIndex={-1} autoComplete="off" value={value} onChange={onChange} />
    </div>
  );
}

export function FormError({ children }) {
  if (!children) return null;
  return (
    <div role="alert" className="px-4 py-3 rounded-md bg-rose-50 border border-rose-200 text-sm font-medium text-rose-700">
      {children}
    </div>
  );
}

export function Success({ title, children, actions }) {
  return (
    <div role="status" aria-live="polite" className="rounded-md border border-blue-200 bg-blue-50/70 p-6">
      <div className="flex items-start gap-3">
        <CheckCircle2 className="w-6 h-6 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-xl font-bold text-slate-950">{title}</h2>
          <div className="mt-2 text-sm text-slate-700 leading-relaxed">{children}</div>
          {actions && <div className="mt-5 flex flex-wrap gap-3">{actions}</div>}
        </div>
      </div>
    </div>
  );
}

export function friendlyError(err) {
  return err?.message === 'Failed to fetch' ? 'Cannot reach the server. Check your connection and try again.' : err?.message || 'Something went wrong. Please try again.';
}

export const BD_MOBILE = /^(\+?88)?01[3-9]\d{8}$/;
