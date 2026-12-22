import test from 'node:test';
import assert from 'node:assert/strict';
import { analyticsLocation, analyticsReferrer, createVisitorAnalytics, VISITOR_MEASUREMENT_ID } from '../src/services/visitorAnalytics.js';
import { facebookLink } from './facebook-links.mjs';

test('Facebook post and placement labels survive while personal/query/click data do not', () => {
  const link = facebookLink({ post: 'six-carriers-20261221', placement: 'group-01' });
  const safe = analyticsLocation(link + '&address=3221+Private+St&email=person@example.com&fbclid=private#secret');
  assert.equal(safe, link);
  assert.equal(analyticsLocation('https://www.hometechdealer.com/?utm_content=person%40example.com'), 'https://www.hometechdealer.com/');
  assert.equal(analyticsReferrer('https://l.facebook.com/l.php?u=private'), 'https://l.facebook.com/');
  assert.equal(analyticsLocation('https://www.hometechdealer.com/admin'), null);
  assert.equal(analyticsLocation('http://localhost:5175/'), null);
});

test('one initial pageview, deduplicated route renders, destination isolation and no URL mutation', () => {
  const calls = [];
  const win = { gtag: (...args) => calls.push(args), navigator: {}, location: { href: facebookLink({ post: 'qa-only', placement: 'test' }) }, document: { title: 'HomeTechDealer', referrer: 'https://www.facebook.com/private/path?secret=1' } };
  const original = win.location.href;
  const analytics = createVisitorAnalytics(win);
  assert.equal(analytics.trackPageView(), true);
  assert.equal(analytics.trackPageView(), false);
  assert.equal(win.location.href, original);
  assert.equal(calls.length, 2);
  assert.equal(calls[0][1], VISITOR_MEASUREMENT_ID);
  assert.equal(calls[0][2].groups, 'visitor_analytics');
  assert.equal(calls[0][2].send_page_view, false);
  assert.equal(calls[1][2].send_to, VISITOR_MEASUREMENT_ID);
  assert.equal(calls[1][2].page_referrer, 'https://www.facebook.com/');
  win.location.href = 'https://www.hometechdealer.com/internet/tx/dallas/75201?address=private';
  assert.equal(analytics.trackPageView(), true);
  assert.equal(calls[3][2].page_location, 'https://www.hometechdealer.com/internet/tx/dallas/75201');
  assert.ok(calls.every(call => !call.includes('AW-16641283046')));
});

test('privacy choices and unavailable tracking never block the site', () => {
  assert.equal(createVisitorAnalytics({}), null);
  assert.equal(createVisitorAnalytics({ gtag() {}, navigator: { globalPrivacyControl: true } }), null);
  assert.equal(createVisitorAnalytics({ gtag() {}, navigator: { doNotTrack: '1' } }), null);
  assert.equal(createVisitorAnalytics({ gtag() { throw Error('blocked'); }, navigator: {}, location: { href: 'https://www.hometechdealer.com/' }, document: { referrer: '' } }).trackPageView(), false);
  assert.throws(() => facebookLink({ post: 'person@example.com' }));
});
