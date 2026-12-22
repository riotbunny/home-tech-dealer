import { writeFile } from 'node:fs/promises';
import ipaddr from 'ipaddr.js';

// Fixed official sources only. This refreshes the bootstrap snapshot; production
// also refreshes its per-agent cache automatically, without a deployment.
const feeds = {
  'OAI-SearchBot': 'https://openai.com/searchbot.json',
  'ChatGPT-User': 'https://openai.com/chatgpt-user.json',
  PerplexityBot: 'https://www.perplexity.ai/perplexitybot.json',
  'Perplexity-User': 'https://www.perplexity.ai/perplexity-user.json'
};
const crawlers = Object.fromEntries(await Promise.all(Object.entries(feeds).map(async ([name, source]) => {
  const response = await fetch(source, { signal: AbortSignal.timeout(15000), redirect: 'error' });
  if (!response.ok) throw Error(`${name} feed returned ${response.status}`);
  const data = await response.json();
  if (!Array.isArray(data.prefixes) || !data.prefixes.length || data.prefixes.length > 10000) throw Error(`${name} invalid feed`);
  for (const prefix of data.prefixes) {
    const range = ipaddr.parseCIDR(prefix.ipv4Prefix || prefix.ipv6Prefix);
    if (range[1] < (range[0].kind() === 'ipv4' ? 8 : 16)) throw Error(`${name} prefix too broad`);
  }
  return [name, { source, checkedAt: new Date().toISOString(), prefixes: data.prefixes }];
})));
await writeFile('seo/searchCrawlerRanges.json', JSON.stringify({ crawlers }, null, 2) + '\n');
console.log(Object.entries(crawlers).map(([name, value]) => `${name}: ${value.prefixes.length} verified-source ranges`).join('\n'));
