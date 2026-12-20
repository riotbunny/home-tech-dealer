import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import middleware from '../middleware.js';
import {resolveLocationRoute, POPULAR_COMPARISONS, POPULAR_CARRIER_HUBS} from '../src/data/usCitiesData.js';
import {getComparisonGuide} from '../src/data/comparisonGuides.js';
import {getPageMetadata} from '../src/services/seoMetadata.js';
const req = (path, method = 'GET') => new Request(`https://www.hometechdealer.com${path}`, {method,headers:{'x-vercel-ip-country':'US'}});
const escape = value => value.replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));

test('all published destinations remain available; invalid pages return real 404s', async () => {
  let count = 0;
  for (const file of readdirSync('public').filter(x=>/^sitemap-.+\.xml$/.test(x))) {
    for (const [,url] of readFileSync(`public/${file}`,'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)) {
      assert.equal(middleware(req(new URL(url).pathname)),undefined,url); count++;
    }
  }
  assert.equal(count,42359);
  for (const path of ['/seo-audit-nonexistent-page','/internet/tx/not-a-city/55555','/compare/fake-vs-fake','/providers/fake','/bad/index.html']) {
    assert.equal(middleware(req(path)).status,404,path);
    assert.equal(middleware(req(path)).headers.get('x-robots-tag'),'noindex, follow');
    assert.equal(await middleware(req(path,'HEAD')).text(),'');
  }
  for (const path of ['/internet/local','/terms','/privacy','/disclaimers','/assets/example.js','/carrier-widget.html','/providers/frontier']) assert.equal(middleware(req(path)),undefined,path);
  for (const [legacy,canonical] of [['/internet/us/chicago-us','/internet/il/chicago'],['/internet/us/silver-plume-us-us','/internet/co/silver-plume']]) {
    const response=middleware(req(`${legacy}?gclid=preserved`));
    assert.equal(response.status,308);
    assert.equal(response.headers.get('location'),`https://www.hometechdealer.com${canonical}?gclid=preserved`);
  }
});

test('comparison intent and canonical survive initial HTML and client resolution', () => {
  for (const comparison of POPULAR_COMPARISONS) {
    const path=`/compare/${comparison.id}`;
    const route=resolveLocationRoute(path);
    const guide=getComparisonGuide(route);
    assert.equal(route.canonicalPath,path);
    assert(guide && guide.questions.length===4,path);
    assert(guide.sources.length>=2 && guide.sources.every(s=>s.url.startsWith('https://')));
    const html=readFileSync(`dist${path}/index.html`,'utf8');
    assert(html.includes(escape(guide.title)),path);
    assert(html.includes(escape(guide.advice)),path);
    assert(guide.questions.every(q=>html.includes(escape(q))),path);
    assert(guide.sources.every(s=>html.includes(s.url)),path);
    assert(html.includes(`href="https://www.hometechdealer.com${path}"`));
    assert(html.includes(escape(getPageMetadata(route).title)));
    assert(!html.includes('USA Nationwide, USA'));
    assert(!html.includes('aggregateRating'));
  }
});

test('existing national provider pages have initial metadata rather than generic fallback', () => {
  for (const provider of POPULAR_CARRIER_HUBS) {
    const path=`/providers/${provider.carrierId}`;
    const html=readFileSync(`dist${path}/index.html`,'utf8');
    assert(html.includes(`href="https://www.hometechdealer.com${path}"`));
    assert(!html.includes('Your Area, USA'));
  }
});
