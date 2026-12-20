import publishedPageRoutes from '../../seo/pageRoutes.json' with {type:'json'};

// Bethel also has a dedicated initial HTML page outside the current sitemap.
export const extraCityHubs = ['/internet/nc/bethel'];
const cityHubs = new Set([...publishedPageRoutes, ...extraCityHubs].filter(path => /^\/internet\/[a-z]{2}\/[^/]+$/.test(path)));
export const hasCityGuide = path => cityHubs.has(path);

const stateHubs=new Set(publishedPageRoutes.filter(path=>/^\/internet\/[a-z]{2}$/.test(path)));
export const hasPublishedStateHub=state=>stateHubs.has(`/internet/${state}`);

// Build navigation only from published destinations; never manufacture city or ZIP URLs.
export function buildMarketDirectories(paths) {
  const states = {};
  for (const path of paths) {
    const match = path.match(/^\/internet\/([a-z]{2})\/([^/]+)(?:\/(\d{5}))?$/);
    if (!match) continue;
    const [, state, slug, zip] = match;
    const cities = states[state] ||= {};
    const city = cities[slug] ||= { slug, label: slug.split('-').map(word => word[0].toUpperCase() + word.slice(1)).join(' '), path: null, zips: [] };
    if (zip) city.zips.push({ label: zip, path });
    else city.path = path;
  }
  return Object.fromEntries(Object.entries(states).map(([state, cities]) => [state,
    Object.values(cities).sort((a, b) => a.label.localeCompare(b.label)).map(city => ({ ...city, zips: city.zips.sort((a, b) => a.label.localeCompare(b.label)) }))
  ]));
}

export function directoryGroups(cities, citySlug) {
  if (citySlug) return cities.filter(city => city.slug === citySlug).map(city => ({ label: `ZIP guides for ${city.label}`, cities: [city] }));
  const groups = {};
  for (const city of cities) (groups[city.label[0]] ||= []).push(city);
  return Object.entries(groups).map(([label, members]) => ({ label, cities: members }));
}
