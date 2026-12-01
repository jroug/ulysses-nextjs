'use client';

import { useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

export default function ContactForm({ page = '/contact' }: { page?: '/contact' | '/book-now' }) {
  const router = useRouter();
  const isBooking = page === '/book-now';
  const [startDate, setStartDate] = useState('');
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
  return <form className={`contact-form${isBooking ? ' booking-v2-form' : ''}`} aria-describedby={isBooking ? 'booking-required booking-disclaimer' : undefined} aria-label={isBooking ? 'Yacht availability enquiry' : 'Contact enquiry'} aria-busy={sending} onSubmit={submit}>
    <div className="form-honeypot" aria-hidden="true">
      <label htmlFor="contact-website">Leave this field empty</label>
      <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" />
    </div>
    {isBooking ? <>
      <p id="booking-required" className="booking-v2-required">Fields marked * are required. You can leave the other fields blank if you are still deciding.</p>
      <fieldset className="booking-v2-fieldset"><legend>Your sailing plans</legend>
        <div className="contact-form-grid">
          <label className="contact-form-full" htmlFor="booking-yacht">Preferred yacht <span className="optional">(optional)</span><select id="booking-yacht" name="yacht" defaultValue=""><option value="">Help me choose</option><option>JPK 39 FC</option><option>Pogo 36</option><option>X46 Luxury Performance Cruiser</option><option>JPK 48 FC</option></select></label>
          <label htmlFor="booking-from">Preferred start date <span className="optional">(optional)</span><input id="booking-from" name="startDate" type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} /></label>
          <label htmlFor="booking-until">Preferred end date <span className="optional">(optional)</span><input id="booking-until" name="endDate" type="date" min={startDate || undefined} /></label>
          <label htmlFor="booking-guests">Number of guests <span className="optional">(optional)</span><input id="booking-guests" name="guests" type="number" min="1" max="100" placeholder="Including yourself" /></label>
          <div className="booking-flexible"><label htmlFor="booking-flexible"><input id="booking-flexible" name="flexibleDates" type="checkbox" /> My dates are flexible</label></div>
        </div>
      </fieldset>
      <fieldset className="booking-v2-fieldset"><legend>Your contact details</legend>
        <div className="contact-form-grid">
          <label htmlFor="booking-first">First Name <span aria-hidden="true">*</span><input id="booking-first" name="firstName" autoComplete="given-name" required maxLength={100} /></label>
          <label htmlFor="booking-last">Last Name <span aria-hidden="true">*</span><input id="booking-last" name="lastName" autoComplete="family-name" required maxLength={100} /></label>
          <label htmlFor="booking-email">Your Email <span aria-hidden="true">*</span><input id="booking-email" name="email" type="email" autoComplete="email" required maxLength={254} /></label>
          <label htmlFor="booking-phone">Phone No: <span className="optional">(optional)</span><input id="booking-phone" name="phone" type="tel" autoComplete="tel" maxLength={60} /></label>
          <label className="contact-form-full" htmlFor="booking-message">Your Message <span className="optional">(optional)</span><textarea id="booking-message" name="message" rows={4} maxLength={10000} placeholder="Your preferred islands, sailing experience, or any questions about the trip." /></label>
        </div>
      </fieldset>
    </> : <>
    <div className="contact-form-grid">
      <label htmlFor="contact-first-name">First Name <span aria-hidden="true">*</span><input id="contact-first-name" name="firstName" maxLength={100} autoComplete="given-name" placeholder="(required)" required /></label>
      <label htmlFor="contact-last-name">Last Name <span aria-hidden="true">*</span><input id="contact-last-name" name="lastName" maxLength={100} autoComplete="family-name" placeholder="(required)" required /></label>
      <label htmlFor="contact-email">Your Email <span aria-hidden="true">*</span><input id="contact-email" name="email" maxLength={254} type="email" autoComplete="email" placeholder="(required)" required /></label>
      <label htmlFor="contact-phone">Phone No:<input id="contact-phone" name="phone" maxLength={60} type="tel" autoComplete="tel" /></label>
      <label className="contact-form-full" htmlFor="contact-subject">Subject <span aria-hidden="true">*</span><input id="contact-subject" name="subject" maxLength={200} required /></label>
      <label className="contact-form-full" htmlFor="contact-message">Your Message <span aria-hidden="true">*</span><textarea id="contact-message" name="message" maxLength={10000} rows={6} required /></label>
      <label className="contact-form-full" htmlFor="contact-source">How did you hear about us<input id="contact-source" name="source" maxLength={300} /></label>
    </div>
    </>}
    <button className="button contact-send" type="submit" disabled={sending}>{sending ? 'Sending…' : isBooking ? 'Send enquiry' : 'Send'}</button>
    {isBooking && <p id="booking-disclaimer" className="booking-v2-note">This is an availability enquiry. Your booking is confirmed separately with our team.</p>}
    <p role="alert" className="contact-form-error">{error}</p>
  </form>;
}
