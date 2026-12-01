import type { ReactNode } from 'react';
import ConsentTracking from '../../components/ConsentTracking';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import BackToTop from '../../components/BackToTop';
import { getSiteData } from '../../lib/cms';

export const dynamic = 'force-dynamic';

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const { site, navigation } = await getSiteData();
  return <>
    <ConsentTracking cookiebotEnabled={site.cookiebot_enabled} cookiebotId={site.cookiebot_id} enabled={site.google_analytics_enabled} measurementId={site.google_analytics_id} />
    <Header site={site} items={navigation.items} />
    <div className="site-shell">
      <main id="content">{children}</main>
      <Footer site={site} />
    </div>
    <BackToTop />
  </>;
}
