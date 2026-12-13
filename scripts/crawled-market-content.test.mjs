import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {getLocalGuide} from '../src/data/localGuides.js';
import {ADDITIONAL_MARKET_GUIDES} from '../src/data/additionalMarketGuides.js';
import {resolveLocationRoute} from '../src/data/usCitiesData.js';
import {getLongTailGuide} from '../src/data/longTailPageGuides.js';

const batch=JSON.parse(readFileSync('seo/crawledMarketBatch2.json','utf8'));
const published=readdirSync('public').filter(f=>/^sitemap-.+\.xml$/.test(f)).flatMap(f=>[...readFileSync(`public/${f}`,'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname));
const escape=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

test('second batch uses documented search demand and existing published destinations',()=>{
  assert.equal(batch.selection.length,4);
  assert.equal(batch.selection.reduce((sum,m)=>sum+m.impressions,0),226);
  for(const market of batch.selection){
    assert(published.includes(market.path),market.path);
    assert.equal(market.path.split('/').slice(2,4).join('/'),market.key);
    assert.equal(market.inspection,'Crawled - currently not indexed');
    const route=resolveLocationRoute(market.path);
    const guide=getLocalGuide(route.cityName,route.state);
    assert.equal(guide.state,route.state);
    assert(batch.sources.some(s=>s.key===market.key&&s.url===guide.resource.url));
  }
  assert.equal(getLocalGuide('Charleston','WV')?.state,'WV');
  assert.equal(getLocalGuide('Charles City','IA'),null);
  assert.equal(getLocalGuide('Your Area','USA'),null);
  assert.deepEqual(Object.keys(ADDITIONAL_MARKET_GUIDES).sort(),['fl/daytona-beach','sc/charleston','va/charles-city']);
});

test('all 94 existing batch destinations include sourced guidance before JavaScript',()=>{
  let count=0;
  for(const market of batch.selection){
    for(const path of published.filter(p=>p.split('/').slice(2,4).join('/')===market.key)){
      const route=resolveLocationRoute(path);
      const guide=getLongTailGuide(route)||getLocalGuide(route.cityName,route.state);
      const html=readFileSync(`dist${path}/index.html`,'utf8');
      for(const value of [guide.focus,guide.advice,...guide.questions,guide.resource.url])assert(html.includes(escape(value)),`${path}: ${value}`);
      assert.equal(guide.questions.length,3);
      count++;
    }
  }
  assert.equal(count,94);
  assert(getLocalGuide('Daytona Beach','FL').advice.includes('no hotspot renewals'));
  assert(getLocalGuide('Charles City','VA').advice.includes('within District Three'));
  assert(getLocalGuide('Tampa','FL').advice.includes('physical street address'));
});
