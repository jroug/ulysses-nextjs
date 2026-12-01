import { test } from 'node:test';
import assert from 'node:assert/strict';
import { redirectTarget } from '../lib/redirects.ts';
const rule = (source, destination, status = 301, enabled = true) => ({ source, destination, status, enabled });
const lookup = (rules, path = '/old/?utm_source=test') => redirectTarget({ redirects: rules }, new URL(path, 'https://example.com'));
test('matches trailing slashes and preserves query parameters', () => {
  const result = lookup([rule('/old', '/new/')]);
  assert.equal(result.url.href, 'https://example.com/new/?utm_source=test');
  assert.equal(result.status, 301);
});
test('external temporary destination can override the query', () => {
  const result = lookup([rule('/old', 'https://other.example/new?q=1', 302)]);
  assert.equal(result.url.href, 'https://other.example/new?q=1');
  assert.equal(result.status, 302);
});
test('disabled, unmatched and invalid rules do not redirect', () => {
  for (const rules of [[rule('/old', '/new', 301, false)], [rule('/other', '/new')], [rule('/old', '//evil.example')], [rule('/old', 'javascript:alert(1)')]]) assert.equal(lookup(rules), null);
  assert.equal(redirectTarget(null, new URL('https://example.com')), null);
});
test('rejects direct, chained and absolute same-origin loops', () => {
  for (const rules of [[rule('/old', '/old/')], [rule('/old', '/new'), rule('/new', '/old')], [rule('/old', 'https://example.com/old')]]) assert.equal(lookup(rules), null);
});
