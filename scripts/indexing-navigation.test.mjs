import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {buildMarketDirectories} from '../src/services/marketDirectory.js';
import territoryLinks from '../seo/territoryLinks.json' with {type:'json'};

const paths=readdirSync('public').filter(f=>/^sitemap-.+\.xml$/.test(f)).flatMap(f=>[...readFileSync(`public/${f}`,'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname));
const known=new Set(paths);

test('published location directories do not manufacture destination URLs',()=>{
  const dirs=buildMarketDirectories(paths);
  const linked=new Set();
  for(const [state,cities] of Object.entries(dirs)){
    assert.deepEqual(JSON.parse(readFileSync(`dist/market-directory/${state}.json`,'utf8')),cities);
    for(const city of cities)for(const path of [city.path,...city.zips.map(z=>z.path)].filter(Boolean)){
      assert(known.has(path),path);linked.add(path);
    }
  }
  for(const path of paths.filter(p=>/^\/internet\/[a-z]{2}\//.test(p)))assert(linked.has(path),path);
  assert(territoryLinks.every(link=>known.has(link.path)));
});

test('every sitemap destination is reachable from home through initial HTML anchors',()=>{
  const edges=new Map();
  for(const path of paths){
    const html=readFileSync(path==='/'?'dist/index.html':`dist${path}/index.html`,'utf8');
    const links=new Set();
    for(const [,href] of html.matchAll(/<a\b[^>]*href="([^"]+)"/g)){
      const url=new URL(href,'https://www.hometechdealer.com'+path);
      if(url.origin==='https://www.hometechdealer.com'&&known.has(url.pathname))links.add(url.pathname);
    }
    edges.set(path,links);
  }
  const distance=new Map([['/',0]]),queue=['/'];
  for(let i=0;i<queue.length;i++)for(const to of edges.get(queue[i])||[]){if(!distance.has(to)){distance.set(to,distance.get(queue[i])+1);queue.push(to);}}
  assert.equal(distance.size,paths.length,`Unreachable: ${paths.filter(p=>!distance.has(p)).slice(0,12).join(', ')}`);
  assert(Math.max(...distance.values())<=3);
  for(const sample of ['/internet/ak/north-pole/99705','/internet/va/manassas/20109','/internet/pa/loyalhanna/15661'])assert(distance.get(sample)<=2,sample);
});

test('directory links are user-accessible and do not expose fake serviceability claims',()=>{
  const state=readFileSync('dist/internet/ak/index.html','utf8');
  assert(state.includes('Browse published city and ZIP guides for Alaska'));
  assert(state.includes('href="/internet/ak/north-pole/99705"'));
  assert(state.includes('<details class="mt-4">'));
  assert(!state.includes('display:none'));
  const zip=readFileSync('dist/internet/ak/north-pole/99705/index.html','utf8');
  assert(zip.includes('Browse published ZIP guides for North Pole'));
  assert(!zip.includes('/internet/tx/houston/77031'));
});
