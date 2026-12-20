import test from 'node:test';
import assert from 'node:assert/strict';
import {dateSitemaps, revision} from './content-dates.mjs';
import {hasCityGuide} from '../src/services/marketDirectory.js';

const entry = path => '<loc>https://www.hometechdealer.com'+path+'</loc><lastmod>2026-01-01</lastmod>';
const maps = new Map([
  ['sitemap.xml',entry('/one.xml')+entry('/two.xml')],
  ['one.xml',entry('/test/00501')+entry('/test/00544')],
  ['two.xml',entry('/other')]
]);
const marks = new Map([['/test/00501','a'],['/test/00544','b'],['/other','c']]);

test('initial dates survive rebuilding and only one edited URL and its sitemap advance', () => {
  const seed = dateSitemaps(maps,marks,null,'2026-01-02');
  assert.deepEqual(seed.output,maps);
  const repeat = dateSitemaps(maps,marks,seed.history,'2026-01-03');
  assert.deepEqual(seed,repeat);
  const edited = new Map(marks).set('/test/00501','changed');
  const next = dateSitemaps(maps,edited,seed.history,'2026-01-04');
  assert.deepEqual(Object.keys(next.history).filter(k=>next.history[k][1]==='2026-01-04'),['/test/00501','/one.xml']);
  assert.deepEqual(dateSitemaps(maps,edited,next.history,'2026-01-05'),next);
  assert.throws(()=>dateSitemaps(maps,new Map(),null,'2026-01-05'));
});

test('copy, links, schema and metadata count, but layout and copyright changes do not', () => {
  const hash = (content,title='A',schema={}) => revision({title},schema,content);
  const page = '<main><a href="/a">Check fiber</a></main>';
  assert.equal(hash(page),hash(page.replace('<main>','<main class="large">')+'<footer>2027</footer>'));
  assert.notEqual(hash(page),hash(page.replace('fiber','cable')));
  assert.notEqual(hash(page),hash(page.replace('/a"','/b"')));
  assert.notEqual(hash(page),hash(page,'B'));
  assert.notEqual(hash(page),hash(page,'A',{name:'B'}));
});

test('ZIP breadcrumbs only link to standalone city guides', () => {
  assert(hasCityGuide('/internet/il/chicago'));
  assert(hasCityGuide('/internet/nc/bethel'));
  assert(!hasCityGuide('/internet/az/chandler'));
  assert(!hasCityGuide('/internet/ny/holtsville'));
});
