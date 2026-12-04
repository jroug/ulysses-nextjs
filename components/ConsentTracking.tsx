import GoogleAnalytics from './GoogleAnalytics';
import { consentConfig } from '../lib/consent';
import type { CmsSite } from '../lib/types';

export default function ConsentTracking({ measurementId, enabled = true, site }: {
  measurementId?: string; enabled?: boolean; site: CmsSite;
}) {
  const { provider, valid } = consentConfig(site);
  // The selected CMP owns automatic blocking and consent updates.
  // A misconfigured enabled CMP must not enable Analytics.
  if (provider !== 'none' && !valid) return null;
  return <GoogleAnalytics measurementId={measurementId} enabled={enabled} />;
}
