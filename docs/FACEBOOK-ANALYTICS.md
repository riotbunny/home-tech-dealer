# HomeTechDealer Facebook visitor reporting

## Reporting setup

- Google login: vela956abel@gmail.com
- Account: Home Tech Dealer Inc. (421717565)
- Property: HomeTechDealer — Website (571275810)
- Web stream: HomeTechDealer Website (16601859186)
- Measurement ID: G-CL1J7BF453
- Timezone: America/Chicago; currency USD.
- Dashboard: https://analytics.google.com/analytics/web/?authuser=2#/a421717565p571275810/reports/intelligenthome
- Free GA4; Vercel paid analytics not enabled. Optional account data sharing is off.

## Copy a link into a Facebook post, caption or comment

**Short link for the six-carrier Page post:** https://www.hometechdealer.com/fb6

This fixed, non-indexable redirect expands to the full six-carrier Page-post URL below. It does not create a new content page or change existing canonicals. Use the separate placement links below when you want to distinguish individual groups.

Use a distinct post label for every new post and a distinct placement label for each group. The group-01/02/03 entries are reusable examples: assign each to one group and keep a private record of that mapping. Do not put private group names, customer details or service addresses into campaign labels.

### Six-carrier image — Page post

https://www.hometechdealer.com/?utm_source=facebook&utm_medium=social&utm_campaign=internet-shopping&utm_content=six-carriers-20261221&utm_term=page

### Six-carrier image — group 01

https://www.hometechdealer.com/?utm_source=facebook&utm_medium=social&utm_campaign=internet-shopping&utm_content=six-carriers-20261221&utm_term=group-01

### Six-carrier image — group 02

https://www.hometechdealer.com/?utm_source=facebook&utm_medium=social&utm_campaign=internet-shopping&utm_content=six-carriers-20261221&utm_term=group-02

### Six-carrier image — group 03

https://www.hometechdealer.com/?utm_source=facebook&utm_medium=social&utm_campaign=internet-shopping&utm_content=six-carriers-20261221&utm_term=group-03

### Three-carrier link card — Page post

https://www.hometechdealer.com/?utm_source=facebook&utm_medium=social&utm_campaign=internet-shopping&utm_content=three-carriers-20261221&utm_term=page

### Home / budget post — Page post

https://www.hometechdealer.com/?utm_source=facebook&utm_medium=social&utm_campaign=internet-shopping&utm_content=home-budget-20261221&utm_term=page

### Page website / bio link

https://www.hometechdealer.com/?utm_source=facebook&utm_medium=social&utm_campaign=internet-shopping&utm_content=page-bio&utm_term=profile

### Group comment 01

https://www.hometechdealer.com/?utm_source=facebook&utm_medium=social&utm_campaign=internet-shopping&utm_content=comment-20261221&utm_term=group-01

## Create another link

From the repository, run:

```powershell
node scripts/facebook-links.mjs six-carriers-20261222 group-04
```

The first argument identifies the post, the second its placement (page, profile or a public group code). An optional third argument overrides the default internet-shopping campaign. Use lowercase letters, digits, hyphens and underscores. Keep the entire URL in the Facebook caption/comment; the attached image itself is not the tracked link. No Facebook posts or comments are automatically created or edited.

## Read the results

1. Open GA4 Realtime to confirm current visits. Realtime is a diagnostic view, not a finalized campaign report.
2. In Reports, use Traffic acquisition / Manual campaigns. Filter Session source / medium to facebook / social, then use Session campaign = internet-shopping. Report navigation can vary with the selected GA4 business objectives.
3. Use Session manual ad content (utm_content) for the individual post and Session manual term (utm_term) for its group/placement. These built-in dimensions can be added to an exploration if they are not in the default report.
4. Compare Sessions and Active users. Pageviews are not unique people. Standard reports can take 24–48 hours to populate.
5. Exclude campaign analytics-setup-test from business results. Any such visits were validation by the site maintainer.

## Scope and limits

- Measurement starts after deployment; past untracked visits cannot be recovered. Untagged Facebook visits can appear as facebook.com / referral (including m.facebook.com or l.facebook.com), or direct when the referrer is unavailable. They cannot reliably identify a specific post or group.
- Initial landing URLs are captured before geolocation changes the displayed market. Query tags stay out of canonicals, sitemap URLs and widget attribution.
- Only public URL paths and valid campaign labels are sent by this implementation; service addresses, emails, hashes, fbclid and other query parameters are removed from the analytics copy of the URL. Browser URLs and existing Google Ads tags are not modified.
- Referral URLs are reduced to their origin. Enhanced measurement is disabled. Pageviews use one destination-scoped config per new public URL; there is no additional manual page_view event. Automatic form, site-search, outbound-click, file-download, scroll and video measurements are off. Google signals and ad-personalization signals are disabled for the GA4 destination.
- This new visitor measurement respects browser Do Not Track and Global Privacy Control. Those choices, blockers or disabled JavaScript can prevent counting.
- The widget remains cross-origin and unchanged. A site visit is not a completed order; this setup does not claim to measure iframe checkout, approved orders or commissions. Existing portal page attribution is unchanged.
