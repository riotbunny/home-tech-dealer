import test from 'node:test';
import assert from 'node:assert/strict';
import middleware from '../middleware.js';
import { facebookLink } from './facebook-links.mjs';

test('short Facebook link retains the exact six-carrier post attribution', async () => {
  for (const path of ['/fb6', '/fb6/', '/fb6?utm_content=overridden&next=https://example.com']) {
    const response = middleware(new Request('https://www.hometechdealer.com' + path));
    assert.equal(response.status, 302);
    assert.equal(response.headers.get('location'), facebookLink({ post: 'six-carriers-20261221', placement: 'page' }));
    assert.equal(response.headers.get('x-robots-tag'), 'noindex, follow');
    assert.equal(await response.text(), '');
  }
  const head = middleware(new Request('https://www.hometechdealer.com/fb6', { method: 'HEAD' }));
  assert.equal(await head.text(), '');
  assert.equal(middleware(new Request('https://www.hometechdealer.com/fb6-other')).status, 404);
});
