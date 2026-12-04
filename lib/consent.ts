import type { CmsSite } from './types';

export function consentConfig(site?: Pick<CmsSite, 'consent_provider' | 'cookiebot_enabled' | 'cookiebot_id' | 'cookieyes_id'>) {
  const provider = site?.consent_provider ?? (site?.cookiebot_enabled ? 'cookiebot' : 'none');
  const id = provider === 'cookieyes' ? site?.cookieyes_id : site?.cookiebot_id;
  const valid = provider === 'cookieyes'
    ? !!id && /^[a-f0-9]{32}$/i.test(id)
    : provider === 'cookiebot' && !!id && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id);
  return { provider, id, valid };
}
