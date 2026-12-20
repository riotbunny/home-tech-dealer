// Editorial candidates only. Eligibility comes from the address search.
const sources = {
  att: ['AT&T', 'https://www.att.com/internet/'],
  verizon: ['Verizon', 'https://www.verizon.com/home/internet/'],
  tmobile: ['T-Mobile', 'https://www.t-mobile.com/home-internet'],
  comcast: ['Xfinity', 'https://www.xfinity.com/learn/internet-service'],
  spectrum: ['Spectrum', 'https://www.spectrum.com/internet'],
  starlink: ['Starlink', 'https://www.starlink.com/residential']
};

function pair(a,b,tag,summary,focus,advice,questions) {
  const nameA = sources[a][0], nameB = sources[b][0];
  return {
    id: a + '-vs-' + b, carrierA:a, carrierB:b, nameA, nameB, tag,
    intro: {headline: nameA + ' vs ' + nameB + ' home internet', summary},
    guide: {focus, advice, questions, sources:[a,b].map(id=>({
      label:sources[id][0] + ' residential internet', url:sources[id][1]
    }))}
  };
}

export const expandedComparisons = [
  pair('att','tmobile','Fiber or 5G',
    'If AT&T Fiber is available, compare its upload speed with T-Mobile 5G for video calls. If the AT&T quote says Internet Air, test both wireless options indoors.',
    'Can a wireless connection handle two people working from home?',
    'Run a video call on one laptop while a second device backs up a large file. Check whether voices break up or screen sharing freezes. Repeat during the busiest hour of your workday. With two wireless quotes, try each gateway in its own best location. If either quote includes fiber, ask where the installer can bring the line into your home.',
    ['Which AT&T product is listed on the order?', 'Does T-Mobile offer 5G or fiber at this unit?', 'What upload speed does each plan label show?', 'When must a trial gateway be returned?']),
  pair('spectrum','tmobile','Switching from cable',
    'Before replacing Spectrum cable with T-Mobile 5G, test the gateway during your busiest evening and check which bundle discounts you would lose.',
    'How much would cutting the cable bundle actually save?',
    'Ask Spectrum for the price of the services you would keep after dropping internet. Add that to the T-Mobile quote and compare the result with your current total. For example, a $20 monthly internet saving shrinks to $5 if another service rises by $15. Keep a return receipt for any rented equipment.',
    ['Can I keep TV separately?', 'Does the T-Mobile rate require a mobile line?', 'Can I test reception before cancelling cable?', 'Which modem or router must I return?']),
  pair('comcast','tmobile','Equipment and setup',
    'Compare the full Xfinity bill with T-Mobile 5G including equipment. A working cable outlet and a strong indoor wireless signal solve different setup problems.',
    'Can you get online without an installation visit?',
    'Ask Xfinity to confirm that the outlet in your unit is active and whether your modem is approved for the quoted tier. For T-Mobile 5G, find a gateway location with reliable reception, then test Wi-Fi at your desk. If the desk is slow, try Ethernet near the gateway before buying more Wi-Fi equipment.',
    ['Can Xfinity activate my existing outlet?', 'Is equipment included for the full term?', 'Where can I place the 5G gateway?', 'What does a technician visit cost if setup fails?']),
  pair('att','verizon','Uploads and installation',
    'Compare AT&T Fiber with Verizon Fios by upload speed and installation date. For Internet Air or Verizon 5G Home, check indoor reception before switching.',
    'Which connection suits frequent large uploads?',
    'A 10 GB video takes about 67 minutes to send at 20 Mbps or 13 minutes at 100 Mbps under ideal conditions. These are sample speeds. Use the typical upload figure from each label and allow extra time for congestion. For a move, ask whether the previous resident left a usable fiber terminal and whether activation requires an appointment.',
    ['Is each quote for fiber or wireless?', 'What is the typical upload speed?', 'Does the building already have a fiber terminal?', 'What is the earliest confirmed activation date?']),
  pair('spectrum','verizon','Gaming and streaming',
    'Check whether Verizon offers Fios or 5G Home. For gaming, compare evening latency while another device streams, alongside the Spectrum connection at your address.',
    'Will a faster download tier fix lag?',
    'A larger download allowance per second can help a busy home, but a game also depends on how consistently packets arrive. Compare the same game region over Ethernet. Record ping with the house quiet, then start a cloud backup and repeat. If only Wi-Fi tests struggle, try moving the router before paying for a different tier.',
    ['Does Verizon list Fios or 5G Home?', 'Which Spectrum connection reaches my unit?', 'What latency does each label report?', 'Can I use Ethernet where I play?']),
  pair('comcast','verizon','Moving and mobile discounts',
    'For a move, compare the Xfinity activation date with Verizon Fios or 5G Home. Include changes to your phone bill when comparing discounts.',
    'Does moving your mobile lines reduce household costs?',
    'Write down the price of internet alone and the price with eligible phone lines. Add the mobile cost to each scenario and account for any remaining device payments. A $15 internet discount with a $25 increase in mobile costs adds $120 over twelve months. Compare quotes for the same number of lines.',
    ['Is the new address eligible for the same Xfinity plan?', 'Which Verizon product can be activated there?', 'Which mobile tier keeps the discount?', 'Will service overlap generate two bills?']),
  pair('spectrum','comcast','Comparing two addresses',
    'Moving between Spectrum and Xfinity areas? Check each address separately. A plan you can order at one home may be unavailable across town.',
    'What should you budget for the moving month?',
    'Get a final service date and bill estimate for the old home. Add the new activation charge, equipment shipping and the first month of service. Compare that total separately from the ongoing rate. If the new home has a cable outlet, ask whether it connects to the provider you selected before choosing self-installation.',
    ['Which provider accepts the new unit number?', 'Can I transfer my existing equipment?', 'Will my old bill be prorated?', 'How long does the new customer price last?']),
  pair('starlink','tmobile','Rural coverage',
    'For rural homes, check the sky view for Starlink and indoor cellular reception for T-Mobile 5G. Either site constraint can rule out a plan before price matters.',
    'What can you check before buying hardware?',
    'Check for trees or rooflines around the proposed satellite location and permission to mount equipment. For 5G, confirm home internet eligibility separately from phone coverage. Include mounting, cable routing and any required hardware in the first-year cost. A $300 setup difference takes a year to recover at $25 in monthly savings.',
    ['Is there a clear mounting location?', 'Can I route the cable to the router?', 'Does the address qualify for T-Mobile home service?', 'What hardware costs are refundable?'])
];

// Each pair has one canonical URL.
