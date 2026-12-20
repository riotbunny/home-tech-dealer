import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { resolveLocationRoute } from '../src/data/usCitiesData.js';
import { getPageIntroduction } from '../src/data/pageIntroductions.js';
import { getPageMetadata } from '../src/services/seoMetadata.js';
import { featuredMarkets } from '../src/data/featuredMarkets.js';

test('featured ZIP links are available before JavaScript and use the same canonical paths', () => {
  const home = readFileSync('dist/index.html','utf8');
  assert.equal(new Set(featuredMarkets.map(m => m.path)).size, featuredMarkets.length);
  for (const {name,path} of featuredMarkets) {
    assert.equal(resolveLocationRoute(path).canonicalPath,path);
    assert(home.includes(`href="${path}">Internet in ${name}</a>`),path);
  }
});

test('every published ZIP keeps a distinct title with exactly its own five digits', () => {
  const seen = new Set();
  let leadingZeros = 0;
  for (const file of readdirSync('public').filter(f => /^sitemap-zips-.*\.xml$/.test(f))) {
    const xml = readFileSync('public/' + file, 'utf8');
    for (const [, url] of xml.matchAll(/<loc>(.*?)<\/loc>/g)) {
      const path = new URL(url).pathname;
      const zip = path.split('/').at(-1);
      const route = resolveLocationRoute(path);
      const { title, canonical } = getPageMetadata(route);
      assert.equal(canonical, url);
      assert.equal(route.zip, zip);
      assert.deepEqual(title.match(/\b\d{5}\b/g), [zip], path);
      assert(!seen.has(title), title);
      seen.add(title);
      if (zip.startsWith('0')) leadingZeros++;
    }
  }
  assert(leadingZeros > 0);
  console.log('Unique ZIP titles:', seen.size, 'including leading zeros:', leadingZeros);
});

test('local and comparison answers ship in initial HTML and match the React source', () => {
  for (const [path, intent, detail] of [
    ['/internet/id/boise/83703', /cable internet/i, 'compatible modem'],
    ['/internet/il/chicago', /fiber/i, 'fiber under fixed broadband'],
    ['/internet/il/chicago/60601', /apartment/i, 'telecom room'],
    ['/internet/pa/philadelphia/19107', /cable/i, 'cable outlet'],
    ['/internet/tn/nashville/37201', /TV and internet/i, '$45 per month'],
    ['/compare/verizon-vs-tmobile', /gaming/i, 'jitter'],
    ['/compare/att-vs-comcast', /Xfinity/i, '$720 in year one']
  ]) {
    const route = resolveLocationRoute(path);
    const html = readFileSync('dist' + path + '/index.html', 'utf8');
    const intro = getPageIntroduction(route);
    const escape = s => s.replaceAll('&', '&amp;');
    assert.match(intro.headline, intent);
    assert(html.includes('<h1>' + escape(intro.headline) + '</h1>'), path);
    assert(html.includes(escape(intro.summary)), path);
    assert(html.includes(detail), path);
    assert(html.includes('<title>' + escape(getPageMetadata(route).title) + '</title>'), path);
    assert(!html.includes('<iframe'), path);
  }
  assert.doesNotMatch(getPageMetadata(resolveLocationRoute('/internet/il/chicago')).title, /60601/);
});
