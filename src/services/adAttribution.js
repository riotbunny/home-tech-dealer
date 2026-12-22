// Last explicit Meta paid-ad visit in this tab, for at most 30 minutes.
// Public advertising IDs only: never collect fbclid, customer data or addresses.
const KEY = 'htd:meta-ad:v1';
const TTL = 30 * 60 * 1000;
const ID = /^\d{5,30}$/;
const HOSTS = new Set(['www.hometechdealer.com', 'hometechdealer.com']);
let active = null;

export function createAdAttribution(win, now = Date.now) {
  let memory = null;
  const allowed = () => HOSTS.has(win?.location?.hostname) && win.location.protocol === 'https:' &&
    win.navigator?.doNotTrack !== '1' && win.navigator?.globalPrivacyControl !== true;
  const valid = value => value && ['campaign', 'adset', 'ad'].every(key => typeof value[key] === 'string' && ID.test(value[key]));
  const clear = () => {
    memory = null;
    try { win.sessionStorage.removeItem(KEY); } catch { /* Storage is optional. */ }
  };
  return {
    capture() {
      try {
        if (!allowed()) { clear(); return null; }
        const params = new URL(win.location.href).searchParams;
        const source = (params.get('utm_source') || '').toLowerCase();
        const medium = (params.get('utm_medium') || '').toLowerCase();
        // Another explicitly tagged visit supersedes a previous paid ad.
        if (params.has('utm_source') || params.has('utm_medium') || params.has('htd_ad_id')) {
          clear();
          const value = { campaign: params.get('htd_campaign_id'), adset: params.get('htd_adset_id'), ad: params.get('htd_ad_id') };
          if (!['facebook', 'instagram', 'meta', 'fb', 'ig'].includes(source) ||
              !['paid_social', 'paid', 'cpc'].includes(medium) || !valid(value)) return null;
          memory = { ...value, capturedAt: now() };
          try { win.sessionStorage.setItem(KEY, JSON.stringify(memory)); } catch { /* In-memory capture still works. */ }
        }
        return this.read();
      } catch { return null; }
    },
    read() {
      try {
        if (!allowed()) { clear(); return null; }
        let value = memory;
        if (!value) {
          try { value = JSON.parse(win.sessionStorage.getItem(KEY)); } catch { /* Ignore invalid or unavailable storage. */ }
        }
        const age = now() - value?.capturedAt;
        if (!valid(value) || !Number.isFinite(age) || age < 0 || age >= TTL) { clear(); return null; }
        memory = value;
        return { campaign: value.campaign, adset: value.adset, ad: value.ad };
      } catch { return null; } // Attribution must never interrupt shopping.
    }
  };
}

export function initializeAdAttribution(win = window) {
  active = createAdAttribution(win);
  active.capture();
}

export function getAdAttribution() { return active?.read() || null; }
