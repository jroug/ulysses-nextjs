import './globals.css';
import type { ReactNode } from 'react';
import type { Viewport } from 'next';
import Script from 'next/script';
import AccessibilityTools from '../components/AccessibilityTools';
import { unstable_rethrow } from 'next/navigation';
import { getSiteSettings } from '../lib/cms';
import type { CmsSite } from '../lib/types';

export const viewport: Viewport = { themeColor: '#075264' };

export default async function RootLayout({ children }: { children: ReactNode }) {
  let site: CmsSite | undefined;
  try { site = await getSiteSettings(); }
  catch (error) {
    unstable_rethrow(error);
    console.error('Unable to load Cookiebot settings:', error instanceof Error ? error.message : 'Unknown error');
  }
  const cookieId = site?.cookiebot_id;
  const cookieEnabled = site?.cookiebot_enabled && cookieId && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(cookieId);
  return <html lang="en"><body className="site-background">
    {cookieEnabled && <>
      <Script id="ulysses-consent-default" strategy="beforeInteractive" data-cookieconsent="ignore">{ `
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('consent', 'default', {
          analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied',
          ad_personalization: 'denied', functionality_storage: 'denied',
          personalization_storage: 'denied', security_storage: 'granted', wait_for_update: 500
        });
        gtag('set', 'ads_data_redaction', true);
        gtag('set', 'url_passthrough', false);
      `}</Script>
      {/* Next.js owns script placement and loading order before hydration. */}
      <Script id="Cookiebot" strategy="beforeInteractive" src="https://consent.cookiebot.com/uc.js" data-cbid={cookieId} data-blockingmode="auto" type="text/javascript" />
    </>}
    {children}<AccessibilityTools /></body></html>;
}
