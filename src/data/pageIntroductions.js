// Exact-page editorial copy. These entries do not create routes or seed a location.
const introductions = {
  '/internet/tx/dallas/75201': {
    headline: 'Compare cable internet and TV options in Dallas',
    summary: 'Find internet plans for your Dallas address. If you also want TV, compare channels, equipment and the full package price with your selected provider.'
  },
  '/internet/tx/houston/77033': {
    headline: 'Compare internet providers in Houston',
    summary: 'Check plans for your Houston address, compare prices, speeds and equipment costs, then sign up online.'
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
  return introductions[route?.canonicalPath] || {
    headline: 'Find internet that fits your home and budget.',
    summary: 'Check options for your address, compare prices and speeds, and sign up online.'
  };
}
