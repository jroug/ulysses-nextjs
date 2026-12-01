import GoogleAnalytics from './GoogleAnalytics';

export default function ConsentTracking({ measurementId, enabled = true, cookiebotEnabled = false, cookiebotId }: {
  measurementId?: string; enabled?: boolean; cookiebotEnabled?: boolean; cookiebotId?: string;
}) {
  const validId = !!cookiebotId && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(cookiebotId);
  // Cookiebot loads synchronously in the root head and owns blocking and consent updates.
  // A misconfigured enabled CMP must not enable Analytics.
  if (cookiebotEnabled && !validId) return null;
  return <GoogleAnalytics measurementId={measurementId} enabled={enabled} />;
}
