import { normalizeStateCode } from './geoLocation.js';

export const SITE_ORIGIN = 'https://www.hometechdealer.com';
const PAGE_TITLE_OVERRIDES = {
  '/internet/il/chicago': 'Fiber Internet in Chicago, IL | Compare Internet Providers',
  '/internet/id/boise/83703': 'Cable Internet Providers in Boise, ID 83703 | Compare Plans',
  '/internet/tn/nashville/37201': 'Nashville, TN 37201 | TV & Internet Providers and Bundles',
  '/internet/pa/philadelphia/19107': 'Philadelphia, PA 19107 | Cable & Internet Providers',
  '/compare/verizon-vs-tmobile': 'Verizon vs T-Mobile Home Internet for Gaming | Ping & 5G',
  '/internet/tx/dallas/75201': 'Dallas, TX 75201 | Cable Internet & TV Packages',
  '/internet/tx/houston/77033': 'Internet Providers in Houston, TX 77033 | Compare Plans',
  '/compare/frontier-vs-spectrum': 'Frontier vs Spectrum Internet | Fiber, Costs & Uploads',
  '/compare/earthlink-vs-att': 'EarthLink vs AT&T Internet | Costs, Support & Plans',
  '/compare/cox-vs-att': 'Cox vs AT&T Internet | Compare Connections & Costs',
  '/compare/spectrum-vs-att': 'Spectrum vs AT&T Internet | Fiber, Prices & Plans',
  '/compare/att-vs-comcast': 'AT&T vs Xfinity (Comcast) | Internet Costs & Upload Speeds',
  '/internet/va/iron-gate/24448': 'Iron Gate, VA 24448 Internet Providers | Check Fiber',
  '/internet/ar/clarkedale/72325': 'Clarkedale, AR 72325 Internet Providers | Check Fiber',
  '/internet/tx/dallas/75204': 'Internet Providers in Dallas, TX 75204 | Compare Costs',
  '/internet/fl/miami/33134': 'Internet Providers in Miami, FL 33134 | Check Fiber',
  '/internet/il/chicago/60601': 'Chicago, IL 60601 Internet Providers | Apartment Plans'
};
const PAGE_DESCRIPTION_OVERRIDES = {
  '/internet/il/chicago': 'Check fiber internet at your Chicago address. See how to tell whether fiber reaches your unit and compare upload speeds, equipment and cable alternatives.',
  '/internet/id/boise/83703': 'Looking for cable internet in Boise 83703? Check internet-only options at your address and compare modem fees, upload speeds and prices after discounts.',
  '/internet/tn/nashville/37201': 'Compare TV and internet bundles in Nashville 37201 with internet plus streaming. Check local channels, equipment fees and the monthly price after promotions.',
  '/internet/pa/philadelphia/19107': 'Check internet plans for your Philadelphia 19107 address. Compare standalone cable internet with TV packages and account for equipment and installation fees.',
  '/compare/verizon-vs-tmobile': 'Which has lower gaming latency at your address? Compare Verizon and T-Mobile 5G and fiber plans using typical latency, evening ping and jitter.',
  '/compare/att-vs-comcast': 'Compare AT&T Fiber or Internet Air with Xfinity internet. Check uploads, equipment fees and the first-year cost of the plans available at your address.',
  '/internet/tx/dallas/75201': 'Compare cable internet and TV-package options for your Dallas address. Review channels, equipment, ongoing prices and internet-only alternatives before choosing.',
  '/internet/tx/houston/77033': 'Compare internet plans for your Houston address. Review connection types, upload and download speeds, equipment and ongoing costs before ordering online.',
  '/compare/frontier-vs-spectrum': 'Compare Frontier and Spectrum internet by connection type, upload speeds, equipment, installation and ongoing cost. Check which plans serve your address.',
  '/compare/earthlink-vs-att': 'Compare EarthLink and AT&T internet by connection, full monthly cost, equipment, billing and support. Check the terms for your exact address before ordering.',
  '/compare/cox-vs-att': 'Compare Cox, now Spectrum, with AT&T home internet. Review the connection, upload speeds, equipment and full cost of the plans offered at your address.',
  '/compare/spectrum-vs-att': 'Compare Spectrum with AT&T Fiber or Internet Air. Review upload speeds, equipment, installation and ongoing prices for the plans available at your address.',
  '/internet/tx/dallas/75204': 'Compare home internet options for your Dallas address, including fiber where offered. Review ongoing prices, equipment and installation, then order online.',
  '/internet/fl/miami/33134': 'Compare home internet plans for your Miami address, check fiber options where offered, and review prices and speeds before signing up online.',
  '/internet/il/chicago/60601': 'Moving into a Chicago apartment in 60601? Check fiber and cable by unit, see what your building includes and plan installation.'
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
    if (data.compData?.intro) {
      title = names + ' Internet | ' + data.compData.tag;
      description = data.compData.intro.summary;
    } else {
    title = `${names.replace('Xfinity (Comcast)', 'Xfinity')} Internet: Compare Plans | HomeTechDealer`;
    description = `Compare ${names}: connection types, upload needs, full monthly costs and installation. Check address eligibility and review current plans before ordering online.`;
    }
  } else if (data.routeType === 'provider') {
    title = `${data.carrierId.toUpperCase()} Internet${local ? ` in ${area}` : ''} | HomeTechDealer`;
    description = `Explore ${data.carrierId.toUpperCase()} internet plans${local ? ` in ${area}` : ''}. Use the carrier comparison tool to review current offers and check your address.`;
  } else {
    const place = `${area}${data.zip ? ` ${data.zip}` : ''}`;
    title = `Internet Providers in ${place} | Promotions & Setup | HomeTechDealer`;
    description = `Looking for internet in ${place}? Compare providers, prices and speeds with the carrier comparison tool. Check your address for relevant offers and installation options.`;
  }
  // Only canonical ZIP paths carry ZIP intent. City widgets can have a sample
  // ZIP, so using the widget location here would mislabel citywide results.
  const zip = data.canonicalPath?.match(/^\/internet\/[a-z]{2}\/[^/]+\/(\d{5})$/)?.[1];
  const candidate = PAGE_TITLE_OVERRIDES[data.canonicalPath] || title;
  const codes = candidate.match(/\b\d{5}\b/g) || [];
  const validTitle = !zip || (codes.length === 1 && codes[0] === zip);
  return {
    title: validTitle ? candidate : `Internet Providers in ${area} ${zip} | Compare Plans`,
    description: PAGE_DESCRIPTION_OVERRIDES[data.canonicalPath] || description,
    canonical: `${SITE_ORIGIN}${data.canonicalPath}`
  };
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
