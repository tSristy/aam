'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ImagePlus, Loader2, Users } from 'lucide-react';
import { API_BASE_URL } from '@/api/api';
import { buttonClass } from '../ui';
import { BD_MOBILE, Field, FormError, Honeypot, Success, fieldProps, friendlyError } from './FormKit';

const EMPTY = { name: '', phone: '', nid: '', website: '' };
const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];

function validate(form) {
  const errors = {};
  if (form.name.trim().length < 2) errors.name = 'Please enter your name.';
  if (!BD_MOBILE.test(form.phone.replace(/[\s-]/g, ''))) errors.phone = 'Enter a valid 11-digit mobile number, e.g. 01712345678.';
  if (![10, 13, 17].includes(form.nid.replace(/\D/g, '').length)) errors.nid = 'NID must be 10, 13 or 17 digits.';
  return errors;
}

/** Volunteer registration (same layout as the appointment form). */
export default function VolunteerForm() {
  const [form, setForm] = useState(EMPTY);
  const [photo, setPhoto] = useState(null);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ status: 'idle', message: '', name: '' });
  const inFlight = useRef(false);
  const top = useRef(null);
  const fileInput = useRef(null);

  useEffect(() => () => photo && URL.revokeObjectURL(photo.preview), [photo]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const pickPhoto = (file) => {
    if (!file) return;
    if (!ACCEPTED.includes(file.type) || file.size > 15 * 1024 * 1024) {
      setErrors((e) => ({ ...e, photo: 'Choose a JPG, PNG or WEBP image under 15 MB.' }));
      return;
    }
    setErrors((e) => ({ ...e, photo: undefined }));
    setPhoto({ file, preview: URL.createObjectURL(file) });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (inFlight.current) return;
    const next = validate(form);
    setErrors(next);
    if (Object.keys(next).length) {
      setState({ status: 'error', message: 'Please correct the highlighted fields.' });
      return;
    }
    inFlight.current = true;
    setState({ status: 'submitting', message: '' });
    try {
      const body = new FormData();
      body.append('name', form.name);
      body.append('phone', form.phone);
      body.append('nid', form.nid.replace(/\D/g, ''));
      body.append('website', form.website);
      if (photo) body.append('photo', photo.file);
      const res = await fetch(`${API_BASE_URL}/volunteers`, { method: 'POST', body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.errors) setErrors(data.errors);
        throw new Error(data.message || 'Registration failed. Please try again.');
      }
      setState({ status: 'success', message: '', name: form.name });
      setForm(EMPTY);
      setPhoto(null);
      top.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (err) {
      setState({ status: 'error', message: friendlyError(err) });
    } finally {
      inFlight.current = false;
    }
  };

  if (state.status === 'success') {
    return (
      <div ref={top}>
        <Success
          title="Registration received"
          actions={
            <>
              <button type="button" className={buttonClass('dark', 'sm')} onClick={() => setState({ status: 'idle', message: '' })}>
                Register another volunteer
              </button>
              <Link href="/our-work" className={buttonClass('outline', 'sm')}>See our work</Link>
            </>
          }
        >
          Thank you{state.name ? `, ${state.name}` : ''}. Our team will call you before the next activity.
        </Success>
      </div>
    );
  }

  const busy = state.status === 'submitting';
  return (
    <form ref={top} noValidate onSubmit={submit} className="space-y-5">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-slate-950">Your details</h2>
        <p className="text-sm text-slate-500 mt-1">Fields marked * are required.</p>
      </div>
      <FormError>{state.status === 'error' ? state.message : ''}</FormError>

      <Field id="vol-name" label="Full name" required error={errors.name}>
        <input {...fieldProps('vol-name', errors.name)} value={form.name} onChange={set('name')} autoComplete="name" maxLength={120} placeholder="Full name" />
      </Field>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Field id="vol-phone" label="Mobile number" required error={errors.phone}>
          <input {...fieldProps('vol-phone', errors.phone)} value={form.phone} onChange={set('phone')} type="tel" inputMode="tel" autoComplete="tel" maxLength={16} placeholder="01XXXXXXXXX" />
        </Field>
        <Field id="vol-nid" label="NID number" required error={errors.nid}>
          <input {...fieldProps('vol-nid', errors.nid)} value={form.nid} onChange={set('nid')} inputMode="numeric" maxLength={20} placeholder="10, 13 or 17 digits" />
        </Field>
      </div>

      <Field id="vol-photo" label="Photo (optional)" error={errors.photo} hint="A clear photo of your face helps our team recognise you at events.">
        <div className="flex items-center gap-4">
          <span className="w-[72px] h-[72px] rounded-md border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden shrink-0">
            {photo ? <img src={photo.preview} alt="Selected photo" className="w-full h-full object-cover" /> : <ImagePlus className="w-6 h-6 text-slate-400" aria-hidden="true" />}
          </span>
          <input
            ref={fileInput}
            id="vol-photo"
            type="file"
            accept={ACCEPTED.join(',')}
            className="sr-only"
            aria-describedby={errors.photo ? 'vol-photo-error' : 'vol-photo-hint'}
            onChange={(e) => {
              pickPhoto(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          <button type="button" onClick={() => fileInput.current?.click()} className={buttonClass('outline', 'xs')}>
            {photo ? 'Change photo' : 'Upload photo'}
          </button>
          {photo && (
            <button type="button" onClick={() => setPhoto(null)} className="text-xs font-semibold text-rose-700 hover:text-rose-800">
              Remove
            </button>
          )}
        </div>
      </Field>
      <Honeypot id="vol-website" value={form.website} onChange={set('website')} />

      <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
        <span className="text-xs text-slate-500">We only use your details to contact you about volunteering.</span>
        <button type="submit" disabled={busy} className={buttonClass('primary', 'sm')}>
          {busy ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <Users className="w-4 h-4 shrink-0" aria-hidden="true" />}
          <span>{busy ? 'Submitting…' : 'Register as a volunteer'}</span>
        </button>
      </div>
    </form>
  );
}
