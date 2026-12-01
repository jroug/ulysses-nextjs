import { isIP } from 'node:net';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const maxDuration = 30;
const reply = (error: string, status: number) => NextResponse.json({ error }, { status, headers: { 'Cache-Control': 'no-store' } });

export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  if (!origin || origin !== new URL(request.url).origin) return reply('Invalid request origin.', 403);
  const secret = process.env.CONTACT_FORM_SECRET;
  const cms = process.env.CMS_BASE_URL;
  if (!secret || secret.length < 32 || !cms) return reply('The form is temporarily unavailable. Please email dimitris@ulyssessailing.gr.', 503);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return reply('Invalid request.', 415);
  // Read with a limit even if the client omitted or forged Content-Length.
  const reader = request.body?.getReader();
  if (!reader) return reply('Empty request.', 400);
  let body = '';
  let size = 0;
  const decoder = new TextDecoder();
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 20000) { await reader.cancel(); return reply('Message too large.', 413); }
      body += decoder.decode(value, { stream: true });
    }
    body += decoder.decode();
    const data = JSON.parse(body);
    if (!data || typeof data !== 'object' || Array.isArray(data)) return reply('Invalid form fields.', 400);
    if (typeof data.website !== 'string' || data.website.trim()) return reply('Unable to send this enquiry.', 400);
    let ip: string;
    if (process.env.VERCEL === '1') {
      // Vercel overwrites this header; never trust a visitor-supplied forwarding header.
      ip = request.headers.get('x-vercel-forwarded-for')?.split(',')[0].trim() || '';
      if (!isIP(ip)) return reply('Unable to verify this request.', 400);
    } else if (process.env.NODE_ENV === 'development' || process.env.CONTACT_FORM_LOCAL_TEST === '1') {
      ip = '127.0.0.1';
    } else return reply('The form server is not configured for this host.', 503);
    const endpoint = new URL(`${cms.replace(/\/$/, '')}/wp-json/ulysses/v1/contact`);
    if (!['http:', 'https:'].includes(endpoint.protocol)) return reply('The form is temporarily unavailable.', 503);
    const response = await fetch(endpoint, {
      method: 'POST', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(25000),
      headers: { 'Content-Type': 'application/json', 'X-Ulysses-Form-Secret': secret, 'X-Ulysses-Visitor-IP': ip }, body,
    });
    const result = await response.json();
    if (!response.ok || result.success !== true) {
      const safe = [400, 409, 413, 429].includes(response.status);
      return reply(safe && typeof result.message === 'string' ? result.message : 'We could not send your enquiry. Please retry or email dimitris@ulyssessailing.gr.', safe ? response.status : 502);
    }
    return NextResponse.json({ success: true }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return reply(error instanceof SyntaxError ? 'Invalid form request.' : 'We could not confirm sending. Please wait a moment and retry, or email dimitris@ulyssessailing.gr.', error instanceof SyntaxError ? 400 : 502);
  }
}
