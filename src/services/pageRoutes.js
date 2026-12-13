import pageRoutes from '../../seo/pageRoutes.json' with { type: 'json' };

const published = new Set(pageRoutes);
const campaignAndUtility = new Set(['/', '/internet', '/internet/dc', '/internet/local', '/terms', '/privacy', '/disclaimers', '/lead', '/check-availability']);
const providerIds = new Set(['verizon', 'tmobile', 'earthlink', 'starlink', 'att', 'spectrum', 'comcast', 'frontier', 'cox', 'optimum', 'ziply', 'directv', 'mediacom', 'astound', 'windstream', 'metronet', 'breezeline', 'tds', 'wow', 'clearwave', 'altafiber', 'buckeye', 'bend', 'hawaiian', 'consolidated', 'smithville', 'viasat']);

export function createPageValidator(postalRoutes) {
  const cities = new Set(Object.values(postalRoutes).map(([state, city]) => `/internet/${state}/${city}`));
  const isKnownCitySlug = slug => {
    const match = slug.match(/^(.+)-([a-z]{2})$/);
    return Boolean(match && cities.has(`/internet/${match[2]}/${match[1]}`));
  };
  return rawPathname => {
    const pathname = rawPathname.replace(/\/+$/, '') || '/';
    if (published.has(pathname) || campaignAndUtility.has(pathname)) return true;
    const zipRoute = pathname.match(/^\/internet\/([a-z]{2})\/([^/]+)\/(\d{5})$/);
    if (zipRoute) {
      const [, state, city, zip] = zipRoute;
      return postalRoutes[zip]?.[0] === state && postalRoutes[zip]?.[1] === city;
    }
    if (cities.has(pathname)) return true;
    const provider = pathname.match(/^\/(?:providers|provider)\/([^/]+)(?:\/(.+))?$/);
    if (provider) {
      if (!providerIds.has(provider[1])) return false;
      return !provider[2] || isKnownCitySlug(provider[2]) || cities.has(`/internet/${provider[2]}`);
    }
    const tech = pathname.match(/^\/(fiber-internet|5g-home-internet|cheap-internet)(?:\/([^/]+))?$/);
    if (tech) return !tech[2] || isKnownCitySlug(tech[2]);
    return isKnownCitySlug(pathname.slice(1));
  };
}

export function notFoundResponse(method = 'GET') {
  return new Response(method === 'HEAD' ? null : `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex, follow"><title>Page not found | HomeTechDealer</title></head><body style="font-family:Arial,sans-serif;color:#162b50;max-width:720px;margin:10vh auto;padding:24px"><a href="/">HomeTechDealer</a><h1>We couldn't find that page.</h1><p>The address may be incorrect or the page may have moved.</p><p><a href="/">Compare internet plans</a></p></body></html>`, {
    status: 404,
    headers: { 'content-type': 'text/html; charset=utf-8', 'x-robots-tag': 'noindex, follow', 'cache-control': 'public, max-age=0, must-revalidate' }
  });
}
