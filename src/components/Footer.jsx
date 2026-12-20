import React from 'react';
import { BrandLogo } from './BrandLogo';
import { Wifi, ShieldCheck, PhoneCall, CheckCircle2, Lock, MapPin, Compass } from 'lucide-react';
import { DEFAULT_PHONE_NUMBER } from '../services/catalogService';
import { featuredMarkets } from '../data/featuredMarkets';
import territoryLinks from '../../seo/territoryLinks.json';

export function Footer({ 
  widgetMode = false,
  onNavigate, 
  onOpenAdminLogin,
  phoneNumber = DEFAULT_PHONE_NUMBER,
  onOpenCityDirectory,
  onSelectCity
}) {
  const telHref = `tel:${phoneNumber.replace(/\D/g, '')}`;
  return (
    <footer className="border-t border-slate-200 bg-slate-900 text-slate-400 text-xs pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-slate-800">
          
          {/* Brand Col */}
          <div className="md:col-span-4 space-y-3">
            <div className="flex items-center gap-2">
              <BrandLogo className="rounded bg-white" />
            </div>
            <p className="text-slate-400 text-xs leading-relaxed max-w-sm">
              Compare home internet options by location, price and speed. Use the carrier comparison tool to review plans and connect with the selected provider.
            </p>
            <div className="pt-1 flex items-center gap-2 text-xs text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              <span>Compare plans for your home</span>
            </div>
          </div>

          {/* Customer Navigation */}
          <div className="md:col-span-3 space-y-2">
            <h4 className="text-white font-bold uppercase tracking-wider text-xs">
              Quick Links
            </h4>
            <ul className="space-y-1.5 text-xs">
              <li>
                <button onClick={() => onNavigate('qualifier')} className="hover:text-white transition-colors">
                  Find Internet at My Address
                </button>
              </li>
              {onOpenCityDirectory && (
                <li>
                  <button 
                    onClick={onOpenCityDirectory} 
                    className="text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Browse 50 US States Directory</span>
                  </button>
                </li>
              )}
              <li>
                <button onClick={() => onNavigate('mover')} className="hover:text-white transition-colors">
                  Moving Guide &amp; Checklist
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('providers')} className="hover:text-white transition-colors">
                  Compare Internet Plans
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('faq')} className="hover:text-white transition-colors">
                  Frequently Asked Questions
                </button>
              </li>
            </ul>
          </div>

          {!widgetMode && (<div className="md:col-span-5 space-y-3"><h4 className="text-white font-bold">Phone Order Desk</h4><a href={telHref}>Call: {phoneNumber}</a></div>)}
          {widgetMode && (<div className="md:col-span-5 space-y-3"><h4 className="text-white font-bold uppercase tracking-wider">Find your next connection</h4><p className="text-sm leading-relaxed">Enter your service address in the comparison tool. Review the available offers and use the provider's contact or ordering link to take the next step.</p><a href="#internet-plans" className="inline-flex min-h-11 items-center rounded-lg bg-blue-600 px-5 py-3 font-bold text-white">Check Internet Plans</a></div>)}
        </div>

        {/* Crawlable Nationwide pSEO Directory Links for Googlebot & Users */}
        <div id="state-directory" className="mt-8 pt-6 border-b border-slate-800 pb-8 space-y-6">
          {/* Section A: 50 State Hubs Backbone */}
          <div>
            <div className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5 mb-2.5">
              <Compass className="w-3.5 h-3.5 text-cyan-400" />
              <span>Browse 50 US States Internet Directories</span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-10 gap-x-2 gap-y-1.5 text-[11px] text-slate-400">
              {[
                'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
                'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
                'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
                'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
                'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'
              ].map(st => (
                <a
                  key={st}
                  href={`/internet/${st.toLowerCase()}`}
                  onClick={(e) => {
                    if (onSelectCity) {
                      e.preventDefault();
                      onSelectCity(`/internet/${st.toLowerCase()}`);
                    }
                  }}
                  className="hover:text-cyan-300 transition-colors font-medium"
                >
                  {st} Internet
                </a>
              ))}
            </div>
          </div>

          {/* Section B: Popular Head-to-Head Carrier Comparisons */}
          <div>
            <div className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5 mb-2.5">
              <Compass className="w-3.5 h-3.5 text-amber-400" />
              <span>Popular Provider Comparisons</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-1.5 text-xs text-slate-400">
              {[
                { name: 'Spectrum vs AT&T', path: '/compare/spectrum-vs-att' },
                { name: 'AT&T vs Xfinity', path: '/compare/att-vs-comcast' },
                { name: 'Verizon vs T-Mobile 5G', path: '/compare/verizon-vs-tmobile' },
                { name: 'Frontier vs Spectrum', path: '/compare/frontier-vs-spectrum' },
                { name: 'Cox vs AT&T Fiber', path: '/compare/cox-vs-att' },
                { name: 'Starlink vs ViaSat', path: '/compare/starlink-vs-viasat' },
                { name: 'Optimum vs Verizon', path: '/compare/optimum-vs-verizon' },
                { name: 'EarthLink vs AT&T', path: '/compare/earthlink-vs-att' }
              ].map(comp => (
                <a
                  key={comp.path}
                  href={comp.path}
                  onClick={(e) => {
                    if (onSelectCity) {
                      e.preventDefault();
                      onSelectCity(comp.path);
                    }
                  }}
                  className="hover:text-amber-300 transition-colors truncate"
                >
                  {comp.name}
                </a>
              ))}
            </div>
          </div>

          {/* Section C: Top Metro Markets */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <div className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-cyan-400" />
                <span>Featured ZIP guides</span>
              </div>
              {onOpenCityDirectory && (
                <button
                  onClick={onOpenCityDirectory}
                  className="text-xs text-cyan-400 hover:text-cyan-300 font-bold underline"
                >
                  View Full 50-State Directory &rarr;
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-x-4 gap-y-2 text-xs text-slate-400">
              {[
                ...featuredMarkets,
                ...territoryLinks.map(link => ({name:link.label,path:link.path}))
              ].map(city => (
                <a
                  key={city.path}
                  href={city.path}
                  onClick={(e) => {
                    if (onSelectCity) {
                      e.preventDefault();
                      onSelectCity(city.path);
                    }
                  }}
                  className="hover:text-cyan-300 transition-colors truncate"
                >
                  Internet in {city.name}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Carrier Disclaimers & Trademarks */}
        <div className="mt-8 pt-2 text-[11px] text-slate-500 space-y-2 leading-relaxed">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pb-2 font-bold text-slate-400">
            <a href="/terms" className="hover:text-white transition-colors">
              Terms of Service
            </a>
            <a href="/privacy" className="hover:text-white transition-colors">
              Privacy Policy
            </a>
            <a href="/disclaimers" className="hover:text-white transition-colors">
              Disclaimers
            </a>
          </div>
          <p id="site-disclaimers">
            Trademarks: Verizon, T-Mobile, EarthLink, Starlink, AT&amp;T, Spectrum, Xfinity (Comcast), Frontier, Cox, Optimum, Ziply, DIRECTV, Mediacom, Astound, Kinetic, Metronet, Breezeline, TDS, WOW!, Clearwave, Altafiber, Buckeye, Bend, Hawaiian Telcom, Consolidated (Fidium), SmithVille, and ViaSat are registered trademarks of their respective owners.
          </p>
          <p id="site-terms">
            Home Tech Dealer Inc. is an independent consumer comparison marketplace. Pricing, gift cards, and technician availability are subject to carrier confirmation at your specific address.
          </p>
          <p id="site-privacy">
            Privacy Policy: information submitted through Home Tech Dealer Inc. forms is used to help compare internet options, verify service availability, and connect users with support for their requested services. Do not submit information you do not want used for service availability review.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-2 text-slate-400">
            <div className="flex items-center gap-2.5">
              <span>&copy; 2026 Home Tech Dealer Inc. All rights reserved.</span>
            </div>
            {!widgetMode && <div className="text-xs text-slate-400">Toll-Free Support &amp; Orders: {phoneNumber}</div>}
          </div>
        </div>
      </div>
    </footer>
  );
}
