// Only display names belong here. The catalog's example prices are not live offers.
export const choices = {
  att:'AT&T', altafiber:'altafiber', astound:'Astound', bend:'Bend Broadband',
  breezeline:'Breezeline', buckeye:'Buckeye Broadband', clearwave:'Clearwave Fiber',
  consolidated:'Consolidated Communications', cox:'Cox', earthlink:'EarthLink',
  frontier:'Frontier', hawaiian:'Hawaiian Telcom', windstream:'Kinetic (Windstream)',
  mediacom:'Mediacom', metronet:'Metronet', optimum:'Optimum', smithville:'Smithville',
  spectrum:'Spectrum', starlink:'Starlink', tds:'TDS', tmobile:'T-Mobile',
  verizon:'Verizon', viasat:'Viasat', wow:'WOW!', comcast:'Xfinity', ziply:'Ziply Fiber'
};

export function yearCents({monthly, months, later, equipment, setup}) {
  const valid = v => /^\d{1,6}(\.\d{1,2})?$/.test(v);
  if (!/^(?:[1-9]|1[012])$/.test(months) ||
      ![monthly, equipment, setup, ...(months === '12' ? [] : [later])].every(valid)) return null;
  const cents = n => Math.round(Number(n)*100);
  return cents(monthly)*months + (months==='12' ? 0 : cents(later)*(12-months))
    + cents(equipment)*12 + cents(setup);
}

export function showQuotes(route) {
  return route?.routeType === 'compare' ||
    ['/internet/tx/dallas/75201','/internet/tx/houston/77033'].includes(route?.canonicalPath);
}
