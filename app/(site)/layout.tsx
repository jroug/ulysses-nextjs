import type { ReactNode } from 'react';
import ConsentTracking from '../../components/ConsentTracking';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import BackToTop from '../../components/BackToTop';
import { getSiteData } from '../../lib/cms';

export const dynamic = 'force-dynamic';

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const { site, navigation } = await getSiteData();
  const whatsappLink = site.whatsapp_link;
  const whatsapp = whatsappLink ? (
    <a
      className="whatsapp-button"
      href={whatsappLink}
      aria-label={whatsappLink.startsWith('tel:') ? `Call ${site.name}` : `Contact ${site.name} on WhatsApp`}
    >
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M17.47 14.38c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.27-.47-2.42-1.5-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51l-.57-.01c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.08 4.49.71.31 1.27.49 1.7.63.71.23 1.36.2 1.88.12.57-.08 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35M12.04 21.8h-.004a9.96 9.96 0 0 1-5.08-1.39l-.36-.21-3.78.99 1.01-3.69-.24-.38a9.95 9.95 0 0 1-1.53-5.31c0-5.5 4.48-9.98 9.99-9.98 2.67 0 5.17 1.04 7.05 2.93a9.92 9.92 0 0 1 2.92 7.06c0 5.5-4.48 9.98-9.98 9.98M20.54 3.46A11.93 11.93 0 0 0 12.04 0C5.45 0 .08 5.37.08 11.97c0 2.11.55 4.17 1.6 5.98L0 24l6.34-1.66a11.97 11.97 0 0 0 5.7 1.45h.005C18.64 23.79 24 18.42 24 11.82c0-3.2-1.23-6.02-3.46-8.36" />
      </svg>
    </a>
  ) : null;

  return <>
    <ConsentTracking site={site} enabled={site.google_analytics_enabled} measurementId={site.google_analytics_id} />
    <Header site={site} items={navigation.items} whatsapp={whatsapp} />
    <div className="site-shell">
      <main id="content">{children}</main>
      <Footer site={site} />
    </div>
    <BackToTop />
  </>;
}
