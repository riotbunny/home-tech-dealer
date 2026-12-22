// Visitor measurement has its own destination group. Existing Ads events,
// conversion configuration and the embedded ordering tool are not changed.
export const VISITOR_MEASUREMENT_ID = 'G-CL1J7BF453';
const HOSTS = new Set(['hometechdealer.com', 'www.hometechdealer.com']);
const CAMPAIGN_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id'];
const PUBLIC_PATH = /^\/(?:internet(?:\/[a-z0-9-]+){0,4}|compare\/[a-z0-9-]+|providers?(?:\/[a-z0-9-]+){0,4}|terms|privacy|disclaimers)?\/?$/i;

export function analyticsLocation(href) {
  try {
    const url = new URL(href);
    if (url.protocol !== 'https:' || !HOSTS.has(url.hostname) || !PUBLIC_PATH.test(url.pathname)) return null;
    const safe = new URL(url.pathname, url.origin);
    for (const key of CAMPAIGN_KEYS) {
      const value = url.searchParams.get(key);
      // Public campaign labels only; no addresses, emails, click IDs or hashes.
      if (value && /^[a-z0-9][a-z0-9_-]{0,79}$/i.test(value)) safe.searchParams.set(key, value);
    }
    return safe.href;
  } catch { return null; }
}

export function analyticsReferrer(referrer) {
  try {
    const url = new URL(referrer);
    return /^https?:$/.test(url.protocol) ? `${url.origin}/` : '';
  } catch { return ''; }
}

export function createVisitorAnalytics(win) {
  if (!win || typeof win.gtag !== 'function' || win.navigator?.doNotTrack === '1' || win.navigator?.globalPrivacyControl === true) return null;
  let previousLocation;
  return {
    trackPageView() {
      try {
        const pageLocation = analyticsLocation(win.location.href);
        if (!pageLocation || pageLocation === previousLocation) return false;
        const pageReferrer = previousLocation ? new URL(previousLocation).origin + '/' : analyticsReferrer(win.document.referrer);
        // Destination-scoped settings avoid changing Google Ads defaults.
        win.gtag('config', VISITOR_MEASUREMENT_ID, {
          groups: 'visitor_analytics',
          send_page_view: false,
          allow_google_signals: false,
          allow_ad_personalization_signals: false,
          page_location: pageLocation,
          page_referrer: pageReferrer
        });
        win.gtag('event', 'page_view', {
          send_to: VISITOR_MEASUREMENT_ID,
          page_location: pageLocation,
          page_referrer: pageReferrer,
          page_title: win.document.title
        });
        previousLocation = pageLocation;
        return true;
      } catch { return false; } // Measurement failures must never interrupt shopping.
    }
  };
}

let visitorAnalytics;
export function initializeVisitorAnalytics(win = window) {
  visitorAnalytics = createVisitorAnalytics(win);
  visitorAnalytics?.trackPageView();
}

export function trackVisitorPageView() {
  visitorAnalytics?.trackPageView();
}
