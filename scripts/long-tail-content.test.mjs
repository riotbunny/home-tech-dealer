import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {LONG_TAIL_PAGE_PATHS} from '../src/data/longTailPagePaths.js';
import {LONG_TAIL_MARKET_NOTES} from '../src/data/longTailMarketNotes.js';
import {getLongTailGuide, LONG_TAIL_TOPICS} from '../src/data/longTailPageGuides.js';
import {getLocalGuide} from '../src/data/localGuides.js';
import {resolveLocationRoute} from '../src/data/usCitiesData.js';
import {getPageMetadata, getPageSchema} from '../src/services/seoMetadata.js';

const published=new Set(readdirSync('public').filter(f=>/^sitemap-.+\.xml$/.test(f)).flatMap(f=>[...readFileSync(`public/${f}`,'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname)));
const escape=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

test('original long-tail batch preserves its 137 reviewed existing pages and 115 markets',()=>{
  assert.equal(LONG_TAIL_PAGE_PATHS.length,137);
  assert.equal(new Set(LONG_TAIL_PAGE_PATHS).size,137);
  assert.equal(Object.keys(LONG_TAIL_MARKET_NOTES).length,115);
  const normalized=new Set();
  for(const [key,note] of Object.entries(LONG_TAIL_MARKET_NOTES)){
    assert.equal(note.length,5,key);
    assert.equal(new Set(note.slice(2)).size,3,key);
    assert(note.slice(2).every(topic=>LONG_TAIL_TOPICS[topic]),key);
    // Detect city-name-only substitutions across different market notes.
    const city=key.split('/')[1].replaceAll('-',' ');
    const text=note[1].toLowerCase().replaceAll(city,'[city]').replaceAll(key.split('/')[0],'[state]');
    assert(!normalized.has(text),`City-name-only duplicate: ${key}`);
    normalized.add(text);
  }
  for(const path of LONG_TAIL_PAGE_PATHS){
    assert(published.has(path),`New route introduced: ${path}`);
    const route=resolveLocationRoute(path);
    assert.equal(route.canonicalPath,path);
    const guide=getLongTailGuide(route);
    assert(guide,path);
    assert.equal(guide.questions.length,3,path);
    assert.equal(new Set(guide.questions).size,3,path);
    assert(guide.advice.split(/\s+/).length<=230,`Overlong guide: ${path}`);
    const previous=getLocalGuide(route.cityName,route.state);
    if(previous?.resource){
      assert(guide.advice.includes(previous.advice),`Lost sourced local context: ${path}`);
      assert.deepEqual(guide.resource,previous.resource);
    }
  }
});

test('long-tail guides do not leak into unrelated pages, stale routes or comparison/PPC funnels',()=>{
  for(const path of ['/internet/local','/internet/ak/north-pole/99705','/internet/nc/bethel','/compare/verizon-vs-tmobile','/providers/att'])assert.equal(getLongTailGuide(resolveLocationRoute(path)),null,path);
  const route=resolveLocationRoute('/internet/tx/houston/77031');
  for(const patch of [{state:'NC'},{cityName:'Dallas'},{zip:'77002'},{routeType:'compare'}])assert.equal(getLongTailGuide({...route,...patch}),null);
  const chicago=getLongTailGuide(resolveLocationRoute('/internet/il/chicago/60605'));
  assert(chicago.focus.includes('router'));
  const vegas=getLongTailGuide(resolveLocationRoute('/internet/nv/las-vegas/89142'));
  assert(vegas.focus.includes('5G'));
});

test('all 137 guides ship in initial HTML with unchanged metadata, schema, tracking and widget bootstrapping',()=>{
  const template=readFileSync('dist/app.html','utf8');
  const tag=html=>html.match(/<!-- Google tag[\s\S]*?<\/script>\s*<script>[\s\S]*?<\/script>/)?.[0];
  assert(tag(template));
  for(const path of LONG_TAIL_PAGE_PATHS){
    const route=resolveLocationRoute(path);
    const guide=getLongTailGuide(route);
    const html=readFileSync(`dist${path}/index.html`,'utf8');
    const meta=getPageMetadata(route);
    for(const value of [guide.focus,guide.advice,...guide.questions,guide.resource.url])assert(html.includes(escape(value)),`Missing before JavaScript: ${path}`);
    assert(html.includes(`<title>${escape(meta.title)}</title>`),path);
    assert(html.includes(`<link rel="canonical" href="${meta.canonical}"`),path);
    const schema=JSON.parse(html.match(/<script id="pseo-jsonld" type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    assert.deepEqual(schema,getPageSchema(route));
    assert.equal(tag(html),tag(template),`Tracking changed on ${path}`);
    assert(!html.includes('<iframe'),`Widget initialization changed on ${path}`);
  }
});
