'use client';

import GoogleAnalytics from './GoogleAnalytics';

type ConsentWindow = Window & { Cookiebot?: { renew: () => void } };

export default function ConsentTracking({ measurementId, enabled = true, cookiebotEnabled = false, cookiebotId }: {
  measurementId?: string; enabled?: boolean; cookiebotEnabled?: boolean; cookiebotId?: string;
}) {
  const validId = !!cookiebotId && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(cookiebotId);
  // Cookiebot loads synchronously in the root head and owns blocking and consent updates.
  // A misconfigured enabled CMP must not enable Analytics.
  return <>
    {(!cookiebotEnabled || validId) && <GoogleAnalytics measurementId={measurementId} enabled={enabled} />}
    {cookiebotEnabled && validId && <button type="button" className="cookie-settings" onClick={() => (window as ConsentWindow).Cookiebot?.renew()}>Cookie settings</button>}
  </>;
}
