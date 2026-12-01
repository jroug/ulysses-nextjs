'use client';

import { useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

export default function ContactForm({ page = '/contact' }: { page?: '/contact' | '/book-now' }) {
  const router = useRouter();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const busy = useRef(false);
  const attempt = useRef<{ payload: string; id: string } | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    busy.current = true;
    setSending(true); setError('');
    try {
      const fields = Object.fromEntries(new FormData(event.currentTarget).entries());
      const payload = JSON.stringify({ ...fields, page });
      if (attempt.current?.payload !== payload) attempt.current = { payload, id: crypto.randomUUID() };
      const response = await fetch('/api/contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...fields, page, requestId: attempt.current.id }),
      });
      const result = await response.json();
      if (!response.ok || result.success !== true) {
        setError(typeof result.error === 'string' ? result.error : 'Unable to send. Please try again.');
        return;
      }
      router.push('/thank-you');
    } catch {
      setError('We could not confirm sending. Please wait a moment and retry, or email dimitris@ulyssessailing.gr.');
    } finally { busy.current = false; setSending(false); }
  }
  return <form className="contact-form" aria-label="Contact enquiry" aria-busy={sending} onSubmit={submit}>
    <div className="form-honeypot" aria-hidden="true">
      <label htmlFor="contact-website">Leave this field empty</label>
      <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" />
    </div>
    <div className="contact-form-grid">
      <label htmlFor="contact-first-name">First Name <span aria-hidden="true">*</span><input id="contact-first-name" name="firstName" maxLength={100} autoComplete="given-name" placeholder="(required)" required /></label>
      <label htmlFor="contact-last-name">Last Name <span aria-hidden="true">*</span><input id="contact-last-name" name="lastName" maxLength={100} autoComplete="family-name" placeholder="(required)" required /></label>
      <label htmlFor="contact-email">Your Email <span aria-hidden="true">*</span><input id="contact-email" name="email" maxLength={254} type="email" autoComplete="email" placeholder="(required)" required /></label>
      <label htmlFor="contact-phone">Phone No:<input id="contact-phone" name="phone" maxLength={60} type="tel" autoComplete="tel" /></label>
      <label className="contact-form-full" htmlFor="contact-subject">Subject <span aria-hidden="true">*</span><input id="contact-subject" name="subject" maxLength={200} required /></label>
      <label className="contact-form-full" htmlFor="contact-message">Your Message <span aria-hidden="true">*</span><textarea id="contact-message" name="message" maxLength={10000} rows={6} required /></label>
      <label className="contact-form-full" htmlFor="contact-source">How did you hear about us<input id="contact-source" name="source" maxLength={300} /></label>
    </div>
    <button className="button contact-send" type="submit" disabled={sending}>{sending ? 'Sending…' : 'Send'}</button>
    <p role="alert" className="contact-form-error">{error}</p>
  </form>;
}
