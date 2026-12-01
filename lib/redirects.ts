export function redirectPath(path: string): string {
  try { return decodeURIComponent(path).replace(/\/+$/, '') || '/'; }
  catch { return path.replace(/\/+$/, '') || '/'; }
}

export function redirectTarget(data: unknown, incoming: URL): { url: URL; status: 301 | 302 } | null {
  if (!data || typeof data !== 'object' || !('redirects' in data) || !Array.isArray(data.redirects)) return null;
  const rules = data.redirects.filter((rule): rule is { source: string; destination: string; status: 301 | 302; enabled: true } =>
    rule && rule.enabled === true && typeof rule.source === 'string' && typeof rule.destination === 'string' && [301, 302].includes(rule.status));
  const rule = rules.find((entry) => redirectPath(entry.source) === redirectPath(incoming.pathname));
  if (!rule) return null;
  try {
    if (!/^(?:\/(?!\/)|https?:\/\/)/i.test(rule.destination) || /[\s\\]/.test(rule.destination)) return null;
    const destination = new URL(rule.destination, incoming.origin);
    if (!['http:', 'https:'].includes(destination.protocol) || destination.username || destination.password) return null;
    // Guard against loops even if the public snapshot was edited outside WordPress.
    const seen = new Set([redirectPath(incoming.pathname)]);
    let next = destination;
    while (next.origin === incoming.origin) {
      const path = redirectPath(next.pathname);
      if (seen.has(path)) return null;
      seen.add(path);
      const following = rules.find((entry) => redirectPath(entry.source) === path);
      if (!following) break;
      next = new URL(following.destination, incoming.origin);
    }
    if (!rule.destination.includes('?')) destination.search = incoming.search;
    return { url: destination, status: rule.status };
  } catch { return null; }
}
