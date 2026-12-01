import { NextResponse, type NextRequest } from 'next/server';
import { redirectTarget } from './lib/redirects';

export async function proxy(request: NextRequest) {
  const base = process.env.CMS_DATA_URL;
  if (!base) return NextResponse.next();
  try {
    const url = new URL('redirects.json', base.replace(/\/?$/, '/'));
    if (!['http:', 'https:'].includes(url.protocol)) return NextResponse.next();
    const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(2000) });
    if (!response.ok) return NextResponse.next();
    const target = redirectTarget(await response.json(), new URL(request.url));
    if (target) {
      const redirect = NextResponse.redirect(target.url, target.status);
      redirect.headers.set('Cache-Control', 'no-store');
      return redirect;
    }
  } catch (error) {
    console.error('CMS redirect lookup failed:', error instanceof Error ? error.message : 'Unknown error');
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/|api/|assets/|favicon.ico|robots.txt|sitemap.xml).*)'],
};
