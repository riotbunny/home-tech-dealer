import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { canonicalInternetPath } from '../src/services/canonicalRoutes.js';
import { resolveLocationRoute, getNearbyCities } from '../src/data/usCitiesData.js';
import { getNearbyRadiusCities } from '../src/data/usCitiesRadiusData.js';
import { getPageMetadata, getPageSchema } from '../src/services/seoMetadata.js';

const postal = JSON.parse(readFileSync('seo/postalRoutes.json', 'utf8'));
test('missing locations never fall back to a named city', () => {
  assert.equal(resolveLocationRoute('/'), null);
  assert.equal(resolveLocationRoute('/providers/att').cityName, 'Your Area');
  assert.equal(resolveLocationRoute('/fiber-internet').cityName, 'Your Area');
  assert.deepEqual(getNearbyRadiusCities(null, null), []);
  assert.deepEqual(getNearbyRadiusCities(undefined, undefined), []);
  assert.deepEqual(getNearbyCities('', ''), []);
  assert(getNearbyCities('Seattle', 'WA').every(city => city.endsWith(', WA')));
});
test('city hubs never invent a ZIP and legacy city suffixes consolidate', () => {
  assert.equal(canonicalInternetPath('/internet/texas'), '/internet/tx');
  assert.equal(resolveLocationRoute('/internet/fl/miami/33101', new URLSearchParams('city=Houston&state=TX')).cityName, 'Miami');
  for (const path of ['/internet/tx/houston', '/internet/tx/houston-tx', '/internet/houston-tx']) {
    const route = resolveLocationRoute(path);
    assert.equal(route.cityName, 'Houston');
    assert.equal(route.zip, '');
    assert.equal(route.canonicalPath, '/internet/tx/houston');
  }
});
test('legacy US routes resolve by ZIP while valid state and ZIP links stay intact', () => {
  for (const [old, canonical] of [
    ['/internet/us/louisville/40214', '/internet/ky/louisville/40214'],
    ['/internet/us/houston/77033', '/internet/tx/houston/77033'],
    ['/internet/ny/new-york-ny/55555', '/internet/ny/new-york'],
    ['/internet/mn/young-america/55555', '/internet/mn/young-america/55555'],
    ['/internet/tx/brownsville/78520', '/internet/tx/brownsville/78520'],
    ['/internet/tx/naval-air-station/-jrb/76127', '/internet/tx/naval-air-station-jrb/76127'],
    ['/zip/77031', '/internet/tx/houston/77031']
  ]) assert.equal(canonicalInternetPath(old, postal), canonical);
});
test('schema describes the real organization, not invented reviews or local offices', () => {
  const route = resolveLocationRoute('/internet/tx/houston/77031');
  const schema = JSON.stringify(getPageSchema(route, '1(855)215-8469'));
  assert(!schema.includes('aggregateRating'));
  assert(!schema.includes('LocalBusiness'));
  assert(!schema.includes('FAQPage'));
  assert(schema.includes('Organization'));
  assert.equal(getPageMetadata(route).canonical, 'https://www.hometechdealer.com/internet/tx/houston/77031');
});
test('middleware preserves ad parameters and does not affect PPC or legal routes', async () => {
  const { default: middleware } = await import('../middleware.js');
  const response = middleware(new Request('https://www.hometechdealer.com/internet/us/houston/77033?gclid=test&utm_source=google', { headers: { 'x-vercel-ip-country': 'US' } }));
  assert.equal(response.status, 308);
  assert.equal(response.headers.get('location'), 'https://www.hometechdealer.com/internet/tx/houston/77033?gclid=test&utm_source=google');
  for (const path of ['/internet/local', '/terms', '/privacy', '/disclaimers', '/assets/example.js']) {
    assert.equal(middleware(new Request(`https://www.hometechdealer.com${path}`, { headers: { 'x-vercel-ip-country': 'US' } })), undefined);
  }
});
test('priority pages ship real HTML titles, canonicals and useful text before JavaScript', () => {
  assert(!readFileSync('dist/app.html', 'utf8').includes('rel="canonical"'), 'The SPA fallback must not assign the homepage canonical to deep routes');
  for (const path of ['internet/tx/houston/77031', 'internet/la', 'internet/ky/louisville/40214']) {
    const html = readFileSync(`dist/${path}/index.html`, 'utf8');
    assert(html.includes(`href="https://www.hometechdealer.com/${path}"`));
    assert(html.includes('Find internet that fits your home and budget.'));
    assert(html.includes('Check options for your address, compare prices and speeds, and sign up online.'));
    assert(html.includes('FCC National Broadband Map'));
    assert(!html.includes('aggregateRating'));
    assert(html.includes('AW-16641283046'));
    assert(html.includes('GfRBCLbLgZAdEOanl_89'));
    assert(!html.includes('6a55CPnRiJAdEOanl_89'));
  }
});


test('every published sitemap destination has local SEO in initial HTML, without JavaScript', () => {
  const template = readFileSync('dist/app.html', 'utf8');
  const googleTag = value => value.match(/<!-- Google tag[\s\S]*?<\/script>\s*<script>[\s\S]*?<\/script>/)?.[0];
  assert(googleTag(template), 'Missing tracking template');
  let checked = 0;
  for (const file of readdirSync('public').filter(name => /^sitemap-.+\.xml$/.test(name))) {
    for (const [, destination] of readFileSync(`public/${file}`, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)) {
      const url = new URL(destination);
      const data = url.pathname === '/' ? null : resolveLocationRoute(url.pathname);
      const meta = getPageMetadata(data);
      const html = readFileSync(url.pathname === '/' ? 'dist/index.html' : `dist${url.pathname}/index.html`, 'utf8');
      const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
      assert(html.includes(`<title>${escape(meta.title)}</title>`), destination);
      assert(html.includes(`<meta name="description" content="${escape(meta.description)}"`), destination);
      assert(html.includes(`<link rel="canonical" href="${destination}"`), destination);
      const schema = html.match(/<script id="pseo-jsonld" type="application\/ld\+json">([\s\S]*?)<\/script>/);
      assert(schema, destination);
      assert.deepEqual(JSON.parse(schema[1]), getPageSchema(data), destination);
      assert(html.includes(data?.routeType === 'compare' ? 'internet buying guide' : 'Internet ordering guide for '), destination);
      if (data?.routeType === 'city') {
        assert(html.includes(escape(`${data.cityName}, ${data.state}${data.zip ? ` ${data.zip}` : ''}`)), destination);
      }
      assert.equal(googleTag(html), googleTag(template), `Tracking differs on ${destination}`);
      assert(!html.includes('<iframe'), `Widget should initialize only in the React view: ${destination}`);
      checked++;
    }
  }
  assert(checked > 40000, `Unexpectedly small sitemap coverage: ${checked}`);
});
