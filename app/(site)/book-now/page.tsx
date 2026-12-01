import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageHero from '../../../components/PageHero';
import ContactForm from '../../../components/ContactForm';
import { getPageByPath, richText } from '../../../lib/cms';
import { pageMetadata } from '../../../lib/metadata';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPageByPath('/book-now/');
  return data ? pageMetadata(data.site, data.page) : { title: 'Book Now | Ulysses Sailing', robots: { index: false } };
}

export default async function BookNowPage() {
  const data = await getPageByPath('/book-now/');
  if (!data) notFound();
  const { page, site } = data;
  const contact = site.contact || {};
  const emails = [contact.email, contact.secondary_email].filter((email): email is string => !!email);
  const phoneLink = contact.phone ? `tel:${contact.phone.replace(/[^+0-9]/g, '')}` : null;

  return <div className="book-now-page">
    <PageHero page={page} site={site} />
    <section className="book-now-content booking-v2-content" style={{ backgroundColor: page.acf?.body_background_color || '#ffffff' }}>
      {page.content?.html && <div className="booking-v2-intro" dangerouslySetInnerHTML={{ __html: richText(page.content.html, site, { preserveLinks: true }) }} />}
      <p className="booking-v2-invitation">Complete the form below to ask about availability, or call us to discuss your plans.</p>
      {(emails.length > 0 || contact.phone || contact.address) && <div className="booking-v2-contact" aria-label="Contact and phone enquiry options">
        {emails.length > 0 && <div><h2>Email</h2>{emails.map((email, index) => <a key={`${index}-${email}`} href={`mailto:${email}`}>{email}</a>)}</div>}
        {phoneLink && <div className="booking-v2-call"><h2>Prefer to call?</h2>
          <a className="button booking-v2-call-button" href={phoneLink} aria-label={`Call Ulysses Sailing on ${contact.phone}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M5 3h4l2 5-3 2a14 14 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2C10 21 3 14 3 5a2 2 0 0 1 2-2Z" /></svg>Call Now
          </a><a className="booking-v2-number" href={phoneLink}>{contact.phone}</a>
        </div>}
        {contact.address && <div><h2>Address</h2><p className="contact-address">{contact.address}</p></div>}
      </div>}
      <ContactForm page="/book-now" />
      <p className="booking-v2-contact-link">For general questions, <Link href="/contact">visit our Contact page</Link>.</p>
    </section>
  </div>;
}
