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

// Additional existing pages reviewed against November 15–December 12 queries.
// Keep these exact-path additions separate from the original 137-page batch.
const additionalPageGuides = {
  '/internet/il/chicago': {
    focus: 'How to check fiber availability in Chicago',
    advice: 'Start with your street address on the FCC National Broadband Map and look for fiber under fixed broadband. Check the provider’s result for your unit, especially if the map shows a single point for an entire building. If the two results disagree, ask the provider to verify the unit and whether a technician can reach it. Compare typical uploads for video calls and backups. If cable is available sooner, weigh that installation date against the wait for fiber.',
    topics: ['fiber', 'apartment', 'speed'],
    reference: {label: 'AT&T fiber availability in Chicago', url: 'https://www.att.com/local/fiber/illinois/chicago'}
  },
  '/internet/id/boise/83703': {
    focus: 'How to compare cable and fiber in Boise',
    advice: 'Sparklight advertises fiber in Boise, so check which connection it quotes for your street. For cable, ask whether you can use your own compatible modem and whether the Wi-Fi router carries a separate fee. For fiber, ask whether installation requires a new wall terminal. Compare the same internet-only tier before adding TV. A $10 monthly equipment charge adds $120 over a year.',
    topics: ['availability', 'cost', 'bundle'],
    reference: {label: 'Sparklight service in Boise', url: 'https://www.sparklight.com/locations/boise-id'}
  },
  '/internet/pa/philadelphia/19107': {
    focus: 'Comparing cable packages in Philadelphia 19107',
    advice: 'If Xfinity appears for your address, request an internet-only quote and a second quote that includes the channels you watch. Ask whether the price includes TV boxes, local broadcasts and regional sports fees. Check whether your unit already has an active cable outlet before choosing self-installation. Confirm the installation charge if a technician must activate it.',
    topics: ['bundle', 'cost', 'install'],
    reference: {label: 'Xfinity service in Philadelphia', url: 'https://www.xfinity.com/local/pa/philadelphia'}
  },
  '/internet/tn/nashville/37201': {
    focus: 'What does adding TV cost in Nashville?',
    advice: 'If a Nashville provider offers a TV package, subtract the internet-only price from the bundle total at the same internet speed. Include the receivers for each screen and any required sports or broadcast fees. For example, a $115 bundle versus $70 for internet alone puts the extra cost of TV at $45 per month. Compare that amount with the streaming subscriptions you would actually cancel. Recheck both totals after discounts end.',
    topics: ['bundle', 'cost', 'contract'],
    reference: {label: 'Xfinity service in Nashville', url: 'https://www.xfinity.com/local/tn/nashville'}
  },
  '/internet/tx/dallas/75201': {
    focus: 'Dallas cable and internet packages: compare the full bill',
    advice: 'For a Dallas household in ZIP 75201, start by deciding whether you need internet only, TV only or both. Cable internet describes a connection; it does not mean a TV subscription is included. Check the full street and apartment address, then compare the internet-only total with any TV-and-internet package quoted by the selected provider. Include router rental, TV equipment, activation and any separately quoted broadcast or sports fees. List the channels, local stations and simultaneous streams you actually use, and compare buying those services separately. Check what the bill becomes after promotional discounts and whether a bundle requires another service. The tool above compares internet plans; confirm TV packages and channel availability with the selected provider.',
    questions: ['Can I order internet without adding TV at my Dallas street and unit address?', 'What is the full monthly cost after promotional discounts, including equipment and any TV fees?', 'Which local channels, sports and streaming apps are included, and how many devices can watch at once?']
  },
  '/internet/tx/houston/77033': {
    focus: 'Compare Houston internet by address, connection and full monthly cost',
    advice: 'For a Houston home in ZIP 77033, compare the plans accepted for your complete street and unit address rather than treating a city-wide provider list as proof of service. Check the connection type, typical upload and download performance, required equipment and total recurring bill. For video calls or large uploads, compare upload figures alongside download speed. Review the price after introductory discounts and any payment or bundle conditions. If you are moving, confirm activation at the new residence before cancelling your current connection. Affordability support is available separately from the shopping tool; Harris County\'s Digital Navigators can help residents research lower-cost options.',
    topics: ['availability', 'cost', 'install']
  },
  '/internet/tx/dallas/75204': {
    focus: 'Compare Dallas home internet by connection and total cost',
    advice: 'For a Dallas home, start with the plans returned for the complete street and unit address. Compare the connection offered, typical upload and download performance, and the recurring bill with required equipment. If fiber is offered, confirm that it reaches the residence and ask what installation work is needed. For a rental, check whether internet is already included and who arranges installer access. Compare introductory and ongoing prices, including payment or bundle conditions, before choosing a plan that fits your household.',
    topics: ['availability', 'fiber', 'cost']
  },
  '/internet/il/chicago/60601': {
    focus: 'Installing internet in a 60601 apartment',
    advice: 'If your unit has a fiber terminal or cable outlet, give the provider the unit number and ask if the connection can be reactivated remotely. If a technician must visit, reserve access to the building’s telecom room and check whether management needs proof of insurance. Moving between units in the same building? Confirm the new unit separately before scheduling a transfer.',
    topics: ['fiber', 'apartment', 'cost']
  }
};

export function getLongTailGuide(route) {
  if (route?.routeType !== 'city') return null;
  const additional = additionalPageGuides[route.canonicalPath];
  if (!reviewedPaths.has(route.canonicalPath) && !additional) return null;
  const [, , state, city, zip] = route.canonicalPath.split('/');
  // Reject stale/mismatched route data instead of leaking another location's copy.
  if (String(route.state).toLowerCase() !== state || createCitySlug(route.cityName || '') !== city || (route.zip || '') !== (zip || '')) return null;
  const base = getLocalGuide(route.cityName, route.state);
  if (additional) return {
    city: route.cityName,
    state: route.state,
    focus: additional.focus,
    reference: additional.reference,
    advice: [additional.advice, base?.resource ? base.advice : ''].filter(Boolean).join(' '),
    questions: additional.questions || additional.topics.map(topic => LONG_TAIL_TOPICS[topic]),
    resource: base?.resource || labelResource
  };
  const note = LONG_TAIL_MARKET_NOTES[`${state}/${city}`];
  if (!note) return null;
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
