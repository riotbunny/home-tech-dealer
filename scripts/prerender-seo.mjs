import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { CURATED_CITIES, US_STATES, POPULAR_COMPARISONS, POPULAR_CARRIER_HUBS, createCitySlug, resolveLocationRoute } from '../src/data/usCitiesData.js';
import { LOCAL_GUIDES, getLocalGuide } from '../src/data/localGuides.js';
import { getPageMetadata, getPageSchema } from '../src/services/seoMetadata.js';
import { getComparisonGuide } from '../src/data/comparisonGuides.js';
import { buildMarketDirectories, directoryGroups, hasPublishedStateHub, extraCityHubs } from '../src/services/marketDirectory.js';
import { featuredMarkets } from '../src/data/featuredMarkets.js';
import territoryLinks from '../seo/territoryLinks.json' with {type:'json'};
import { getLongTailGuide } from '../src/data/longTailPageGuides.js';
import { getPageIntroduction } from '../src/data/pageIntroductions.js';
import { revision, writeDatedSitemaps } from './content-dates.mjs';

const base = await readFile('dist/index.html', 'utf8');
// Unrendered routes must not inherit the homepage's canonical annotation.
await writeFile('dist/app.html', base);
import { showQuotes } from '../src/data/quoteMath.js';
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const extraZipPages = ['/internet/tx/houston/77031', '/internet/tx/houston/77268', '/internet/ky/louisville/40214', '/internet/tx/houston/77033', '/internet/oh/columbus/43216', '/internet/tn/lafayette/37083', '/internet/va/iron-gate/24448'];
const paths = new Set(['/', ...US_STATES.map(s => `/internet/${s.code.toLowerCase()}`), ...CURATED_CITIES.map(c => `/internet/${c.state.toLowerCase()}/${createCitySlug(c.city)}`), ...Object.keys(LOCAL_GUIDES).map(key => `/internet/${key}`), ...extraZipPages]);
// Existing city URL seen in Search Console: serve its own HTML instead of the SPA fallback.
// The city hub must not inherit the historical placeholder ZIP or replace the real ZIP page.
for (const path of extraCityHubs) paths.add(path);
// These national provider URLs already resolve and appear in Search Console.
// Give them their own initial canonical instead of the generic SPA fallback.
for (const provider of POPULAR_CARRIER_HUBS) paths.add(`/providers/${provider.carrierId}`);
const publishedPaths = new Set();
// Render every published sitemap destination, not just the curated priority set.
// Keep the sitemap and routing data as the source of truth; do not invent URLs.
const revisions = new Map();
const sitemapFiles = (await readdir('public')).filter(name => /^sitemap-.+\.xml$/.test(name)).sort();
for (const file of sitemapFiles) {
  const xml = await readFile(`public/${file}`, 'utf8');
  for (const [, value] of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const url = new URL(value);
    if (url.origin !== 'https://www.hometechdealer.com' || url.search || url.hash) {
      throw new Error(`Unexpected sitemap destination in ${file}: ${value}`);
    }
    paths.add(url.pathname);
    publishedPaths.add(url.pathname);
  }
}
const featuredLinks = featuredMarkets.map(({path, name}) => {
  if (!publishedPaths.has(path)) throw Error('Unpublished featured market: ' + path);
  return `<a href="${escape(path)}">Internet in ${escape(name)}</a>`;
}).join(' · ');
const directories=buildMarketDirectories(publishedPaths);
await mkdir('dist/market-directory',{recursive:true});
await Promise.all(Object.entries(directories).map(([state,cities])=>writeFile(`dist/market-directory/${state}.json`,JSON.stringify(cities))));

function renderPublishedLinks(data) {
  const state=data?.state?.toLowerCase();
  if(!state||state==='usa')return '';
  const hasHub=hasPublishedStateHub(state);
  const citySlug=hasHub&&['city','provider'].includes(data.routeType)?createCitySlug(data.cityName):'';
  const groups=directoryGroups(directories[state]||[],citySlug);
  if(!groups.length)return '';
  const summary=citySlug?`Browse published ZIP guides for ${data.cityName}`:`Browse published city and ZIP guides for ${data.stateName||state.toUpperCase()}`;
  return `<details class="mt-4"><summary class="cursor-pointer py-3 font-semibold">${escape(summary)}</summary>${groups.map(group=>`<div class="mt-4">${!citySlug?`<h3 class="font-semibold">${escape(group.label)}</h3>`:''}${group.cities.map(city=>`<div class="mt-3">${city.path?`<a href="${escape(city.path)}">${escape(city.label)} city guide</a>`:`<strong>${escape(city.label)}</strong>`}<div class="flex flex-wrap gap-3 mt-2">${city.zips.map(zip=>`<a href="${escape(zip.path)}">${escape(city.label)} ZIP ${zip.label}</a>`).join('')}</div></div>`).join('')}</div>`).join('')}</details>`;
}


function render(data) {
  const meta = getPageMetadata(data);
  const introduction = getPageIntroduction(data);
  const isState = data?.routeType === 'state';
  const area = isState ? data.stateName : data && data.state !== 'USA' ? `${data.cityName}, ${data.state}${data.zip ? ` ${data.zip}` : ''}` : 'Your Area';
  const comparison = getComparisonGuide(data);
  const profile = comparison || getLongTailGuide(data) || getLocalGuide(data?.cityName, data?.state);
  const cities = CURATED_CITIES.filter(c => c.state === data?.state).slice(0, 12);
  const providerGuides=POPULAR_CARRIER_HUBS.filter(c=>c.state===data?.state&&c.city.toLowerCase()===data?.cityName?.toLowerCase());
  return `<header style="padding:24px"><a href="/"><img src="/hometechdealer-logo.png" alt="HomeTechDealer" width="205" height="54"></a></header>
  <main style="max-width:1100px;margin:auto;padding:24px;font-family:Arial,sans-serif">
  <h1>${escape(introduction.headline)}</h1>
  <p>${escape(introduction.summary)}</p>${comparison ? '<a class="quote-button" href="#quote-cost">Compare first-year costs</a>' : showQuotes(data) ? '<a href="#quote-cost">Compare two quotes for the first year</a>' : ''}<section id="internet-plans"><h2>Compare internet plans for your home</h2><div data-nosnippet><p>Use the Allconnect / MyFinance comparison tool on this page to enter your service address, review local options and connect with a selected provider. JavaScript is required to load the tool.</p><noscript><p>Please enable JavaScript to use the carrier comparison tool.</p></noscript></div></section>
  ${showQuotes(data) ? '<section id="quote-cost"><h2>Compare your first 12 months</h2><p>Multiply each monthly price by the months it applies, then add equipment and one-time costs. Enable JavaScript for the calculator.</p></section>' : ''}
  <h2>${escape(comparison?.title || `Internet ordering guide for ${area}`)}</h2>
  ${comparison ? `<p>${escape(comparison.note)}</p>` : ''}
  <h3>${escape(profile?.focus || 'Prepare for an address-specific availability check')}</h3>
  <p>${escape(profile?.advice || 'Have your complete street address, apartment or unit number, ZIP and preferred activation date ready. A city or ZIP listing does not confirm service at an individual home.')}${(comparison?.contextualLinks || []).map(part => typeof part === 'string' ? escape(part) : `<a class="underline" href="${escape(part.href)}">${escape(part.label)}</a>`).join('')}${profile?.resource ? ` <a class="underline" href="${escape(profile.resource.url)}" target="_blank" rel="noopener noreferrer">${escape(profile.resource.label)}</a>.` : ''}</p>
  ${profile?.reference ? `<p>Local provider reference · <a href="${escape(profile.reference.url)}" target="_blank" rel="noopener noreferrer">${escape(profile.reference.label)}</a></p>` : ''}
  <ul>${(profile?.questions || ['Which carriers can take an order at my exact address?', 'What are the monthly price, equipment fees and contract terms?', 'Is self-installation possible, or is an appointment required?']).map(q => `<li>${escape(q)}</li>`).join('')}</ul>
  ${comparison ? `<ul>${comparison.sources.map(source => `<li><a href="${escape(source.url)}" target="_blank" rel="noopener noreferrer">${escape(source.label)}</a></li>`).join('')}</ul>` : ''}
  <h2>Research coverage and plan terms</h2><p>Provider availability, pricing and installation vary by address. Confirm order eligibility with the selected carrier.</p>
  <p><a href="https://broadbandmap.fcc.gov/">FCC National Broadband Map</a> · <a href="https://www.fcc.gov/broadbandlabels">FCC Broadband Consumer Labels</a></p>
  ${cities.length || (data?.state && data.state!=='USA') ? `<nav aria-label="City guides"><h2>Explore ${escape(data.stateName || data.state)} cities</h2>${cities.map(c => `<p><a href="/internet/${c.state.toLowerCase()}/${createCitySlug(c.city)}">${escape(c.city)}, ${c.state}</a></p>`).join('')}${providerGuides.map(c=>`<p><a href="/providers/${c.carrierId}/${createCitySlug(c.city,c.state)}">${escape(c.name)} buying guide for ${escape(c.city)}</a></p>`).join('')}${renderPublishedLinks(data)}</nav>` : ''}
  </main><footer style="padding:24px"><nav id="state-directory" aria-label="State guides">${US_STATES.map(s => `<a href="/internet/${s.code.toLowerCase()}">${escape(s.name)}</a> `).join('')}${territoryLinks.map(link=>`<a href="${escape(link.path)}">${escape(link.label)}</a> `).join('')}</nav><nav aria-label="Featured ZIP guides">${featuredLinks}</nav><nav aria-label="Provider comparisons">${POPULAR_COMPARISONS.filter(c=>!c.intro || showQuotes(data)).map(c=>`<a href="/compare/${c.id}">${escape(c.nameA)} vs ${escape(c.nameB)}</a> `).join('')}</nav><a href="/terms">Terms of Service</a> · <a href="/privacy">Privacy Policy</a> · <a href="/disclaimers">Disclaimers</a></footer>`;
}

async function renderPath(path) {
  const data = path === '/' ? null : resolveLocationRoute(path);
  if (path !== '/' && (!data || data.canonicalPath !== path)) throw new Error(`Cannot render non-canonical or unresolved path ${path}`);
  const meta = getPageMetadata(data);
  const schema = getPageSchema(data);
  let html = base.replace(/<title>[\s\S]*?<\/title>/, `<title>${escape(meta.title)}</title>`);
  for (const [attr, key, value] of [['name', 'description', meta.description], ['property', 'og:title', meta.title], ['property', 'og:description', meta.description], ['property', 'og:url', meta.canonical], ['name', 'twitter:title', meta.title], ['name', 'twitter:description', meta.description]]) {
    const tag = `<meta ${attr}="${key}" content="${escape(value)}" />`;
    const pattern = new RegExp(`<meta ${attr}="${key}"[^>]*>`);
    html = pattern.test(html) ? html.replace(pattern, tag) : html.replace('</head>', `${tag}</head>`);
  }
  html = html.replace(/<link[^>]*rel="canonical"[^>]*>/g, '').replace('</head>', `<link rel="canonical" href="${escape(meta.canonical)}" /><script id="pseo-jsonld" type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script></head>`);
  const start = html.indexOf('<div id="root">');
  const end = html.lastIndexOf('</div>');
  const content = render(data);
  revisions.set(path,revision(meta,schema,content));
  html = `${html.slice(0, start)}<div id="root">${content}</div>${html.slice(end + 6)}`;
  const output = path === '/' ? 'dist/index.html' : `dist${path}/index.html`;
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, html);
}
// Bounded writes avoid creating tens of thousands of open file handles.
const pendingPaths = [...paths];
let nextPath = 0;
await Promise.all(Array.from({ length: 16 }, async () => {
  while (nextPath < pendingPaths.length) await renderPath(pendingPaths[nextPath++]);
}));
await writeDatedSitemaps(sitemapFiles,revisions);
console.log(`Rendered ${paths.size} existing canonical sitemap and priority pages with initial HTML metadata and local content.`);
