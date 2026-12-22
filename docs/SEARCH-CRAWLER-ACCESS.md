# Verified AI search crawler access

The international country exception applies to GET/HEAD requests for existing public pages and assets from OAI-SearchBot, ChatGPT-User, PerplexityBot and Perplexity-User. Each agent must match its own official IP ranges. The exception does not cover APIs, invalid routes, write requests, training-only crawlers or arbitrary bot-name claims. Existing ordinary visitor rules, Google/Bing handling, country-block response, canonical redirects, Facebook links and robots.txt are unchanged.

## Verification and refresh

- Source IP comes only from Vercel's edge-provided `x-vercel-forwarded-for` header. Do not deploy this middleware behind another host that accepts untrusted copies of that header.
- `ipaddr.js` handles IPv4/IPv6 CIDR matching, including IPv4-mapped IPv6 clients. Client-supplied IP chains and malformed addresses are rejected.
- `seo/searchCrawlerRanges.json` is the initial checked snapshot, fetched only from the four fixed official HTTPS endpoints listed in `src/services/searchCrawlerAccess.js`.
- Production refreshes a candidate agent's cache when needed, at most every six hours per warm runtime. No lookups occur for ordinary visitors. Requests share an in-flight refresh; each remote fetch has a 1.5-second abort deadline and rejects redirects, invalid data and excessively broad ranges.
- A refresh failure uses the last valid range list for at most seven days, with a five-minute retry backoff. Thereafter the new exception fails closed; the normal country block still applies.
- To refresh the committed bootstrap snapshot: `node scripts/refresh-search-crawler-ranges.mjs`. Review and commit the changed JSON.

## Sources

- https://developers.openai.com/api/docs/bots
- https://docs.perplexity.ai/docs/resources/perplexity-crawlers
- https://vercel.com/docs/headers/request-headers

## Validation limits

Tests simulate trusted edge metadata to exercise international verified crawlers, spoofed names/headers, wrong providers, IPv4/IPv6 boundaries, failures, caching and existing route behavior. Live page checks validate deployment and unchanged output; they do not impersonate a genuine provider source IP or force a future crawler visit. Access eligibility does not guarantee crawling, citations, indexing or ranking. Providers without verifiable published ranges are not granted a new User-Agent-only exception.
