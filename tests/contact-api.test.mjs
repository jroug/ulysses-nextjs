import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
const originalFetch = globalThis.fetch;
const originalEnv = { ...process.env };
const server = new URL('../node_modules/next/server.js', import.meta.url).href;
const code = stripTypeScriptTypes(readFileSync(new URL('../app/api/contact/route.ts', import.meta.url), 'utf8')).replace("'next/server'", JSON.stringify(server));
const { POST } = await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
after(() => { globalThis.fetch = originalFetch; process.env = originalEnv; });
process.env.VERCEL = '1';
process.env.CONTACT_FORM_SECRET = 'test-secret-with-more-than-thirty-two-characters';
process.env.CMS_BASE_URL = 'https://cms.example.com';
const makeRequest = (data = { website: '' }, headers = {}) => new Request('https://example.com/api/contact', {
  method: 'POST', headers: { origin: 'https://example.com', 'content-type': 'application/json', 'x-vercel-forwarded-for': '192.0.2.1', ...headers },
  body: JSON.stringify(data),
});
test('rejects foreign origins, honeypots and oversized input before contacting CMS', async () => {
  globalThis.fetch = async () => { throw new Error('Must not contact CMS'); };
  assert.equal((await POST(makeRequest({}, { origin: 'https://evil.example' }))).status, 403);
  assert.equal((await POST(makeRequest({ website: 'spam' }))).status, 400);
  assert.equal((await POST(makeRequest({ website: '', message: 'x'.repeat(21000) }))).status, 413);
});
test('fails closed without configuration or trusted visitor IP', async () => {
  assert.equal((await POST(makeRequest({ website: '' }, { 'x-vercel-forwarded-for': 'invalid' }))).status, 400);
  const secret = process.env.CONTACT_FORM_SECRET;
  delete process.env.CONTACT_FORM_SECRET;
  assert.equal((await POST(makeRequest())).status, 503);
  process.env.CONTACT_FORM_SECRET = secret;
});
test('forwards only server-owned authentication and visitor address', async () => {
  globalThis.fetch = async (url, options) => {
    assert.equal(url.href, 'https://cms.example.com/wp-json/ulysses/v1/contact');
    assert.equal(options.headers['X-Ulysses-Form-Secret'], process.env.CONTACT_FORM_SECRET);
    assert.equal(options.headers['X-Ulysses-Visitor-IP'], '192.0.2.1');
    assert.equal(options.redirect, 'error');
    return Response.json({ success: true });
  };
  const response = await POST(makeRequest({ website: '' }, { 'x-ulysses-visitor-ip': 'spoofed' }));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { success: true });
});
test('propagates rate limits and converts mail/network failures to safe errors', async () => {
  globalThis.fetch = async () => Response.json({ message: 'Too many requests.' }, { status: 429 });
  assert.equal((await POST(makeRequest())).status, 429);
  globalThis.fetch = async () => Response.json({ message: 'Sensitive SMTP details' }, { status: 502 });
  const failure = await POST(makeRequest());
  assert.equal(failure.status, 502);
  assert.ok(!(await failure.text()).includes('Sensitive'));
  globalThis.fetch = async () => { throw new Error('Private connection error'); };
  assert.equal((await POST(makeRequest())).status, 502);
});
