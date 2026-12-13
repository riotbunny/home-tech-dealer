import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {COMPARISON_CONTEXT_LINKS, getComparisonGuide} from '../src/data/comparisonGuides.js';
import {POPULAR_COMPARISONS, resolveLocationRoute} from '../src/data/usCitiesData.js';

const published = new Set(readdirSync('public').filter(f => /^sitemap-.+\.xml$/.test(f)).flatMap(f => [...readFileSync(`public/${f}`, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname)));
const escape = value => value.replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

test('contextual comparisons use published canonical destinations sharing a provider', () => {
  let count = 0;
  const incoming = new Set();
  for (const [id, parts] of Object.entries(COMPARISON_CONTEXT_LINKS)) {
    const source = POPULAR_COMPARISONS.find(c => c.id === id);
    assert(source);
    const links = parts.filter(part => typeof part !== 'string');
    assert(links.length >= 1 && links.length <= 2);
    assert.equal(new Set(links.map(link => link.href)).size, links.length);
    for (const {href, label} of links) {
      assert(published.has(href), href);
      assert.notEqual(href, `/compare/${id}`);
      assert.equal(resolveLocationRoute(href).canonicalPath, href);
      const target = POPULAR_COMPARISONS.find(c => `/compare/${c.id}` === href);
      assert(target && [source.carrierA, source.carrierB].some(c => [target.carrierA, target.carrierB].includes(c)));
      assert(label.length > 10 && label.length < 80);
      incoming.add(href);
      count++;
    }
  }
  assert.equal(count, 10);
  for (const id of Object.keys(COMPARISON_CONTEXT_LINKS)) assert(incoming.has(`/compare/${id}`), `No contextual incoming link: ${id}`);
});

test('new links are in the buying paragraph before JavaScript, not hidden in a footer', () => {
  for (const id of Object.keys(COMPARISON_CONTEXT_LINKS)) {
    const guide = getComparisonGuide(resolveLocationRoute(`/compare/${id}`));
    const html = readFileSync(`dist/compare/${id}/index.html`, 'utf8');
    const paragraph = [...html.matchAll(/<p>([\s\S]*?)<\/p>/g)].map(m => m[1]).find(p => p.includes(escape(guide.advice)));
    assert(paragraph, id);
    for (const part of guide.contextualLinks) {
      assert(paragraph.includes(typeof part === 'string' ? escape(part) : `<a class="underline" href="${part.href}">${escape(part.label)}</a>`), id);
    }
  }
});

test('links do not leak to city, provider, PPC or unrelated satellite routes', () => {
  for (const path of ['/internet/local', '/internet/tx/houston/77031', '/providers/att']) assert.equal(getComparisonGuide(resolveLocationRoute(path)), null);
  assert.deepEqual(getComparisonGuide(resolveLocationRoute('/compare/starlink-vs-viasat')).contextualLinks, []);
});
