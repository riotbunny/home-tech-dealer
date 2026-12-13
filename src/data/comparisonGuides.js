// Editorial guidance, not live offers. Original sources checked December 12, 2026; T-Mobile Fiber and Xfinity label guidance rechecked December 13, 2026.
// Never infer that both providers are offered at the visitor's address.
export const COMPARISON_GUIDES = {
  'verizon-vs-tmobile': {
    focus: 'Verizon vs T-Mobile: check the connection before the speed',
    advice: 'Verizon offers Fios fiber and fixed-wireless home internet; T-Mobile offers 5G home internet and a separate Fiber service in selected markets. Check which product is actually offered at your address before comparing them. For wireless plans, gateway placement and local network conditions matter alongside the advertised download range. For a fiber offer from either provider, compare the upload speed and installation requirements with the wireless option; do not assume either fiber product is offered locally.',
    questions: ['Is each offer fiber to the home, 5G Home or another home-internet product?', 'What download and upload ranges apply to each address-qualified plan?', 'Where can I place the gateway, and what happens if indoor reception is weak?', 'Does the quoted bill require a separate mobile plan or payment discount?'],
    sources: [{label:'Verizon home internet availability',url:'https://www.verizon.com/home/internet/fios-fastest-internet/availability/'},{label:'T-Mobile home internet eligibility',url:'https://www.t-mobile.com/home-internet/eligibility.html'},{label:'T-Mobile Fiber availability',url:'https://www.t-mobile.com/home-internet/fiber/availability'}]
  },
  'cox-vs-att': {
    focus: 'Cox vs AT&T: compare the service delivered to the home',
    advice: 'A provider name alone does not identify the connection. Cox describes fiber-powered connections and fiber-to-the-home in selected areas; AT&T availability can include Fiber or Internet Air. Match the exact products in your address results. For video calls and large file transfers, compare upload performance as well as download speed. Ask for the ongoing bill, equipment cost and any data-policy charges before choosing.',
    questions: ['Which connection type does each offer use at my address?', 'What upload speed is included in the quoted download tier?', 'Are equipment and any data-policy charges included in the monthly total?', 'What brand, billing company and support contact will appear on my order?'],
    sources: [{label:'Cox connection and installation information',url:'https://www.cox.com/residential/internet/fiber.html'},{label:'AT&T internet availability',url:'https://www.att.com/internet/availability/'}]
  },
  'frontier-vs-spectrum': {
    focus: 'Frontier vs Spectrum: distinguish fiber from fiber-powered service',
    advice: 'Check whether Frontier Fiber is orderable at the exact home rather than only announced for the area. Spectrum describes a fiber-powered hybrid fiber-coax network, with fiber options depending on location. Compare the actual connection and upload tier on each offer; the word fiber in an advertisement does not establish the same installation or performance. Review the recurring bill and installation arrangements separately.',
    questions: ['Can Frontier accept an order now, or is the address on a future build list?', 'Is the Spectrum offer fiber to the home or a hybrid fiber-coax connection?', 'What upload tier, equipment and ongoing monthly price apply?', 'Do I need a technician, property permission or new wiring?'],
    sources: [{label:'Frontier internet availability',url:'https://frontier.com/'},{label:'Spectrum internet connection information',url:'https://www.spectrum.com/internet'}]
  },
  'spectrum-vs-att': {
    focus: 'Spectrum vs AT&T: compare the address-qualified products',
    advice: 'AT&T Fiber and AT&T Internet Air are different products, so first identify the AT&T offer for your home. Spectrum describes fiber-powered service using hybrid fiber-coax infrastructure, with fiber options depending on location. Compare the two qualified plans using upload and download speed, equipment, installation and the ongoing monthly bill. A mobile bundle or introductory discount can change which price applies to you.',
    questions: ['Is AT&T Fiber, Internet Air or another service available at this address?', 'Which connection and upload tier are included in the Spectrum offer?', 'What will each bill be after introductory discounts or bundle conditions?', 'Which equipment and installation costs must I pay before activation?'],
    sources: [{label:'Spectrum internet information',url:'https://www.spectrum.com/internet'},{label:'AT&T internet availability',url:'https://www.att.com/internet/availability/'}]
  },
  'att-vs-comcast': {
    focus: 'AT&T vs Xfinity (Comcast): compare the full bill and upload requirements',
    advice: 'Start with an address check for each provider. Confirm which AT&T product and Xfinity connection are offered, then compare upload speed alongside the advertised download tier. If you upload work files or use several video calls at once, that distinction can matter more than choosing the largest download number. Use each quoted plan’s Broadband Facts label to compare typical download and upload speeds, latency, included data, monthly charges and one-time fees. Review introductory and ongoing charges, equipment, discount requirements and installation before switching.',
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
    focus: 'EarthLink vs AT&T: compare who supplies and supports the plan',
    advice: 'Check each provider separately at the full address and identify the connection offered. Ask who bills you, handles technical support and supplies the equipment for each quote. Do not assume that similar speed tiers or shared local infrastructure mean identical terms. Compare the ongoing total, installation process, any agreement and cancellation costs before choosing the plan that fits your household.',
    questions: ['What connection and speed tier can each provider supply at my address?', 'Who handles billing, support and equipment for the selected order?', 'What are the recurring and one-time costs?', 'Are there agreement, cancellation or equipment-return obligations?'],
    sources: [{label:'EarthLink internet information',url:'https://www.earthlink.net/'},{label:'AT&T internet availability',url:'https://www.att.com/internet/availability/'}]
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
