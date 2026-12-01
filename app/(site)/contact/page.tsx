import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PageHero from '../../../components/PageHero';
import ContactForm from '../../../components/ContactForm';
import { getPageByPath, richText } from '../../../lib/cms';
import { pageMetadata } from '../../../lib/metadata';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPageByPath('/contact/');
  return data ? pageMetadata(data.site, data.page) : { title: 'Contact | Ulysses Sailing', robots: { index: false } };
}

export default async function ContactPage() {
  const data = await getPageByPath('/contact/');
  if (!data) notFound();
  const { page, site } = data;
  const contact = site.contact || {};
  const emails = [contact.email, contact.secondary_email].filter((email): email is string => !!email);
  const hasContactDetails = emails.length > 0 || !!contact.phone || !!contact.address;
  return <>
    <PageHero page={page} site={site} />
    <section className="contact-page contact-v2-section" aria-label="Contact Ulysses Sailing" style={{ backgroundColor: page.acf?.body_background_color || '#ffffff' }}>
      {page.content?.html && <div className="contact-v2-intro" dangerouslySetInnerHTML={{ __html: richText(page.content.html, site, { preserveLinks: true }) }} />}
      <div className={`contact-v2-columns${hasContactDetails ? '' : ' contact-v2-columns-form-only'}`}>
        {hasContactDetails && <aside className="contact-v2-details" aria-label="Contact details">
          {emails.length > 0 && <div className="contact-v2-detail">
            <span className="contact-v2-detail-label">Email</span>
            {emails.map((email, index) => <a key={`${index}-${email}`} href={`mailto:${email}`}>{email}</a>)}
          </div>}
          {contact.phone && <div className="contact-v2-detail">
            <span className="contact-v2-detail-label">Phone</span>
            <a href={`tel:${contact.phone.replace(/[^+0-9]/g, '')}`}>{contact.phone}</a>
          </div>}
          {contact.address && <div className="contact-v2-detail">
            <span className="contact-v2-detail-label">Address</span>
            <p className="contact-address">{contact.address}</p>
          </div>}
        </aside>}
        <div className="contact-v2-form"><ContactForm /></div>
      </div>
    </section>
  </>;
}
