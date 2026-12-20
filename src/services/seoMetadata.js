import { normalizeStateCode } from './geoLocation.js';

export const SITE_ORIGIN = 'https://www.hometechdealer.com';
const PAGE_TITLE_OVERRIDES = {
  '/internet/tx/dallas/75201': 'Dallas Cable Internet & TV Packages | Compare Options',
  '/internet/tx/houston/77033': 'Houston Internet Providers | Compare Plans at Your Address',
  '/compare/frontier-vs-spectrum': 'Frontier vs Spectrum Internet | Fiber, Costs & Uploads',
  '/compare/earthlink-vs-att': 'EarthLink vs AT&T Internet | Costs, Support & Plans',
  '/compare/cox-vs-att': 'Cox vs AT&T Internet | Compare Connections & Costs',
  '/compare/spectrum-vs-att': 'Spectrum vs AT&T Internet | Fiber, Prices & Plans',
  '/compare/att-vs-comcast': 'AT&T vs Xfinity (Comcast) Internet | HomeTechDealer',
  '/internet/va/iron-gate/24448': 'Iron Gate, VA Internet | Check Fiber & Other Plans',
  '/internet/ar/clarkedale/72325': 'Clarkedale, AR Internet | Check Fiber Availability',
  '/internet/tx/dallas/75204': 'Dallas Internet Providers | Compare Home Plans & Costs',
  '/internet/fl/miami/33134': 'Miami Internet Providers | Check Fiber & Compare Plans',
  '/internet/il/chicago/60601': 'Chicago Internet Providers | Check Fiber & Home Plans'
};
const PAGE_DESCRIPTION_OVERRIDES = {
  '/internet/tx/dallas/75201': 'Compare cable internet and TV-package options for your Dallas address. Review channels, equipment, ongoing prices and internet-only alternatives before choosing.',
  '/internet/tx/houston/77033': 'Compare internet plans for your Houston address. Review connection types, upload and download speeds, equipment and ongoing costs before ordering online.',
  '/compare/frontier-vs-spectrum': 'Compare Frontier and Spectrum internet by connection type, upload speeds, equipment, installation and ongoing cost. Check which plans serve your address.',
  '/compare/earthlink-vs-att': 'Compare EarthLink and AT&T internet by connection, full monthly cost, equipment, billing and support. Check the terms for your exact address before ordering.',
  '/compare/cox-vs-att': 'Compare Cox, now Spectrum, with AT&T home internet. Review the connection, upload speeds, equipment and full cost of the plans offered at your address.',
  '/compare/spectrum-vs-att': 'Compare Spectrum with AT&T Fiber or Internet Air. Review upload speeds, equipment, installation and ongoing prices for the plans available at your address.',
  '/internet/tx/dallas/75204': 'Compare home internet options for your Dallas address, including fiber where offered. Review ongoing prices, equipment and installation, then order online.',
  '/internet/fl/miami/33134': 'Compare home internet plans for your Miami address, check fiber options where offered, and review prices and speeds before signing up online.',
  '/internet/il/chicago/60601': 'Compare fiber and other home internet options for your Chicago apartment or house. Check your address, review plan terms and order online.'
};
export const HOME_METADATA = {
  title: 'HomeTechDealer | Internet Providers, Promotions & Installation Options',
  description: 'Compare local internet providers, prices and speeds with our carrier comparison tool. Availability and plan terms vary by address.',
  canonical: `${SITE_ORIGIN}/`
};

export function getPageMetadata(data, phone = '1(855)215-8469') {
  if (!data) return HOME_METADATA;
  const area = [data.cityName, data.state !== 'USA' ? data.state : ''].filter(Boolean).join(', ');
  const local = data.state && data.state !== 'USA' && data.cityName && data.cityName !== 'Your Area';
  let title, description;
  if (data.routeType === 'state') {
    title = `Internet Providers in ${data.stateName} | HomeTechDealer`;
    description = `Browse ${data.stateName} cities and compare internet providers, prices, speeds and installation options using the carrier comparison tool.`;
  } else if (data.routeType === 'compare') {
    const names = `${data.compData?.nameA || data.carrierA} vs ${data.compData?.nameB || data.carrierB}`;
    title = `${names.replace('Xfinity (Comcast)', 'Xfinity')} Internet: Compare Plans | HomeTechDealer`;
    description = `Compare ${names}: connection types, upload needs, full monthly costs and installation. Check address eligibility and review current plans before ordering online.`;
  } else if (data.routeType === 'provider') {
    title = `${data.carrierId.toUpperCase()} Internet${local ? ` in ${area}` : ''} | HomeTechDealer`;
    description = `Explore ${data.carrierId.toUpperCase()} internet plans${local ? ` in ${area}` : ''}. Use the carrier comparison tool to review current offers and check your address.`;
  } else {
    const place = `${area}${data.zip ? ` ${data.zip}` : ''}`;
    title = `Internet Providers in ${place} | Promotions & Setup | HomeTechDealer`;
    description = `Looking for internet in ${place}? Compare providers, prices and speeds with the carrier comparison tool. Check your address for relevant offers and installation options.`;
  }
  return { title: PAGE_TITLE_OVERRIDES[data.canonicalPath] || title, description: PAGE_DESCRIPTION_OVERRIDES[data.canonicalPath] || description, canonical: `${SITE_ORIGIN}${data.canonicalPath}` };
}

export function getPageSchema(data, phone) {
  const meta = getPageMetadata(data, phone);
  const crumbs = [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` }];
  if (data?.state && data.state !== 'USA') crumbs.push({ '@type': 'ListItem', position: 2, name: data.stateName || data.state, item: normalizeStateCode(data.state) ? `${SITE_ORIGIN}/internet/${data.state.toLowerCase()}` : `${SITE_ORIGIN}/#state-directory` });
  if (data && meta.canonical !== crumbs.at(-1).item) crumbs.push({ '@type': 'ListItem', position: crumbs.length + 1, name: data.routeType === 'state' ? data.stateName : meta.title.split(' | ')[0], item: meta.canonical });
  return { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Organization', '@id': `${SITE_ORIGIN}/#organization`, name: 'Home Tech Dealer Inc.', url: SITE_ORIGIN, logo: `${SITE_ORIGIN}/hometechdealer-logo.png` },
    { '@type': 'WebPage', '@id': `${meta.canonical}#webpage`, url: meta.canonical, name: meta.title, description: meta.description, publisher: { '@id': `${SITE_ORIGIN}/#organization` } },
    { '@type': 'BreadcrumbList', itemListElement: crumbs }
  ] };
}
