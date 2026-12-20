// Editorial guidance, not live offers. Original sources checked December 12, 2026; T-Mobile Fiber and Xfinity label guidance rechecked December 13, 2026.
// Never infer that both providers are offered at the visitor's address.
import { expandedComparisons } from './expandedComparisons.js';
export const COMPARISON_GUIDES = {
  ...Object.fromEntries(expandedComparisons.map(c=>[c.id,c.guide])),
  'verizon-vs-tmobile': {
    focus: 'Which home internet plan has lower gaming latency?',
    advice: 'Compare Verizon Fios or 5G Home with T-Mobile Fiber or 5G Home Internet only where offered. A 20 ms connection gets a response sooner than a 50 ms one, even if the second plan advertises more Mbps. Those numbers are examples. Actual ping also depends on the route to your game server. If you can test both connections, use the same console, server and evening time slot. Connect by Ethernet to isolate Wi-Fi issues. Watch for jitter (changes in ping) and packet loss during a match. For 5G, try a second gateway location and repeat the test while someone else streams.',
    questions: ['Is each offer fiber to the home, 5G Home or another home-internet product?', 'What typical latency, download and upload speeds does each plan list?', 'Where can I place the gateway, and what happens if indoor reception is weak?', 'Does the quoted bill require a separate mobile plan or payment discount?'],
    sources: [{label:'T-Mobile guide to latency',url:'https://www.t-mobile.com/home-internet/the-signal/speed/what-is-latency'},{label:'Verizon home internet availability',url:'https://www.verizon.com/home/internet/fios-fastest-internet/availability/'},{label:'T-Mobile home internet eligibility',url:'https://www.t-mobile.com/home-internet/eligibility.html'},{label:'T-Mobile Fiber availability',url:'https://www.t-mobile.com/home-internet/fiber/availability'}]
  },
  'cox-vs-att': {
    focus: 'Cox vs AT&T: match the current product and the complete bill',
    advice: 'Cox is now Spectrum, so confirm the current plan name and terms on a new quote instead of applying an older Cox offer. The Cox site describes both fiber-powered service connected to the home by coaxial lines and fiber-to-the-home options with limited availability. AT&T address results can include Fiber or Internet Air, which are different connections. Compare the actual products offered to your home. For work calls or large uploads, review typical upload performance and latency on each plan\'s Broadband Consumer Label. Compare required equipment, installation, included data and the recurring bill after discounts. Keep any mobile-service or payment conditions with the quote; a headline price alone does not establish the better value.',
    questions: ['What current brand, product and connection type appear on each address-qualified quote?', 'What typical upload speed, download speed and latency does each label disclose?', 'What is the ongoing total with equipment, data-policy charges and discount conditions?', 'Can I activate the new connection before cancelling and returning my current equipment?'],
    sources: [{label:'Cox is now Spectrum: official customer information',url:'https://www.cox.com/residential/cox-is-now-spectrum.html'},{label:'Cox site connection and installation information',url:'https://www.cox.com/residential/internet/fiber.html'},{label:'AT&T internet availability',url:'https://www.att.com/internet/availability/'}]
  },
  'frontier-vs-spectrum': {
    focus: 'Frontier vs Spectrum: compare the connection, uploads and full cost',
    advice: 'Start with the connection each provider can actually deliver to your residence. For a Frontier Fiber quote, confirm that the address can accept an order rather than only a construction notification. Spectrum describes fiber-powered internet connected to the premises by coaxial lines; confirm the connection on your specific offer rather than assuming every Spectrum plan is fiber to the home. Compare typical upload and download speeds on the Broadband Consumer Labels, especially if your household uploads files or joins several video calls at once. Then compare the ongoing monthly bill, required Wi-Fi equipment, installation and any discount conditions. A faster advertised download tier is not automatically the better fit if the upload performance or full price does not suit your household.',
    questions: ['Can Frontier accept an order at this street and unit now?', 'What connection and typical upload performance does each actual offer provide?', 'What is each monthly total after introductory discounts, including required equipment?', 'Is self-installation possible, or does the property need technician access or new wiring?'],
    sources: [{label:'Frontier internet availability',url:'https://frontier.com/'},{label:'Spectrum internet connection information',url:'https://www.spectrum.com/internet'}]
  },
  'spectrum-vs-att': {
    focus: 'Spectrum vs AT&T: Fiber and Internet Air need different comparisons',
    advice: 'First identify the AT&T product in your address results: Fiber and Internet Air are different services. Compare an AT&T Fiber quote with the exact Spectrum connection and upload tier offered to your home. Spectrum describes its fiber-powered service as connected to the premises by coaxial lines; do not assume that the same download tier means the same upload performance. If your AT&T option is Internet Air, review its quoted performance and gateway requirements separately from a fiber plan. Use the Broadband Consumer Labels to compare typical speeds, latency, included data, monthly charges and one-time fees. Check required equipment, introductory pricing and mobile-bundle or payment conditions before choosing the plan whose full cost and connection fit your household.',
    questions: ['Is the AT&T offer Fiber or Internet Air, and what Spectrum connection is offered here?', 'What typical upload, download and latency figures appear on each plan label?', 'What will each bill be after introductory discounts and required equipment?', 'Does the quoted price require a mobile bundle, payment method or installation charge?'],
    sources: [{label:'Spectrum internet information',url:'https://www.spectrum.com/internet'},{label:'AT&T internet availability',url:'https://www.att.com/internet/availability/'}]
  },
  'att-vs-comcast': {
    focus: 'AT&T vs Xfinity (Comcast): compare the full bill and upload requirements',
    advice: 'First check the name of the AT&T service in your quote. Compare the typical upload speed printed on that plan’s Broadband Facts label with Xfinity’s, especially if you back up large files or take video calls. To compare one year of service, multiply each monthly price by the months it applies, then add equipment and one-time fees. For example, six months at $40 and six at $70 plus $60 installation costs $720 in year one, or $60 per month before any equipment and taxes. Use your own quotes and check what you will pay in month 13.',
    questions: ['Which AT&T product and Xfinity plan can I order at this address?', 'What upload speed applies to each qualified tier?', 'What is the bill with equipment and after the promotional period?', 'When will the new connection activate, and how do I return old equipment?'],
    sources: [{label:'AT&T internet availability',url:'https://www.att.com/internet/availability/'},{label:'Xfinity internet information',url:'https://www.xfinity.com/learn/internet-service'},{label:'Xfinity Broadband Facts labels',url:'https://www.xfinity.com/support/articles/broadband-mobile-facts-labels'}]
  },
  'starlink-vs-viasat': {
    focus: 'Starlink vs Viasat: compare installation, latency and data policies',
    advice: 'For a satellite choice, check the equipment location and sky-view requirements before accepting an order. Compare the expected latency and data-priority rules for the specific plans, not download speed alone. Ask for the full equipment and installation cost, any agreement or cancellation obligation, and what performance to expect during busy periods. A rural location does not establish eligibility for either provider.',
    questions: ['Does the property have a suitable equipment location and clear sky view?', 'What latency and busy-period performance should I expect for the quoted plan?', 'What data-priority or usage rules apply?', 'Are equipment, installation, agreement and cancellation costs disclosed?'],
    sources: [{label:'Starlink plans and service information',url:'https://www.starlink.com/'},{label:'Viasat residential internet information',url:'https://www.viasat.com/satellite-internet/'}]
  },
  'optimum-vs-verizon': {
    focus: 'Optimum vs Verizon: match the connection and the household',
    advice: 'Use your full street and unit for both checks. Identify the exact Optimum connection and whether the Verizon offer is Fios or fixed wireless. Compare upload needs for work calls and backups, the equipment required inside the home, and the ongoing bill after any bundle or payment discounts. For an apartment, confirm building access and wiring requirements before scheduling installation.',
    questions: ['Which Optimum connection and Verizon home product are orderable here?', 'What upload performance and equipment does each quote include?', 'Does either price depend on a mobile bundle or payment method?', 'Does the building require approval or access for installation?'],
    sources: [{label:'Optimum official information',url:'https://www.optimum.com/'},{label:'Verizon home internet availability',url:'https://www.verizon.com/home/internet/fios-fastest-internet/availability/'}]
  },
  'earthlink-vs-att': {
    focus: 'EarthLink vs AT&T: compare the seller, connection and order terms',
    advice: 'EarthLink explains that it uses both its own infrastructure and partner networks; on its partner network, EarthLink handles pricing, billing and support. That does not establish which network or product serves your home. Check both providers at the full street and unit address, then identify the actual connection in each quote. AT&T results can include Fiber or Internet Air, so do not compare an EarthLink fiber offer with a different AT&T product as if they were identical. Similar advertised speeds or shared local infrastructure do not establish the same equipment, agreement or price. Compare each plan\'s typical upload and download speeds, required equipment, ongoing charges, installation and cancellation terms. Keep the billing and support contacts with the selected order.',
    questions: ['Which connection and product can each provider accept at my complete address?', 'Who sets the price, sends the bill and handles technical support for each quote?', 'What are the typical speeds, equipment charges and full recurring price?', 'What installation, agreement, cancellation and equipment-return terms apply?'],
    sources: [{label:'EarthLink explains its own and partner networks',url:'https://www.earthlink.net/resources/how-earthlink-delivers-internet/'},{label:'AT&T internet availability',url:'https://www.att.com/internet/availability/'}]
  }
};

// Editorial cross-references, not evidence of address-level carrier availability.
// Keep these inside the existing buying-guide paragraph in both rendering paths.
export const COMPARISON_CONTEXT_LINKS = {
  'att-vs-comcast': [' If your address results also include Spectrum, read ', { href: '/compare/spectrum-vs-att', label: 'Spectrum vs AT&T' }, ' for another connection comparison. For billing and support questions involving EarthLink, see ', { href: '/compare/earthlink-vs-att', label: 'EarthLink vs AT&T' }, '.'],
  'spectrum-vs-att': [' If Xfinity or Frontier appears in your address results, continue with ', { href: '/compare/att-vs-comcast', label: 'AT&T vs Xfinity (Comcast)' }, ' or ', { href: '/compare/frontier-vs-spectrum', label: 'Frontier vs Spectrum' }, ' to compare those alternatives.'],
  'cox-vs-att': [' If Xfinity is another address-qualified option, use ', { href: '/compare/att-vs-comcast', label: 'AT&T vs Xfinity (Comcast)' }, ' to compare that choice with the AT&T product offered to you.'],
  'frontier-vs-spectrum': [' If AT&T also appears in your address results, read ', { href: '/compare/spectrum-vs-att', label: 'Spectrum vs AT&T' }, ' before choosing between the available products.'],
  'earthlink-vs-att': [' If Xfinity or Cox is also on your shortlist after an address check, see ', { href: '/compare/att-vs-comcast', label: 'AT&T vs Xfinity (Comcast)' }, ' or ', { href: '/compare/cox-vs-att', label: 'Cox vs AT&T' }, ' for upload-speed and full-bill questions.'],
  'verizon-vs-tmobile': [' If your address check also returns Optimum, read ', { href: '/compare/optimum-vs-verizon', label: 'Optimum vs Verizon' }, ' to compare the quoted connection, equipment and ongoing bill.'],
  'optimum-vs-verizon': [' If T-Mobile also appears in your address results, see ', { href: '/compare/verizon-vs-tmobile', label: 'Verizon vs T-Mobile home internet' }, ' for the differences between fiber and wireless products.']
};

export function getComparisonGuide(route) {
  if (route?.routeType !== 'compare') return null;
  const guide = COMPARISON_GUIDES[`${route.carrierA}-vs-${route.carrierB}`];
  return guide ? {...guide, contextualLinks: COMPARISON_CONTEXT_LINKS[`${route.carrierA}-vs-${route.carrierB}`] || [], title: `${route.compData.nameA} vs ${route.compData.nameB}: internet buying guide`, note: 'The comparison tool may show other providers and may not include both at every address. Recommendations in the tool are not our head-to-head ranking. Confirm availability and final terms before ordering.'} : null;
}
