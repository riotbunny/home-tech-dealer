# Phoenix: ad-to-order attribution

## What this implements

The paid ad passes public campaign, ad-set and ad IDs into the existing vendor-supported Sub ID fields. AllConnect's Click Details export can then associate a reported order with an ad. This is report-based attribution, not a Meta Pixel Purchase integration.

| Portal field | Meaning |
| --- | --- |
| Sub ID 1 | Existing initial market ZIP; unchanged |
| Sub ID 2 | Existing public widget page path; unchanged |
| Sub ID 3 | Meta campaign ID |
| Sub ID 4 | Meta ad-set ID |
| Sub ID 5 | Meta ad ID |

Phoenix ad account: `1525194772841233`. Draft campaign: `120252515821970329`; draft ad set: `120252515821980329`; draft ad: `120252515821990329`. Keep it off and unpublished until budget, targeting and attribution verification are complete.

## Ad-level URL parameters

Keep Website URL as `https://www.hometechdealer.com/`. In Tracking > URL parameters:

```text
utm_source=facebook&utm_medium=paid_social&utm_campaign=address_check_test&utm_content=broad_internet&utm_id={{campaign.id}}&htd_campaign_id={{campaign.id}}&htd_adset_id={{adset.id}}&htd_ad_id={{ad.id}}
```

IDs are stable through renaming. New ads must keep the dynamic macros so duplicating an ad does not attribute it to the original creative. Normal previews may leave macros unexpanded; unresolved strings are intentionally omitted by the site.

Capture runs before geolocation removes query tags. It lasts at most 30 minutes in this tab, survives same-tab navigation/reload, and is replaced by another explicitly tagged source on a full landing. Untagged same-tab navigation retains the association until expiry. No claim of cross-device, cross-browser, view-through or lifetime attribution. Clearing storage, a different tab, browser protections or a later visit can break attribution.

Only complete numeric ID tuples from explicitly tagged Meta paid visits are accepted. No customer address, name, email, phone, fbclid, IP, fingerprint or browser identifier is added. DNT/GPC opt out of the new attribution. Storage errors do not interrupt the widget. The local iframe validates the tuple again before vendor initialization. These are reporting labels supplied by a browser, not authenticated proof of ad delivery.

## Reading results

1. In AllConnect Click Details, export Sub IDs 1–5, Click ID, Order ID, Provider Sold, Sales, Commission and the available activation/cancellation/chargeback fields. The existing daily report already includes Sub IDs 1–5; verify a fresh tagged record rather than assuming historical records will change.
2. Match Sub ID 5 to the Meta Ads export's Ad ID. Match Sub IDs 3/4 to Campaign ID/Ad set ID for rollups. An empty Sub ID 5 means unattributed, not organic by definition.
3. Separate provider clicks from submitted orders. Count an order only when the portal actually reports an order; deduplicate repeated rows by provider/order ID. A click, loaded widget or checkout start is not a purchase.
4. Separate submitted orders, confirmed activations and payable commission. The portal's Post-Sale Data & Commission Guide states that Spectrum, AT&T and Xfinity/Comcast commissions depend on activation; report delays and chargebacks affect profitability. Use Payments > Commissions as the source of truth, not a sum of arbitrary click rows.
5. Calculate spend / attributed reported orders and, separately, payable commission minus spend. Keep unattributed sales and maintainer test traffic separate. Do not infer unreported orders, activations or commissions from a blank field.

## What remains outside this integration

No Meta Pixel or CAPI Purchase is fired. Phoenix Events Manager has no connected dataset, and the publisher's integration documentation currently provides generic embed instructions rather than a usable purchase callback/postback contract. Obtain a documented order callback or reporting API, stable event IDs, timestamps and permitted Meta matching data before implementing server-side Purchase events and deduplication. Never scrape customer checkout data or infer a sale from an iframe message without a documented, verified event contract.

No design, market routes, metadata, schema, canonical rules, sitemaps, vendor script URL, embed campaign, availability seeds, order buttons or checkout behavior are changed.
