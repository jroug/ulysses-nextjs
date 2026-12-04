import './globals.css';
import { consentConfig } from '../lib/consent';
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
    console.error('Unable to load cookie consent settings:', error instanceof Error ? error.message : 'Unknown error');
  }
  const { provider, id, valid } = consentConfig(site);
  return <html lang="en"><body className="site-background">
    {valid && <>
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
      {provider === 'cookiebot'
        ? <Script id="Cookiebot" strategy="beforeInteractive" src="https://consent.cookiebot.com/uc.js" data-cbid={id} data-blockingmode="auto" type="text/javascript" />
        : <Script id="cookieyes" strategy="beforeInteractive" src={`https://cdn-cookieyes.com/client_data/${id}/script.js`} type="text/javascript" />}
    </>}
    {children}<AccessibilityTools /></body></html>;
}
