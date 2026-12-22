import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../public/carrier-widget.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../public/carrier-widget.html', import.meta.url), 'utf8');

function loadWidget(page, zip = '85351', extras = {}, preferences = {}) {
  const placeholder = { dataset: {}, querySelector: () => null };
  let loadedDataset;
  let vendorUrl;
  const body = { append(script) { loadedDataset = { ...placeholder.dataset }; vendorUrl = script.src; } };
  runInNewContext(source, {
    URLSearchParams,
    navigator: preferences,
    location: { origin: 'https://www.hometechdealer.com', search: `?${new URLSearchParams({ page, zip, city: 'Sun City', state: 'AZ', ...extras })}` },
    document: {
      body,
      getElementById: () => ({}),
      querySelector: () => placeholder,
      createElement: () => ({ addEventListener() {} })
    },
    parent: { postMessage() {} },
    setTimeout: () => 1,
    clearTimeout() {},
    MutationObserver: class { observe() {} },
    ResizeObserver: class { observe() {} }
  });
  return { dataset: loadedDataset, vendorUrl };
}

test('page attribution reaches vendor initialization while ZIP/location/theme stay intact', () => {
  for (const page of ['/', '/internet', '/internet/local', '/internet/az', '/internet/az/sun-city', '/internet/az/sun-city/85351', '/compare/att-vs-comcast', '/providers/att', '/providers/spectrum/austin-tx', '/provider/att/tx/austin']) {
    const { dataset, vendorUrl } = loadWidget(page);
    assert.equal(dataset.subId2, page);
    assert.equal(dataset.subId, '85351');
    assert.equal(dataset.zip, '85351');
    assert.equal(dataset.city, 'Sun City');
    assert.equal(dataset.state, 'AZ');
    assert.equal(dataset.themeMode, 'light');
    assert.equal(vendorUrl, 'https://static.myfinance.com/embed/myFinance.js?htd=20261205');
  }
});

test('numeric ad IDs reach supported vendor fields without changing page or ZIP attribution', () => {
  const extras = { htd_campaign_id: '120252515821970329', htd_adset_id: '120252515821980329', htd_ad_id: '120252515821990329' };
  const { dataset } = loadWidget('/internet/az/sun-city/85351', '85351', extras);
  assert.equal(dataset.subId3, extras.htd_campaign_id);
  assert.equal(dataset.subId4, extras.htd_adset_id);
  assert.equal(dataset.subId5, extras.htd_ad_id);
  assert.equal(dataset.subId2, '/internet/az/sun-city/85351');
  assert.equal(dataset.subId, '85351');
  for (const invalid of [{ ...extras, htd_ad_id: '{{ad.id}}' }, { ...extras, htd_ad_id: 'person@example.com' }, { htd_ad_id: '12345' }]) {
    const bad = loadWidget('/', '85351', invalid).dataset;
    assert.equal(bad.subId3, undefined);
    assert.equal(bad.subId4, undefined);
    assert.equal(bad.subId5, undefined);
  }
  for (const preferences of [{ doNotTrack: '1' }, { globalPrivacyControl: true }]) {
    const optedOut = loadWidget('/', '85351', extras, preferences).dataset;
    assert.equal(optedOut.subId5, undefined);
    assert.equal(optedOut.subId, '85351');
  }
});

test('unexpected URLs and personal/query data are omitted without blocking the widget', () => {
  for (const page of ['', 'https://example.com/', '//example.com', '/?email=person@example.com', '/internet/az/sun-city/85351?address=123', '/internet/local#address', '/admin', '/internet/az/../admin', '/internet/az/%61', '/providers/' + 'a'.repeat(201)]) {
    const { dataset, vendorUrl } = loadWidget(page);
    assert.equal(dataset.subId2, undefined, page);
    assert.ok(vendorUrl);
    assert.equal(dataset.zip, '85351');
  }
});

test('missing ZIP does not become fabricated serviceability data or prevent page attribution', () => {
  const { dataset } = loadWidget('/compare/att-vs-comcast', '');
  assert.equal(dataset.subId, undefined);
  assert.equal(dataset.zip, undefined);
  assert.equal(dataset.subId2, '/compare/att-vs-comcast');
  assert.doesNotMatch(html, /data-sub-id2="PubSubID2"/);
});
