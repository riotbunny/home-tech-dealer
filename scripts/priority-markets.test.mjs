import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { LOCAL_GUIDES, getLocalGuide } from '../src/data/localGuides.js';
import { PRIORITY_MARKET_GUIDES } from '../src/data/priorityMarketGuides.js';
import { resolveLocationRoute } from '../src/data/usCitiesData.js';
import { getLongTailGuide } from '../src/data/longTailPageGuides.js';

const selection = JSON.parse(readFileSync('seo/priorityMarkets.json', 'utf8'));
const published = new Set(readdirSync('public').filter(f => /^sitemap-.+\.xml$/.test(f))
  .flatMap(f => [...readFileSync(`public/${f}`, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(([, value]) => new URL(value).pathname)));
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

test('all 100 selected markets resolve from existing published pages, without expanding the legacy route seed', () => {
  assert.equal(selection.markets.length, 100);
  assert.deepEqual(Object.keys(PRIORITY_MARKET_GUIDES).sort(), selection.markets.map(m => m.key).sort());
  assert.deepEqual(Object.keys(LOCAL_GUIDES).sort(), [
    'tx/houston', 'ky/louisville', 'nc/pleasant-hill', 'ny/new-york', 'oh/columbus',
    'ca/san-jose', 'fl/miami', 'ga/atlanta', 'tn/lafayette', 'va/iron-gate'
  ].sort());
  for (const market of selection.markets) {
    assert(market.canonicalPaths.length > 0, market.key);
    for (const path of market.canonicalPaths) {
      assert(published.has(path), `New URL introduced: ${path}`);
      const location = resolveLocationRoute(path);
      const guide = getLocalGuide(location.cityName, location.state);
      assert.equal(guide, PRIORITY_MARKET_GUIDES[market.key], path);
      assert.equal(guide.state, location.state, path);
    }
  }
});

test('city/state isolation and neutral fallbacks do not leak priority-city copy', () => {
  assert.equal(getLocalGuide('Chandler', 'AZ')?.city, 'Chandler');
  assert.equal(getLocalGuide('Changler', 'AZ'), null);
  assert.equal(getLocalGuide('Lafayette', 'LA'), null);
  assert.equal(getLocalGuide('Lafayette', 'TN')?.state, 'TN');
  assert.equal(getLocalGuide('Your Area', 'USA'), null);
  assert.equal(getLocalGuide('', ''), null);
  assert.equal(getLocalGuide('San Juan', 'PR')?.state, 'PR');
});

test('verified markets have attributable resources and other markets stay concise', () => {
  let sourced = 0;
  for (const market of selection.markets) {
    const guide = PRIORITY_MARKET_GUIDES[market.key];
    if (market.contentTier === 'verified-local') {
      assert.equal(market.contentTier, 'verified-local');
      assert(guide.resource?.label, market.key);
      assert.equal(new URL(guide.resource.url).protocol, 'https:', market.key);
      assert(selection.localSources.some(source => source.markets.includes(market.key)
        && source.url === guide.resource.url && source.checkedAt === (market.contentReviewedAt || selection.reviewedAt)), market.key);
      sourced++;
    } else {
      assert.equal(market.contentTier, 'concise');
      assert(!guide.resource, market.key);
      assert(guide.advice.split(/\s+/).length <= 55, `Advice too long: ${market.key}`);
    }
  }
  assert.equal(sourced, 26);
  assert(selection.markets.filter(m => m.rank <= 25).every(m => m.contentTier === 'verified-local'));
  const review = JSON.parse(readFileSync('seo/crawledMarketReview.json', 'utf8'));
  assert.equal(review.selection.reduce((sum, m) => sum + m.impressions, 0), 5352);
  for (const market of review.selection) {
    assert(published.has(market.path), market.path);
    assert.equal(market.path.split('/').slice(2, 4).join('/'), market.key);
    assert.equal(selection.markets.find(m => m.key === market.key)?.contentReviewedAt, review.reviewedAt);
  }
  assert(PRIORITY_MARKET_GUIDES['ny/new-york'].advice.includes('eligible NYCHA developments'));
  assert(PRIORITY_MARKET_GUIDES['tx/austin'].advice.includes('not a current provider coverage list or enrollment program'));
  // Prevent a retired benefit or a closed-enrollment program from becoming a signup promise.
  assert(PRIORITY_MARKET_GUIDES['il/chicago'].advice.includes('not accepting new families'));
  assert(PRIORITY_MARKET_GUIDES['oh/columbus'].advice.includes('Affordable Connectivity Program has ended'));
});

test('every selected guide and its questions appear in initial HTML on its existing published routes', () => {
  const normalized = new Set();
  let checked = 0;
  for (const market of selection.markets) {
    const guide = PRIORITY_MARKET_GUIDES[market.key];
    assert.equal(guide.questions.length, 3, market.key);
    assert.equal(new Set(guide.questions).size, 3, market.key);
    // Catch accidental city-name-only duplicate paragraphs.
    const text = guide.advice.replaceAll(guide.city, '[city]').replaceAll(guide.state, '[state]');
    assert(!normalized.has(text), `Duplicate advice: ${market.key}`);
    normalized.add(text);
    const marketPaths = [...published].filter(path => path.split('/').slice(2, 4).join('/') === market.key);
    for (const path of marketPaths) {
      const effectiveGuide = getLongTailGuide(resolveLocationRoute(path)) || guide;
      const html = readFileSync(`dist${path}/index.html`, 'utf8');
      for (const value of [effectiveGuide.focus, effectiveGuide.advice, ...effectiveGuide.questions]) {
        assert(html.includes(escape(value)), `Missing content before JavaScript: ${path}`);
      }
      if (effectiveGuide.resource) {
        assert(html.includes(`href="${escape(effectiveGuide.resource.url)}" target="_blank" rel="noopener noreferrer">${escape(effectiveGuide.resource.label)}</a>`),
          `Missing attributed resource before JavaScript: ${path}`);
      }
      checked++;
    }
  }
  assert.equal(checked, 4173, `Unexpected selected-market sitemap coverage: ${checked}`);
});
