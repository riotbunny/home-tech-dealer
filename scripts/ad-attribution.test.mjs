import test from 'node:test';
import assert from 'node:assert/strict';
import { createAdAttribution } from '../src/services/adAttribution.js';

const ids = { campaign: '120252515821970329', adset: '120252515821980329', ad: '120252515821990329' };
const query = new URLSearchParams({ utm_source: 'facebook', utm_medium: 'paid_social', htd_campaign_id: ids.campaign, htd_adset_id: ids.adset, htd_ad_id: ids.ad });
function fixture(suffix = `?${query}`) {
  const store = new Map();
  const win = { navigator: {}, location: new URL(`https://www.hometechdealer.com/${suffix}`), sessionStorage: {
    getItem: key => store.get(key) || null,
    setItem: (key, value) => store.set(key, value),
    removeItem: key => store.delete(key)
  } };
  return { win, store };
}

test('capture before geolocation; survive clean routes, reloads and blocked storage without URL mutation', () => {
  const { win, store } = fixture();
  const original = win.location.href;
  const tracker = createAdAttribution(win, () => 100);
  assert.deepEqual(tracker.capture(), ids);
  assert.equal(win.location.href, original);
  win.location = new URL('https://www.hometechdealer.com/internet/tx/houston/77033');
  assert.deepEqual(tracker.read(), ids);
  assert.deepEqual(createAdAttribution(win, () => 200).capture(), ids);
  assert.equal(store.size, 1);
  win.location = new URL(original);
  Object.defineProperty(win, 'sessionStorage', { get() { throw Error('blocked'); } });
  const blocked = createAdAttribution(win, () => 100);
  assert.deepEqual(blocked.capture(), ids);
  assert.deepEqual(blocked.read(), ids);
});

test('expire after 30 minutes without extending on reads; another tagged source clears paid attribution', () => {
  const { win } = fixture();
  let time = 100;
  const tracker = createAdAttribution(win, () => time);
  tracker.capture();
  time += 29 * 60 * 1000;
  assert.deepEqual(tracker.read(), ids);
  time += 60 * 1000;
  assert.equal(tracker.read(), null);
  tracker.capture();
  win.location = new URL('https://www.hometechdealer.com/?utm_source=facebook&utm_medium=social');
  assert.equal(tracker.capture(), null);
  assert.equal(tracker.read(), null);
});

test('omit malformed, incomplete, unresolved macros and untagged IDs; never store unrelated or personal fields', () => {
  for (const bad of ['{{ad.id}}', 'person@example.com', '123/456', '1'.repeat(31), '']) {
    const { win, store } = fixture();
    win.location.searchParams.set('htd_ad_id', bad);
    assert.equal(createAdAttribution(win).capture(), null);
    assert.equal(store.size, 0);
  }
  const { win, store } = fixture();
  win.location.searchParams.set('address', 'private');
  win.location.searchParams.set('fbclid', 'private');
  assert.deepEqual(createAdAttribution(win).capture(), ids);
  assert.doesNotMatch([...store.values()].join(), /private|fbclid|address/);
  win.location.searchParams.delete('utm_source');
  assert.equal(createAdAttribution(win).capture(), null);
});

test('respect DNT/GPC and production hosts, reject invalid or future stored timestamps', () => {
  for (const preference of [{ doNotTrack: '1' }, { globalPrivacyControl: true }]) {
    const { win, store } = fixture();
    win.navigator = preference;
    assert.equal(createAdAttribution(win).capture(), null);
    assert.equal(store.size, 0);
  }
  const { win, store } = fixture();
  win.location = new URL(`http://localhost:5175/?${query}`);
  assert.equal(createAdAttribution(win).capture(), null);
  win.location = new URL('https://www.hometechdealer.com/');
  store.set('htd:meta-ad:v1', JSON.stringify({ ...ids, capturedAt: Date.now() + 999999 }));
  assert.equal(createAdAttribution(win).capture(), null);
});
