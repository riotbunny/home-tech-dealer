import { getLocalGuide } from './localGuides.js';
import { LONG_TAIL_MARKET_NOTES } from './longTailMarketNotes.js';
import { LONG_TAIL_PAGE_PATHS } from './longTailPagePaths.js';
import { createCitySlug } from './usCitiesData.js';

// Only the reviewed existing URLs receive these content overrides. No route seed,
// geolocation, metadata, provider offers or widget configuration is changed.
const reviewedPaths = new Set(LONG_TAIL_PAGE_PATHS);
export const LONG_TAIL_TOPICS = {
  "availability": "Which product can the carrier accept for my complete street and unit address?",
  "cost": "What will I pay after introductory discounts, including required equipment and other services?",
  "fiber": "Is this fiber to my residence, and what upload tier and installation work does the quote include?",
  "bundle": "How does the full TV-and-internet total compare with internet plus the streaming services I use?",
  "speed": "What typical upload and download performance fits the activities we run at the same time?",
  "gaming": "What latency and upload figures apply, and could the home network be limiting my gaming connection?",
  "wifi": "Is the quoted upgrade for the internet connection, indoor Wi-Fi coverage or both?",
  "wireless": "Is the home plan accepted for this address, and what gateway placement and return conditions apply?",
  "install": "What must happen before activation, and are equipment delivery or additional property work required?",
  "moving": "When can the new home activate, and how should cancellation and equipment returns be coordinated?",
  "data": "What data allowance, additional-use charges and network-management conditions apply to this home plan?",
  "prepaid": "How does renewal work, what is payable upfront and what happens if I pause or miss a payment?",
  "apartment": "Is internet included through the property, and who arranges access if I order a separate connection?",
  "provider": "Which company and residential product will appear on the order, bill and support details?",
  "reviews": "Does the recommendation concern the same product and needs, and what do the written order terms confirm?",
  "bulk": "Who controls the building arrangement, pays the bill and handles equipment or cancellation?",
  "satellite": "What equipment placement, mounting, installation charges and data terms apply to the satellite option?",
  "geography": "Does the availability result match the correct state and actual residence rather than a similarly named location?",
  "contract": "What commitment, cancellation charges, equipment returns and bundle-discount changes should I plan for?"
};

// These differences are supported by the individual page query reports; other
// same-market ZIP pages share advice rather than pretending ZIP-wide differences.
const variants = {
  '/internet/il/chicago/60605': ['Check Chicago router coverage before buying a faster plan', 'wifi', 'fiber', 'cost'],
  '/internet/mn/saint-paul/55123': ['Compare Saint Paul fiber upload needs and the complete bill', 'fiber', 'speed', 'cost'],
  '/internet/nv/las-vegas/89142': ['Check 5G home-internet eligibility at a Las Vegas residence', 'wireless', 'availability', 'cost'],
  '/internet/nv/las-vegas/89110': ['Compare Las Vegas speed and value without assuming a city-wide winner', 'speed', 'cost', 'reviews'],
  '/internet/tx/houston/77002': ['Compare Houston provider recommendations with the actual quote', 'reviews', 'availability', 'cost']
};

const labelResource = { label: 'FCC guide to comparing broadband-label information', url: 'https://docs.fcc.gov/public/attachments/DOC-401799A1.pdf' };

export function getLongTailGuide(route) {
  if (route?.routeType !== 'city' || !reviewedPaths.has(route.canonicalPath)) return null;
  const [, , state, city, zip] = route.canonicalPath.split('/');
  // Reject stale/mismatched route data instead of leaking another location's copy.
  if (String(route.state).toLowerCase() !== state || createCitySlug(route.cityName || '') !== city || (route.zip || '') !== (zip || '')) return null;
  const note = LONG_TAIL_MARKET_NOTES[`${state}/${city}`];
  if (!note) return null;
  const base = getLocalGuide(route.cityName, route.state);
  const variant = variants[route.canonicalPath];
  const topics = variant ? variant.slice(1) : note.slice(2);
  const advice = [note[1], base?.resource ? base.advice : ''].filter(Boolean).join(' ');
  return {
    city: route.cityName,
    state: route.state,
    focus: variant?.[0] || note[0],
    advice,
    questions: topics.map(topic => LONG_TAIL_TOPICS[topic]),
    resource: base?.resource || labelResource
  };
}
