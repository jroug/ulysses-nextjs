import Script from 'next/script';

export default function GoogleAnalytics({ measurementId, enabled = true }: { measurementId?: string; enabled?: boolean }) {
  if (!enabled || process.env.NODE_ENV !== 'production' || !measurementId || !/^G-[A-Z0-9]+$/.test(measurementId)) return null;

  // GA4 Enhanced Measurement handles History API navigation; do not also send manual page views.
  return <>
    <Script id="ulysses-ga-config" strategy="afterInteractive">{`
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', ${JSON.stringify(measurementId)});
    `}</Script>
    <Script id="ulysses-ga-loader" src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`} strategy="afterInteractive" />
  </>;
}
