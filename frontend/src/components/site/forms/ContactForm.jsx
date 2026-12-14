'use client';

import { useRef, useState } from 'react';
import { Loader2, Send } from 'lucide-react';
import { API_BASE_URL } from '@/api/api';
import { buttonClass } from '../ui';
import { Field, FormError, Honeypot, Success, fieldProps, friendlyError } from './FormKit';

const DEFAULT_TOPICS = ['General inquiry', 'Healthcare and medicine', 'Free eye operations', 'Relief and welfare', 'Partnership or donation'];
const EMPTY = { name: '', contact: '', topic: '', message: '', website: '' };

function validate(form) {
  const errors = {};
  if (form.name.trim().length < 2) errors.name = 'Please enter your name.';
  const c = form.contact.trim();
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c);
  const isPhone = /^(\+?88)?01[3-9]\d{8}$/.test(c.replace(/[\s-]/g, ''));
  if (!isEmail && !isPhone) errors.contact = 'Enter an 11-digit mobile number or an email address.';
  if (!form.topic) errors.topic = 'Choose a topic.';
  if (form.message.trim().length < 5) errors.message = 'Please write a short message.';
  return errors;
}

/** Contact form: messages are saved and read in the admin panel (Messages). */
export default function ContactForm({ topics = DEFAULT_TOPICS }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ status: 'idle', message: '', name: '' });
  const inFlight = useRef(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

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
      const res = await fetch(`${API_BASE_URL}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.errors) setErrors(data.errors);
        throw new Error(data.message || 'Your message could not be sent. Please try again.');
      }
      setState({ status: 'success', message: '', name: form.name });
      setForm(EMPTY);
    } catch (err) {
      setState({ status: 'error', message: friendlyError(err) });
    } finally {
      inFlight.current = false;
    }
  };

  return (
    <>
      <h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-slate-950">Send a message</h2>
      <p className="text-sm text-slate-500 mt-1">Your message goes to the foundation office. We reply by phone or email.</p>

      {state.status === 'success' ? (
        <div className="mt-6">
          <Success
            title="Message sent"
            actions={
              <button type="button" className={buttonClass('dark', 'sm')} onClick={() => setState({ status: 'idle', message: '' })}>
                Send another message
              </button>
            }
          >
            Thank you{state.name ? `, ${state.name}` : ''}. We have received your message and will get back to you.
          </Success>
        </div>
      ) : (
        <form noValidate onSubmit={submit} className="mt-6 space-y-5">
          <FormError>{state.status === 'error' ? state.message : ''}</FormError>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Field id="msg-name" label="Your name" required error={errors.name}>
              <input {...fieldProps('msg-name', errors.name)} value={form.name} onChange={set('name')} autoComplete="name" maxLength={120} placeholder="Full name" />
            </Field>
            <Field id="msg-contact" label="Mobile number or email" required error={errors.contact}>
              <input {...fieldProps('msg-contact', errors.contact)} value={form.contact} onChange={set('contact')} autoComplete="email" maxLength={190} placeholder="017XXXXXXXX or email" />
            </Field>
          </div>
          <Field id="msg-topic" label="Topic" required error={errors.topic}>
            <select {...fieldProps('msg-topic', errors.topic)} value={form.topic} onChange={set('topic')}>
              <option value="">Select a topic</option>
              {topics.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </Field>
          <Field id="msg-message" label="Message" required error={errors.message}>
            <textarea {...fieldProps('msg-message', errors.message)} value={form.message} onChange={set('message')} rows={5} maxLength={3000} placeholder="How can we help?" className={`${fieldProps('msg-message', errors.message).className} resize-y`} />
          </Field>
          <Honeypot id="msg-website" value={form.website} onChange={set('website')} />
          <div className="pt-2 flex justify-end">
            <button type="submit" disabled={state.status === 'submitting'} className={buttonClass('dark', 'sm')}>
              {state.status === 'submitting' ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <Send className="w-4 h-4 shrink-0" aria-hidden="true" />}
              <span>{state.status === 'submitting' ? 'Sending…' : 'Send message'}</span>
            </button>
          </div>
        </form>
      )}
    </>
  );
}
