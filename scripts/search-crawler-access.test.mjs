import test from 'node:test';
import assert from 'node:assert/strict';
import ipaddr from 'ipaddr.js';
import { handleRequest } from '../middleware.js';
import snapshot from '../seo/searchCrawlerRanges.json' with { type: 'json' };
import { CRAWLER_FEEDS, createSearchCrawlerVerifier, parseCrawlerRanges } from '../src/services/searchCrawlerAccess.js';

// The integration matrix uses the checked official ranges with a fresh fixture
// timestamp, so future test runs cannot depend on external network availability.
const integrationNow = Date.now();
const integrationVerifier = createSearchCrawlerVerifier({
  now: () => integrationNow,
  initial: { crawlers: Object.fromEntries(Object.entries(snapshot.crawlers).map(([name, record]) => [name, { ...record, checkedAt: new Date(integrationNow).toISOString() }])) },
  fetchImpl: () => { throw Error('Integration tests must not fetch external feeds'); }
});
const middleware = req => handleRequest(req, integrationVerifier);

const request = (agent, ip, { country = 'GB', path = '/', method = 'GET', extra = {} } = {}) => new Request('https://www.hometechdealer.com' + path, {
  method, headers: { 'user-agent': agent, 'x-vercel-ip-country': country, ...(ip ? { 'x-vercel-forwarded-for': ip } : {}), ...extra }
});

test('each official search/fetch agent can read existing pages/resources internationally from its own ranges', async () => {
  for (const name of Object.keys(CRAWLER_FEEDS)) {
    const ip = ipaddr.parseCIDR(snapshot.crawlers[name].prefixes[0].ipv4Prefix)[0].toString();
    for (const path of ['/', '/internet/tx/dallas/75201', '/compare/att-vs-comcast', '/robots.txt', '/sitemap.xml', '/hometechdealer-logo.png']) {
      assert.equal(await middleware(request(`${name}/1.0`, ip, { path })), undefined, name + path);
    }
    assert.equal(await middleware(request(`${name}/1.0`, ip, { method: 'HEAD' })), undefined);
    assert.equal((await middleware(request(`${name}/1.0`, ip, { method: 'POST' }))).status, 503);
    assert.equal((await middleware(request(`${name}/1.0`, ip, { path: '/api/private' }))).status, 503);
    assert.equal((await middleware(request(`${name}/1.0`, ip, { path: '/admin' }))).status, 404);
  }
});

test('ordinary visitor rules, traditional crawlers, and unverified claims keep their existing protections', async () => {
  assert.equal(middleware(request('Mozilla/5.0', '192.0.2.1', { country: 'US' })), undefined);
  assert.equal(middleware(request('Googlebot/2.1', '192.0.2.1')), undefined);
  assert.equal(middleware(request('bingbot/2.0', '192.0.2.1')), undefined);
  assert.equal((await middleware(request('Mozilla/5.0', '192.0.2.1'))).status, 503);
  for (const agent of ['OAI-SearchBot/1.4', 'ChatGPT-User/1.0', 'PerplexityBot/1.0', 'Perplexity-User/1.0', 'GPTBot/1.0']) {
    assert.equal((await middleware(request(agent, '192.0.2.1'))).status, 503, agent);
  }
  const good = snapshot.crawlers['OAI-SearchBot'].prefixes[0].ipv4Prefix.split('/')[0];
  assert.equal((await middleware(request('OAI-SearchBot/1.4', null, { extra: { 'x-forwarded-for': good, 'x-real-ip': good, 'x-vercel-bot-status': 'verified' } }))).status, 503);
  assert.equal((await middleware(request('OAI-SearchBot/1.4', `192.0.2.1, ${good}`))).status, 503);
});

const fixedTime = Date.parse('2026-12-22T00:00:00Z');
const initial = (age = 0, prefixes = [{ ipv4Prefix: '192.0.2.0/24' }, { ipv6Prefix: '2001:db8::/48' }]) => ({ crawlers: { 'OAI-SearchBot': { checkedAt: new Date(fixedTime - age).toISOString(), prefixes } } });

test('IPv4, IPv6, mapped IPv4 and prefix boundaries are checked without accepting malformed/client-chain IPs', async () => {
  const verify = createSearchCrawlerVerifier({ initial: initial(), now: () => fixedTime, fetchImpl: () => { throw Error('unexpected fetch'); } });
  for (const ip of ['192.0.2.0', '192.0.2.255', '::ffff:192.0.2.10', '2001:db8::5']) assert.equal(await verify(request('OAI-SearchBot/1.4', ip)), true, ip);
  for (const ip of ['192.0.3.0', '2001:db9::1', '192.0.2.1:80', '[2001:db8::1]', '2001:db8::1%eth0', '192.0.2.1,192.0.2.2', '3221225985', '192.000.2.1', 'garbage', '']) assert.equal(await verify(request('OAI-SearchBot/1.4', ip)), false, ip);
  assert.equal(await verify(request('PerplexityBot/1.0', '192.0.2.1')), false);
  assert.throws(() => parseCrawlerRanges({ prefixes: [{ ipv4Prefix: '0.0.0.0/0' }] }));
});

test('expired caches refresh only from the official source and coalesce simultaneous requests', async () => {
  let calls = 0;
  const verify = createSearchCrawlerVerifier({ initial: initial(7 * 3600000), now: () => fixedTime, fetchImpl: async (url, options) => {
    calls++;
    assert.equal(url, CRAWLER_FEEDS['OAI-SearchBot']);
    assert.equal(options.redirect, 'error');
    return new Response(JSON.stringify({ prefixes: [{ ipv4Prefix: '198.51.100.0/24' }] }));
  } });
  assert.deepEqual(await Promise.all(Array.from({ length: 10 }, () => verify(request('OAI-SearchBot/1.4', '198.51.100.1')))), Array(10).fill(true));
  assert.equal(calls, 1);
  assert.equal(await verify(request('OAI-SearchBot/1.4', '192.0.2.1')), false);
});

test('feed failures retain only recent verified ranges, back off and fail closed after seven days', async () => {
  for (const age of [7 * 3600000, 8 * 86400000]) {
    let calls = 0;
    const verify = createSearchCrawlerVerifier({ initial: initial(age), now: () => fixedTime, fetchImpl: () => { calls++; throw Error('offline'); } });
    assert.equal(await verify(request('OAI-SearchBot/1.4', '192.0.2.1')), age < 7 * 86400000);
    assert.equal(await verify(request('OAI-SearchBot/1.4', '203.0.113.1')), false);
    assert.equal(calls, 1);
  }
  const verify = createSearchCrawlerVerifier({ initial: initial(7 * 3600000), now: () => fixedTime, fetchImpl: async () => new Response(JSON.stringify({ prefixes: [{ ipv4Prefix: '0.0.0.0/0' }] })) });
  assert.equal(await verify(request('OAI-SearchBot/1.4', '203.0.113.1')), false);
});
