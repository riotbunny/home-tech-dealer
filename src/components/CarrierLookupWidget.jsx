import React, { useEffect, useRef, useState } from 'react';
import { getAdAttribution } from '../services/adAttribution';

export function CarrierLookupWidget({ zip = '', city = '', state = '' }) {
  const frame = useRef(null);
  const [height, setHeight] = useState(700);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  // Attribute this widget instance to its page, without query strings or hashes.
  // Freeze through retries and geolocation updates; route changes remount it.
  const [attributionPage] = useState(() => window.location.pathname);
  const [adAttribution] = useState(getAdAttribution);
  const adQuery = adAttribution ? `&htd_campaign_id=${adAttribution.campaign}&htd_adset_id=${adAttribution.adset}&htd_ad_id=${adAttribution.ad}` : '';
  // Keep a shopper's entered location/results when the parent geolocation resolves.
  const [initialLocation] = useState(() => ({ zip: /^\d{5}$/.test(zip) ? zip : '', city, state }));
  useEffect(() => {
    const receive = (event) => {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return;
      const data = event.data;
      if (data?.type === 'htd:carrier-widget-height' && Number.isFinite(data.height) && data.height > 0) {
        setHeight(Math.max(350, Math.min(100000, Math.ceil(data.height))));
      } else if (data?.type === 'htd:carrier-widget-error') setFailed(true);
      else if (data?.type === 'htd:carrier-widget-ready') setFailed(false);
    };
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, []);
  return (
    <div className="carrier-lookup">
      <div className="mb-4 px-4 sm:px-0" data-nosnippet="">
        <p className="font-semibold">Get more accurate options for your home</p>
        <p className="mt-1 text-sm leading-relaxed">Tap or click your city/ZIP or the pencil icon below to enter your full service address.</p>
      </div>
      <iframe
        ref={frame}
        title="Compare local internet plans"
        src={`/carrier-widget.html?zip=${encodeURIComponent(initialLocation.zip)}&city=${encodeURIComponent(initialLocation.city)}&state=${encodeURIComponent(initialLocation.state)}&page=${encodeURIComponent(attributionPage)}&attempt=${attempt}${adQuery}`}
        style={{ height }}
        className="carrier-lookup-frame"
        referrerPolicy="strict-origin-when-cross-origin"
      />
      <div className="carrier-lookup-retry" data-nosnippet="">
        {failed && <p role="status">Having trouble loading plans? Reload the comparison tool to try again.</p>}
        <button type="button" onClick={() => { setFailed(false); setHeight(700); setAttempt(value => value + 1); }}>Reload comparison tool</button>
      </div>
    </div>
  );
}
