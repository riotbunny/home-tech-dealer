import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../public/carrier-widget.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../public/carrier-widget.html', import.meta.url), 'utf8');

function loadWidget(page, zip = '85351') {
  const placeholder = { dataset: {}, querySelector: () => null };
  let loadedDataset;
  let vendorUrl;
  const body = { append(script) { loadedDataset = { ...placeholder.dataset }; vendorUrl = script.src; } };
  runInNewContext(source, {
    URLSearchParams,
    location: { origin: 'https://www.hometechdealer.com', search: `?${new URLSearchParams({ page, zip, city: 'Sun City', state: 'AZ' })}` },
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
