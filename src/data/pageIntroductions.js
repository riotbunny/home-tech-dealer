// Exact-page editorial copy. These entries do not create routes or seed a location.
const introductions = {
  '/internet/tx/brownsville/78522': {
    headline: 'Internet providers in Brownsville, TX 78522',
    summary: 'Enter your street address to check available plans. Compare monthly prices, speeds and equipment fees before you order.'
  },
  '/internet/tx/el-paso/79904': {
    headline: 'Internet providers in El Paso, TX 79904',
    summary: 'Check which plans serve your address. Compare upload speeds, installation costs and what you’ll pay after any promotion ends.'
  },
  '/internet/il/chicago': {
    headline: 'Which internet providers offer fiber in Chicago?',
    summary: 'AT&T offers fiber in parts of Chicago. Enter your street address and unit to check your options, then compare upload speeds with cable or wireless plans.'
  },
  '/internet/il/chicago/60601': {
    headline: 'Internet for your Chicago apartment in 60601',
    summary: 'Enter your unit number to check plans. Ask your building what service is included in rent or association fees before you pay for a second connection.'
  },
  '/internet/id/boise/83703': {
    headline: 'Compare cable internet providers in Boise 83703',
    summary: 'Want internet without TV? Check your address for standalone plans, then compare the monthly bill with modem and Wi-Fi equipment included.'
  },
  '/internet/tn/nashville/37201': {
    headline: 'Compare TV and internet options in Nashville 37201',
    summary: 'Start with an internet-only quote below. Ask the provider for a bundle with your channels and compare the difference with what you spend on streaming.'
  },
  '/internet/pa/philadelphia/19107': {
    headline: 'Cable and internet providers in Philadelphia 19107',
    summary: 'Cable internet can be sold separately from TV. Check internet plans for your building and ask the provider for a separate TV quote if you want both.'
  },
  '/compare/verizon-vs-tmobile': {
    headline: 'Verizon or T-Mobile for gaming?',
    summary: 'Neither carrier has the lowest ping everywhere. Compare typical latency in milliseconds on each home plan’s Broadband Facts label. Lower is better for gaming.'
  },
  '/compare/att-vs-comcast': {
    headline: 'AT&T vs Xfinity internet',
    summary: 'Check whether AT&T offers Fiber or Internet Air at your address. Compare that specific plan with Xfinity on upload speed, equipment fees and first-year cost.'
  },
  '/internet/tx/dallas/75201': {
    headline: 'Compare cable internet and TV options in Dallas 75201',
    summary: 'In a Dallas apartment, check your lease for mandatory internet charges first. Enter your unit number and compare the cost of adding TV with buying it separately.'
  },
  '/internet/tx/houston/77033': {
    headline: 'Compare internet providers in Houston 77033',
    summary: 'A neighbor in 77033 may have different options. Check your full Houston address, then compare installation fees and the monthly price after discounts end.'
  },
  '/compare/frontier-vs-spectrum': {
    headline: 'Frontier vs Spectrum: compare home internet',
    summary: 'Start with the connection offered at your address. Compare fiber or cable, upload speeds and the full monthly bill before choosing a plan.'
  },
  '/compare/earthlink-vs-att': {
    headline: 'EarthLink vs AT&T: compare plans, costs and support',
    summary: 'Similar speeds do not guarantee the same deal. Compare the connection, equipment, billing and support included in each offer for your address.'
  },
  '/compare/cox-vs-att': {
    headline: 'Cox vs AT&T: compare your home internet options',
    summary: 'Cox is now Spectrum. Compare the connection and terms in your current quote with the AT&T product available at your address.'
  },
  '/compare/spectrum-vs-att': {
    headline: 'Spectrum vs AT&T: compare connections and costs',
    summary: 'Check whether your AT&T option is Fiber or Internet Air, then compare it with the Spectrum connection, upload speeds and total price offered at your address.'
  }
};

export function getPageIntroduction(route) {
  return route?.compData?.intro || introductions[route?.canonicalPath] || {
    headline: 'Find internet that fits your home and budget.',
    summary: 'Check options for your address, compare prices and speeds, and sign up online.'
  };
}
