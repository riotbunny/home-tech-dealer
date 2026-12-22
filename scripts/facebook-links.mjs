import { pathToFileURL } from 'node:url';

export function facebookLink({ post, placement = 'page', campaign = 'internet-shopping' }) {
  for (const label of [post, placement, campaign]) {
    if (typeof label !== 'string' || !/^[a-z0-9][a-z0-9_-]{0,79}$/.test(label)) {
      throw new Error('Use a public lowercase label with letters, digits, hyphens or underscores (1–80 characters).');
    }
  }
  const url = new URL('https://www.hometechdealer.com/');
  Object.entries({ utm_source: 'facebook', utm_medium: 'social', utm_campaign: campaign, utm_content: post, utm_term: placement }).forEach(([key, value]) => url.searchParams.set(key, value));
  return url.href;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [post, placement = 'page', campaign = 'internet-shopping'] = process.argv.slice(2);
  console.log(facebookLink({ post, placement, campaign }));
}
