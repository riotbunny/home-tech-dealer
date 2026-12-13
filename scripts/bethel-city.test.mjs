import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolveLocationRoute} from '../src/data/usCitiesData.js';
import {getPageMetadata, getPageSchema} from '../src/services/seoMetadata.js';
import middleware from '../middleware.js';

const origin='https://www.hometechdealer.com';
const city='/internet/nc/bethel';
const zip=`${city}/27812`;
const escape=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

test('Bethel city and ZIP have distinct initial HTML, metadata and matching client canonicals',()=>{
  const template=readFileSync('dist/app.html','utf8');
  const tag=html=>html.match(/<!-- Google tag[\s\S]*?<\/script>\s*<script>[\s\S]*?<\/script>/)?.[0];
  assert(tag(template));
  for(const path of [city,zip]){
    const route=resolveLocationRoute(path,new URLSearchParams('city=Houston&state=TX&zip=77002'));
    assert.equal(route.cityName,'Bethel');
    assert.equal(route.state,'NC');
    assert.equal(route.zip,path===city?'':'27812');
    const meta=getPageMetadata(route);
    assert.equal(meta.canonical,origin+path);
    const html=readFileSync(`dist${path}/index.html`,'utf8');
    assert.equal((html.match(/rel="canonical"/g)||[]).length,1);
    assert(html.includes(`<link rel="canonical" href="${origin}${path}"`));
    assert(html.includes(`<title>${escape(meta.title)}</title>`));
    assert(html.includes(`<meta name="description" content="${escape(meta.description)}"`));
    assert(html.includes(`Internet ordering guide for Bethel, NC${path===city?'':' 27812'}`));
    assert(html.includes('id="internet-plans"'));
    assert(!html.includes('/bethel/55555'));
    const schema=JSON.parse(html.match(/<script id="pseo-jsonld" type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    assert.deepEqual(schema,getPageSchema(route));
    assert.equal(tag(html),tag(template),'Tracking must remain byte-for-byte identical');
    assert.equal(middleware(new Request(origin+path,{headers:{'x-vercel-ip-country':'US'}})),undefined);
  }
});

test('historical wrong-state ZIP redirects to Bethel city and preserves campaign parameters',()=>{
  const suffix='?gclid=verification&utm_source=google';
  const response=middleware(new Request(`${origin}${city}/55555${suffix}`,{headers:{'x-vercel-ip-country':'US'}}));
  assert.equal(response.status,308);
  assert.equal(response.headers.get('location'),`${origin}${city}${suffix}`);
  // 55555 is valid for a different published market; do not remove it globally.
  assert.equal(resolveLocationRoute('/internet/mn/young-america/55555').canonicalPath,'/internet/mn/young-america/55555');
});
