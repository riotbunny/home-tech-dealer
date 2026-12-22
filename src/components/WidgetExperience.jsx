import { QuoteCalculator } from './QuoteCalculator';
import { showQuotes } from '../data/quoteMath.js';
import React, { useEffect } from 'react';
import { LocalMarketGuide } from './LocalMarketGuide';
import { BrandLogo } from './BrandLogo';
import { BreadcrumbNav } from './BreadcrumbNav';
import { Footer } from './Footer';
import { CarrierLookupWidget } from './CarrierLookupWidget';
import { PublishedMarketLinks } from './PublishedMarketLinks';
import { getPageIntroduction } from '../data/pageIntroductions';
import { CURATED_CITIES, createCitySlug, resolveLocationRoute } from '../data/usCitiesData';
import './widgetExperience.css';

export function WidgetExperience({ routeData, isPaidLocal, cityName, state, zip, onNavigateCity, onOpenCityDirectory }) {
  const initialRoute = routeData || resolveLocationRoute(window.location.pathname);
  cityName = cityName || initialRoute?.cityName || '';
  state = state || initialRoute?.state || '';
  zip = zip || initialRoute?.zip || '';
  routeData = initialRoute;
  const introduction = getPageIntroduction(routeData);
  const city = !['state', 'compare'].includes(routeData?.routeType) && state !== 'USA' && cityName && !/^your (area|local)$/i.test(cityName) ? cityName : '';
  const marketZip = zip || CURATED_CITIES.find(item => item.state === state && item.city.toLowerCase() === city.toLowerCase())?.zip || '';
  const cities = CURATED_CITIES.filter(item => item.state === state).slice(0, 12);
  useEffect(() => {
    if (!isPaidLocal) return;
    const previousTitle = document.title;
    document.title = 'Compare Internet Plans at Your Address | HomeTechDealer';
    const description = document.querySelector('meta[name="description"]');
    const previousDescription = description?.content;
    if (description) description.content = 'Find local internet options, compare prices and speeds, and connect with a provider using our carrier comparison tool.';
    let canonical = document.querySelector('link[rel="canonical"]');
    const previousCanonical = canonical?.getAttribute('href');
    const created = !canonical;
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.append(canonical); }
    canonical.href = 'https://www.hometechdealer.com/internet/local';
    return () => { document.title = previousTitle; if (description) description.content = previousDescription; if (created) canonical.remove(); else canonical.setAttribute('href', previousCanonical); };
  }, [isPaidLocal]);
  const navigateSection = (tab) => {
    const target = document.getElementById(tab === 'mover' ? 'moving-guide' : tab === 'faq' ? 'shopping-help' : 'internet-plans');
    target?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    target?.focus({ preventScroll: true });
  };
  return (
    <div className="widget-site">
      <header className="widget-header"><div className="widget-shell widget-header-inner">
        <a href="/" aria-label="HomeTechDealer home"><BrandLogo /></a>
        <nav aria-label="Main navigation"><a href="#internet-plans">Find Plans</a><a href="#moving-guide" className="widget-desktop-link">Moving Guide</a><a href="#shopping-help" className="widget-desktop-link">FAQs &amp; Help</a><button type="button" onClick={onOpenCityDirectory} className="widget-desktop-link">Locations</button></nav>
      </div></header>
      <main>
        {!isPaidLocal && <BreadcrumbNav routeData={routeData} onNavigate={onNavigateCity} />}
        <section className="widget-shell widget-intro">
          {!isPaidLocal && routeData?.canonicalPath === '/internet/az/sun-city/85351' && <p className="widget-location-label">{routeData.cityName}, {routeData.stateName} · {routeData.zip}</p>}
          <h1>{introduction.headline}</h1>
          <p className="widget-intro-copy">{introduction.summary}</p>
          {!isPaidLocal && showQuotes(routeData) && <a className={routeData.routeType === 'compare' ? 'quote-button' : 'quote-link'} href="#quote-cost">{routeData.routeType === 'compare' ? 'Compare first-year costs' : 'Compare two quotes for the first year'}</a>}
        </section>
        <section id="internet-plans" tabIndex={-1} className="widget-shell widget-results" aria-label="Internet plan comparison">
          <CarrierLookupWidget key={window.location.pathname} zip={marketZip} city={city} state={state === 'USA' ? '' : state} />
          <p className="widget-disclosure">Comparison results and provider contact options are supplied by Allconnect / MyFinance. Information entered into the tool is handled by that service. Review its advertiser disclosure and privacy policy. Confirm final availability, prices and installation with the selected provider.</p>
        </section>
        {!isPaidLocal && showQuotes(routeData) && <QuoteCalculator key={routeData.canonicalPath} route={routeData} />}
        <div id="shopping-help" tabIndex={-1} className="widget-local-guide"><LocalMarketGuide widgetMode routeData={routeData} cityName={city} state={state} zip={zip} /></div>
        <section className="widget-shell widget-guide" id="moving-guide" tabIndex={-1}>
          <div><h2>Moving to a new address?</h2><p>Check your new home before cancelling your current service. Include your unit number and ask your selected provider about self-installation, equipment delivery and available installation dates.</p><a href="#internet-plans">Check plans for your new home</a></div>
        </section>
        {(cities.length > 0 || (state && state !== 'USA')) && <nav className="widget-shell widget-cities" aria-label="City guides"><h2>Explore {routeData?.stateName || state} cities</h2><div>{cities.map(item => <a key={item.city} href={`/internet/${item.state.toLowerCase()}/${createCitySlug(item.city)}`}>{item.city}, {item.state}</a>)}</div><PublishedMarketLinks routeData={routeData} /></nav>}
      </main>
      <Footer widgetMode onNavigate={navigateSection} onOpenCityDirectory={onOpenCityDirectory} onSelectCity={onNavigateCity} />
    </div>
  );
}
