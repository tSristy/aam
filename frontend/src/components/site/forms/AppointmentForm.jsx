'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { CalendarCheck, Loader2 } from 'lucide-react';
import { API_BASE_URL } from '@/api/api';
import { formatDateTime } from '@/lib/format';
import { buttonClass } from '../ui';
import { BD_MOBILE, Field, FormError, Honeypot, Success, fieldProps, friendlyError } from './FormKit';

const EMPTY = { name: '', mobile: '', address: '', age: '', department: '', website: '' };

function validate(form) {
  const errors = {};
  if (form.name.trim().length < 2) errors.name = 'Please enter the patient’s name.';
  if (!BD_MOBILE.test(form.mobile.replace(/[\s-]/g, ''))) errors.mobile = 'Enter a valid 11-digit mobile number, e.g. 01712345678.';
  const age = Number(form.age);
  if (form.age === '' || !Number.isInteger(age) || age < 0 || age > 130) errors.age = 'Enter the age in years.';
  if (form.address.trim().length < 3) errors.address = 'Please enter the address.';
  if (!form.department) errors.department = 'Choose a department.';
  return errors;
}

/** Patient registration. Every submission creates a new record and Patient ID. */
export default function AppointmentForm({ departments = [] }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ status: 'idle', message: '' });
  const [result, setResult] = useState(null);
  const inFlight = useRef(false);
  const top = useRef(null);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (inFlight.current) return; // stops double submissions
    const next = validate(form);
    setErrors(next);
    if (Object.keys(next).length) {
      setState({ status: 'error', message: 'Please correct the highlighted fields.' });
      return;
    }
    inFlight.current = true;
    setState({ status: 'submitting', message: '' });
    try {
      // The registration date is not sent: the server records it.
      const res = await fetch(`${API_BASE_URL}/patients`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, age: Number(form.age) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.errors) setErrors(data.errors);
        throw new Error(data.message || 'Registration failed. Please try again.');
      }
      setResult({ ...data.data, name: form.name });
      setState({ status: 'success', message: '' });
      setForm(EMPTY);
      top.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (err) {
      setState({ status: 'error', message: friendlyError(err) });
    } finally {
      inFlight.current = false;
    }
  };

  if (state.status === 'success' && result) {
    return (
      <div ref={top}>
        <Success
          title="Appointment registered"
          actions={
            <>
              <button type="button" className={buttonClass('dark', 'sm')} onClick={() => { setResult(null); setState({ status: 'idle', message: '' }); }}>
                Register another patient
              </button>
              <Link href="/" className={buttonClass('outline', 'sm')}>Back to home</Link>
            </>
          }
        >
          <p>Thank you{result.name ? `, ${result.name}` : ''}. Please keep this Patient ID and bring it with you.</p>
          <div className="mt-4 rounded-md bg-white border border-blue-200 p-4">
            <p className="text-xs text-slate-500">Patient ID</p>
            <p className="font-mono text-2xl sm:text-3xl font-bold text-slate-950 tabular-nums tracking-wide">{result.patient_id}</p>
            <p className="mt-1 text-sm font-medium text-slate-800">{result.department}</p>
            <p className="text-xs text-slate-500">Registered {formatDateTime(result.registered_at)}</p>
          </div>
        </Success>
      </div>
    );
  }

  const busy = state.status === 'submitting';
  return (
    <form ref={top} noValidate onSubmit={submit} className="space-y-5">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-slate-950">Patient details</h2>
        <p className="text-sm text-slate-500 mt-1">Fields marked * are required.</p>
      </div>
      <FormError>{state.status === 'error' ? state.message : ''}</FormError>

      <Field id="apt-name" label="Patient name" required error={errors.name}>
        <input {...fieldProps('apt-name', errors.name)} value={form.name} onChange={set('name')} autoComplete="name" maxLength={120} placeholder="Full name" />
      </Field>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Field id="apt-mobile" label="Mobile number" required error={errors.mobile}>
          <input {...fieldProps('apt-mobile', errors.mobile)} value={form.mobile} onChange={set('mobile')} type="tel" inputMode="tel" autoComplete="tel" maxLength={16} placeholder="01XXXXXXXXX" />
        </Field>
        <Field id="apt-age" label="Age" required error={errors.age}>
          <input {...fieldProps('apt-age', errors.age)} value={form.age} onChange={set('age')} type="number" inputMode="numeric" min={0} max={130} placeholder="Years" />
        </Field>
      </div>
      <Field id="apt-address" label="Address" required error={errors.address}>
        <textarea {...fieldProps('apt-address', errors.address)} value={form.address} onChange={set('address')} rows={2} maxLength={500} autoComplete="street-address" placeholder="Village, union, upazila, district" className={`${fieldProps('apt-address', errors.address).className} resize-none`} />
      </Field>
      <Field id="apt-department" label="Department" required error={errors.department}>
        <select {...fieldProps('apt-department', errors.department)} value={form.department} onChange={set('department')} disabled={!departments.length}>
          <option value="">{departments.length ? 'Select a department' : 'Departments unavailable'}</option>
          {departments.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </Field>
      <Field id="apt-date" label="Registration date" hint="The date and time are recorded by our system when you submit.">
        <input {...fieldProps('apt-date', null, 'x')} value="Assigned automatically" disabled readOnly />
      </Field>
      <Honeypot id="apt-website" value={form.website} onChange={set('website')} />

      <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
        <span className="text-xs text-slate-500">Free of charge for patients.</span>
        <button type="submit" disabled={busy} className={buttonClass('primary', 'sm')}>
          {busy ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <CalendarCheck className="w-4 h-4 shrink-0" aria-hidden="true" />}
          <span>{busy ? 'Submitting…' : 'Register appointment'}</span>
        </button>
      </div>
    </form>
  );
}
