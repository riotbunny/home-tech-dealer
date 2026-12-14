import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {resolveLocationRoute} from '../src/data/usCitiesData.js';
import {getLocalGuide} from '../src/data/localGuides.js';
import {getLongTailGuide} from '../src/data/longTailPageGuides.js';
import {getPageMetadata, getPageSchema} from '../src/services/seoMetadata.js';

const addedGuides = ['/internet/tx/dallas/75204', '/internet/il/chicago/60601'];
const changedPages = [...addedGuides, '/internet/fl/miami/33134'];
const published = new Set(readdirSync('public').filter(f => /^sitemap-.+\.xml$/.test(f)).flatMap(f => [...readFileSync(`public/${f}`, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname)));
const escape = s => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

test('new buying advice stays on the two reviewed existing pages and preserves sourced guidance', () => {
  for (const path of addedGuides) {
    assert(published.has(path), path);
    const route = resolveLocationRoute(path);
    const guide = getLongTailGuide(route);
    const base = getLocalGuide(route.cityName, route.state);
    assert.equal(route.canonicalPath, path);
    assert(guide.advice.includes(base.advice), path);
    assert.deepEqual(guide.resource, base.resource);
    assert.equal(new Set(guide.questions).size, 3);
    assert(guide.advice.split(/\s+/).length <= 230);
    for (const patch of [{state:'AK'}, {cityName:'Your Area'}, {zip:'55555'}, {routeType:'provider'}]) assert.equal(getLongTailGuide({...route, ...patch}), null);
  }
  for (const path of ['/internet/tx/dallas/75205', '/internet/il/chicago/60602', '/internet/tx/dallas', '/internet/local', '/providers/att', '/compare/att-vs-comcast']) assert.equal(getLongTailGuide(resolveLocationRoute(path)), null, path);
});

test('reviewed titles, descriptions and useful content are present without JavaScript', () => {
  const template = readFileSync('dist/app.html', 'utf8');
  const inlineScripts = html => [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)].filter(m => !m[1].includes('src=') && !m[1].includes('ld+json')).map(m => m[0]);
  for (const path of changedPages) {
    const route = resolveLocationRoute(path);
    const meta = getPageMetadata(route);
    const guide = getLongTailGuide(route);
    const html = readFileSync(`dist${path}/index.html`, 'utf8');
    assert(html.includes(`<title>${escape(meta.title)}</title>`), path);
    assert(html.includes(`<meta name="description" content="${escape(meta.description)}"`), path);
    assert(html.includes(`<link rel="canonical" href="https://www.hometechdealer.com${path}"`), path);
    for (const value of [guide.focus, guide.advice, ...guide.questions, guide.resource.url]) assert(html.includes(escape(value)), path);
    const schema = JSON.parse(html.match(/<script id="pseo-jsonld" type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    assert.deepEqual(schema, getPageSchema(route));
    assert.deepEqual(inlineScripts(html), inlineScripts(template), `Inline tracking changed: ${path}`);
    assert(!html.includes('<iframe'), `Widget bootstrapping changed: ${path}`);
  }
});
