(() => {
  // Isolate the vendor's DOM and lifecycle from React and Google phone replacement.
  const status = document.getElementById('status');
  const placeholder = document.querySelector('.myFinance-widget');
  const params = new URLSearchParams(location.search);
  const zip = params.get('zip');
  // Preserve the original reporting field; data-zip separately seeds market results.
  if (/^\d{5}$/.test(zip || '')) { placeholder.dataset.subId = zip; placeholder.dataset.zip = zip; }
  // The existing MyFinance loader supports data-sub-id2. Keep ZIP in Sub ID1;
  // use Sub ID2 only for a public page path, never a full URL or query string.
  const page = params.get('page') || '';
  const publicPage = /^(?:\/|\/internet(?:\/local|\/[a-z]{2}(?:\/[a-z0-9]+(?:-[a-z0-9]+)*(?:\/\d{5})?)?)?|\/compare\/[a-z0-9]+(?:-[a-z0-9]+)*|\/providers?\/[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*){0,2})$/;
  if (page.length <= 200 && publicPage.test(page)) placeholder.dataset.subId2 = page;
  // Supported vendor reporting fields, independent of availability and checkout.
  // Require a complete numeric tuple; do not forward arbitrary URL parameters.
  const adIds = ['htd_campaign_id', 'htd_adset_id', 'htd_ad_id'].map(key => params.get(key));
  if (navigator.doNotTrack !== '1' && navigator.globalPrivacyControl !== true &&
      adIds.every(value => /^\d{5,30}$/.test(value || ''))) {
    [placeholder.dataset.subId3, placeholder.dataset.subId4, placeholder.dataset.subId5] = adIds;
  }
  // These location/theme attributes are supported by the vendor embed.
  if (params.get('city')) placeholder.dataset.city = params.get('city').slice(0, 100);
  if (/^[A-Z]{2}$/.test(params.get('state') || '')) placeholder.dataset.state = params.get('state');
  placeholder.dataset.themeMode = 'light';
  let lastHeight = 0;
  let ready = false;
  const report = () => {
    const height = Math.ceil(Math.max(document.body.scrollHeight, document.body.getBoundingClientRect().height));
    if (height !== lastHeight) {
      lastHeight = height;
      parent.postMessage({ type: 'htd:carrier-widget-height', height }, location.origin);
    }
  };
  const timer = setTimeout(() => {
    if (ready) return;
    status.hidden = false;
    status.textContent = 'The comparison tool is taking longer than expected. Try reloading it below.';
    parent.postMessage({ type: 'htd:carrier-widget-error' }, location.origin);
  }, 45000);
  const observer = new MutationObserver(() => {
    const frame = placeholder.querySelector('iframe');
    if (!frame || frame.dataset.htdObserved) return;
    frame.dataset.htdObserved = 'true';
    frame.title = 'Local internet providers, plans and ordering options';
    frame.addEventListener('load', () => {
      ready = true;
      clearTimeout(timer);
      status.hidden = true;
      parent.postMessage({ type: 'htd:carrier-widget-ready' }, location.origin);
      report();
    });
  });
  observer.observe(placeholder, { childList: true, subtree: true });
  new ResizeObserver(report).observe(document.body);
  const script = document.createElement('script');
  script.async = true;
  script.charset = 'utf-8';
  // Versioned URL avoids the stale, incorrectly decoded cached vendor response.
  script.src = 'https://static.myfinance.com/embed/myFinance.js?htd=20261205';
  script.addEventListener('error', () => {
    clearTimeout(timer);
    status.textContent = 'The carrier comparison tool could not load. Please try again, or check whether a content blocker is preventing it.';
    parent.postMessage({ type: 'htd:carrier-widget-error' }, location.origin);
  });
  document.body.append(script);
})();
