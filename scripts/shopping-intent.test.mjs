import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolveLocationRoute} from '../src/data/usCitiesData.js';
import {getPageIntroduction} from '../src/data/pageIntroductions.js';
import {getPageMetadata, getPageSchema} from '../src/services/seoMetadata.js';
import {getLongTailGuide} from '../src/data/longTailPageGuides.js';
import {getLocalGuide} from '../src/data/localGuides.js';
import {getComparisonGuide} from '../src/data/comparisonGuides.js';
import middleware from '../middleware.js';

const targets = ['/internet/tx/houston/77033', ...['frontier-vs-spectrum', 'earthlink-vs-att', 'cox-vs-att', 'spectrum-vs-att'].map(id => `/compare/${id}`), '/internet/tx/dallas/75201'];
const escape = value => value.replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const inlineScripts = html => [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)].filter(m => !m[1].includes('src=') && !m[1].includes('ld+json')).map(m => m[0]);

test('reviewed shopping intent is present before JavaScript with matching metadata and unchanged tracking', () => {
  const template = readFileSync('dist/app.html', 'utf8');
  for (const path of targets) {
    const route = resolveLocationRoute(path);
    const html = readFileSync(`dist${path}/index.html`, 'utf8');
    const intro = getPageIntroduction(route);
    const meta = getPageMetadata(route);
    const guide = getComparisonGuide(route) || getLongTailGuide(route);
    assert(html.includes(`<h1>${escape(intro.headline)}</h1>`), path);
    assert(html.includes(`<p>${escape(intro.summary)}</p>`), path);
    assert(html.indexOf(escape(intro.summary)) < html.indexOf('id="internet-plans"'), path);
    assert(html.includes(`<title>${escape(meta.title)}</title>`), path);
    assert(html.includes(`<meta name="description" content="${escape(meta.description)}"`), path);
    assert(html.includes(`<link rel="canonical" href="https://www.hometechdealer.com${path}"`), path);
    assert(html.includes(escape(guide.advice)), path);
    assert(guide.questions.every(q => html.includes(escape(q))), path);
    const schema = JSON.parse(html.match(/<script id="pseo-jsonld" type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    assert.deepEqual(schema, getPageSchema(route));
    assert.deepEqual(inlineScripts(html), inlineScripts(template), path);
    assert(!html.includes('<iframe'), `Widget bootstrapping changed: ${path}`);
  }
});

test('Houston remains discoverable at its existing canonical destination and retains its local resource', () => {
  const route = resolveLocationRoute(targets[0]);
  const guide = getLongTailGuide(route);
  const local = getLocalGuide('Houston', 'TX');
  assert(guide.advice.includes(local.advice));
  assert.deepEqual(guide.resource, local.resource);
  assert(guide.advice.split(/\s+/).length <= 230);
  assert(readFileSync('dist/internet/tx/houston/index.html', 'utf8').includes('href="/internet/tx/houston/77033"'));
  const response = middleware(new Request('https://www.hometechdealer.com/internet/us/houston/77033?gclid=preserved', {headers:{'x-vercel-ip-country':'US'}}));
  assert.equal(response.status, 308);
  assert.equal(response.headers.get('location'), 'https://www.hometechdealer.com/internet/tx/houston/77033?gclid=preserved');
});

test('local headings precede the widget and help controls stay out of snippets', () => {
  for (const [path, place] of [['brownsville/78522','Brownsville, TX 78522'], ['el-paso/79904','El Paso, TX 79904']]) {
    const route = resolveLocationRoute('/internet/tx/' + path);
    const html = readFileSync('dist/internet/tx/' + path + '/index.html', 'utf8');
    const heading = getPageIntroduction(route).headline;
    assert.equal(heading, 'Internet providers in ' + place);
    assert(html.split('<section id="internet-plans">')[0].includes('<h1>' + heading + '</h1>'));
    assert(html.includes('<div data-nosnippet><p>Use the Allconnect'));
  }
  assert(readFileSync('src/components/CarrierLookupWidget.jsx', 'utf8').includes('className="carrier-lookup-retry" data-nosnippet=""'));
});

test('the new introductions do not leak to other ZIPs, comparison pages, homepage or PPC', () => {
  for (const path of ['/', '/internet/local', '/internet/tx/houston/77031', '/internet/tx/houston/77002', '/internet/tx/houston', '/internet/tx/dallas/75202', '/compare/starlink-vs-viasat', '/compare/optimum-vs-verizon']) {
    assert.equal(getPageIntroduction(resolveLocationRoute(path)).headline, 'Find internet that fits your home and budget.', path);
  }
  const source = readFileSync('src/components/WidgetExperience.jsx', 'utf8');
  assert(source.includes('const introduction = getPageIntroduction(routeData);'));
  assert(source.includes('<h1>{introduction.headline}</h1>'));
  assert(source.includes('{introduction.summary}</p>'));
});

test('Dallas package guidance retains its local resource and stays distinct from adjacent Dallas pages', () => {
  const guide = getLongTailGuide(resolveLocationRoute('/internet/tx/dallas/75201'));
  const local = getLocalGuide('Dallas', 'TX');
  assert(guide.advice.includes(local.advice));
  assert.deepEqual(guide.resource, local.resource);
  assert.equal(guide.questions.length, 3);
  assert(guide.advice.split(/\s+/).length <= 230);
  assert(guide.advice.includes('The tool above compares internet plans; confirm TV packages and channel availability with the selected provider.'));
  for (const path of ['/internet/tx/dallas/75204', '/internet/tx/dallas/75202', '/internet/tx/dallas']) {
    assert.notEqual(getPageIntroduction(resolveLocationRoute(path)).headline, getPageIntroduction(resolveLocationRoute('/internet/tx/dallas/75201')).headline);
  }
});
