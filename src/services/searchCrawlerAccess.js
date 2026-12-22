import ipaddr from 'ipaddr.js';
import snapshot from '../../seo/searchCrawlerRanges.json' with { type: 'json' };

export const CRAWLER_FEEDS = Object.freeze({
  'OAI-SearchBot': 'https://openai.com/searchbot.json',
  'ChatGPT-User': 'https://openai.com/chatgpt-user.json',
  PerplexityBot: 'https://www.perplexity.ai/perplexitybot.json',
  'Perplexity-User': 'https://www.perplexity.ai/perplexity-user.json'
});
const SIX_HOURS = 6 * 60 * 60 * 1000;
const MAX_STALE = 7 * 24 * 60 * 60 * 1000;
const RETRY_DELAY = 5 * 60 * 1000;
const AGENT = /\b(OAI-SearchBot|ChatGPT-User|PerplexityBot|Perplexity-User)\/[0-9.]+(?=[\s;)]|$)/i;

export function searchCrawlerName(userAgent) {
  if (!userAgent || userAgent.length > 2048) return null;
  const name = userAgent.match(AGENT)?.[1];
  return Object.keys(CRAWLER_FEEDS).find(key => key.toLowerCase() === name?.toLowerCase()) || null;
}

export function parseCrawlerRanges(data) {
  if (!Array.isArray(data?.prefixes) || !data.prefixes.length || data.prefixes.length > 10000) throw Error('Invalid crawler range feed');
  return data.prefixes.map(prefix => {
    const value = prefix.ipv4Prefix || prefix.ipv6Prefix;
    if (typeof value !== 'string') throw Error('Invalid crawler prefix');
    const range = ipaddr.parseCIDR(value);
    // A malformed or unexpectedly broad feed must never open the country gate.
    if (range[1] < (range[0].kind() === 'ipv4' ? 8 : 16)) throw Error('Crawler prefix too broad');
    return range;
  });
}

function trustedClientAddress(request) {
  // Vercel supplies this edge header; do not fall back to proxy/client chains,
  // x-real-ip, query parameters, bot-name headers or a claimed User-Agent alone.
  const raw = request.headers.get('x-vercel-forwarded-for') || '';
  if (!raw || raw.length > 45 || !/^[0-9a-f:.]+$/i.test(raw)) return null;
  if (!raw.includes(':') && !/^(?:0|[1-9]\d{0,2})(?:\.(?:0|[1-9]\d{0,2})){3}$/.test(raw)) return null;
  try { return ipaddr.process(raw); } catch { return null; }
}

export function createSearchCrawlerVerifier({ fetchImpl = fetch, now = Date.now, initial = snapshot } = {}) {
  const cache = new Map();
  for (const name of Object.keys(CRAWLER_FEEDS)) {
    const record = initial?.crawlers?.[name];
    try {
      const checkedAt = Date.parse(record?.checkedAt);
      if (!Number.isFinite(checkedAt) || checkedAt > now() + 60000) continue;
      cache.set(name, { ranges: parseCrawlerRanges(record), checkedAt, retryAt: checkedAt + SIX_HOURS });
    } catch { /* Invalid bootstrap data denies access until a valid refresh. */ }
  }

  async function rangesFor(name) {
    let entry = cache.get(name);
    if (!entry) { entry = { ranges: [], checkedAt: 0, retryAt: 0 }; cache.set(name, entry); }
    if (now() >= entry.retryAt) {
      if (!entry.pending) {
        entry.retryAt = now() + RETRY_DELAY;
        entry.pending = (async () => {
          try {
            const response = await fetchImpl(CRAWLER_FEEDS[name], { signal: AbortSignal.timeout(1500), redirect: 'error' });
            if (!response.ok) throw Error('Crawler feed unavailable');
            const text = await response.text();
            if (text.length > 1024 * 1024) throw Error('Crawler feed too large');
            const ranges = parseCrawlerRanges(JSON.parse(text));
            entry.ranges = ranges;
            entry.checkedAt = now();
            entry.retryAt = now() + SIX_HOURS;
          } catch { /* Use the last valid ranges for at most seven days. */ }
        })().finally(() => { entry.pending = null; });
      }
      await entry.pending;
    } else if (entry.pending) await entry.pending;
    return entry.checkedAt > 0 && now() - entry.checkedAt <= MAX_STALE ? entry.ranges : [];
  }

  return async function isVerifiedSearchCrawler(request) {
    if (!['GET', 'HEAD'].includes(request.method)) return false;
    const name = searchCrawlerName(request.headers.get('user-agent'));
    const address = trustedClientAddress(request);
    if (!name || !address) return false;
    const ranges = await rangesFor(name);
    return ranges.some(range => address.kind() === range[0].kind() && address.match(range));
  };
}

export const isVerifiedSearchCrawler = createSearchCrawlerVerifier();
