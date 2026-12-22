import { canonicalInternetPath } from './src/services/canonicalRoutes.js';
import postalRoutes from './seo/postalRoutes.json' with { type: 'json' };
import { createPageValidator, notFoundResponse } from './src/services/pageRoutes.js';
import { searchCrawlerName, isVerifiedSearchCrawler } from './src/services/searchCrawlerAccess.js';

const isKnownPage = createPageValidator(postalRoutes);
// Fixed campaign aliases only: incoming parameters cannot change the destination.
const facebookSixCarrierPost = 'https://www.hometechdealer.com/?utm_source=facebook&utm_medium=social&utm_campaign=internet-shopping&utm_content=six-carriers-20261221&utm_term=page';

const allowedCountries = ['US'];
const knownGoodBotPattern = /googlebot|bingbot|yandex|baiduspider|slurp/i;

export const config = {
  matcher: '/(.*)',
};

export default function middleware(request) {
  return handleRequest(request);
}

export function handleRequest(request, verifySearchCrawler = isVerifiedSearchCrawler) {
  const url = new URL(request.url);
  if (url.pathname === '/fb6' || url.pathname === '/fb6/') {
    return new Response(null, {
      status: 302,
      headers: {
        location: facebookSixCarrierPost,
        'x-robots-tag': 'noindex, follow',
        'cache-control': 'public, max-age=300'
      }
    });
  }
  const canonicalPath = canonicalInternetPath(url.pathname, postalRoutes, cityStates);
  if (canonicalPath !== url.pathname) {
    if (!isKnownPage(canonicalPath)) return notFoundResponse(request.method);
    url.pathname = canonicalPath;
    return Response.redirect(url, 308);
  }
  const isResource = /\.(?:css|js|mjs|json|xml|txt|png|jpe?g|webp|svg|ico|woff2?|ttf|map)$/i.test(url.pathname) || ['/carrier-widget.html', '/app.html'].includes(url.pathname) || url.pathname.startsWith('/assets/') || url.pathname.startsWith('/api/');
  const pagePath = url.pathname.endsWith('/index.html') ? url.pathname.slice(0, -11) || '/' : url.pathname;
  if (!isResource && !isKnownPage(pagePath)) return notFoundResponse(request.method);
  const countryCode = request.headers.get('x-vercel-ip-country') || request.geo?.country;

  if (!countryCode || allowedCountries.includes(countryCode)) {
    return;
  }

  const userAgent = request.headers.get('user-agent') || '';

  // The exception only reads public pages/assets, never APIs or write requests.
  // All regular visitor rules and existing search-engine handling stay intact.
  if (searchCrawlerName(userAgent) && !url.pathname.startsWith('/api/')) {
    return verifySearchCrawler(request).then(verified => verified ? undefined : countryBlockedResponse());
  }

  if (knownGoodBotPattern.test(userAgent)) {
    return;
  }

  return countryBlockedResponse();
}

function countryBlockedResponse() {
  const fakeNginxError = `<!DOCTYPE html>
<html>
<head>
<title>503 Service Temporarily Unavailable</title>
</head>
<body style="font-family: sans-serif; text-align: center; margin-top: 50px;">
<h1>503 Service Temporarily Unavailable</h1>
<p>The server is temporarily unable to service your request due to maintenance downtime or capacity problems. Please try again later.</p>
<hr style="width: 80%; border: 0; border-top: 1px solid #ccc;">
<address style="font-size: 12px; color: #666;">nginx/1.18.0 (Ubuntu)</address>
</body>
</html>`;

  return new Response(fakeNginxError, {
    status: 503,
    headers: { 'content-type': 'text/html; charset=utf-8' },
  });
}

const cityStates = {};
for (const [state, city] of Object.values(postalRoutes)) {
  if (!(city in cityStates)) cityStates[city] = state;
  else if (cityStates[city] !== state) cityStates[city] = null;
}
