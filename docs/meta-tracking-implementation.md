# Service Ghost Meta tracking implementation

This change prepares consented PageView, assessment Lead, and contact Contact events. Meta collection remains off until the release owner configures Vercel Production and verifies the current asset IDs. The existing Service Ghost dataset is `2243091132619968`; do not substitute a FastLaunch dataset or token.

## Activation switches

| Variable | Use |
| --- | --- |
| `NEXT_PUBLIC_SG_META_ENABLED=true` | Enables browser Pixel after an affirmative site choice, on `serviceghost.ai` or `www.serviceghost.ai` only. Set during a production build. |
| `NEXT_PUBLIC_SG_META_PIXEL_ID=2243091132619968` | Service Ghost Pixel ID. Public configuration, not a secret. Recheck in Meta first. |
| `SG_META_DOMAIN_VERIFICATION` | Optional override for the current domain tag. The code contains the value observed on 25 October 2026; recheck before release. |
| `SG_META_ENABLED=true` | Enables server CAPI only with every required server value below. |
| `SG_META_DATASET_ID` | Use the verified Service Ghost dataset ID. |
| `SG_META_GRAPH_API_VERSION` | Set a currently supported `vN.N` Graph version after checking Meta's documentation. No implicit default. |
| `SG_META_CAPI_ACCESS_TOKEN` | Server-only token for this dataset. Store in Vercel Production secrets; never expose in browser, source, logs, or chat. |

The browser path needs no CAPI token. An assessment or contact event is sent only after its server action returns a persisted lead UUID. Assessment duplicate, honeypot, preview, validation and DB failure paths return no UUID for browser conversion tracking. The assessment then proceeds to the existing booking URL even if the Pixel is blocked. Browser and CAPI use the same `sg-lead-<uuid>` or `sg-contact-<uuid>` event ID so Meta can deduplicate if CAPI is added later. No monetary value is attached to these events.

The CAPI path is a single best-effort attempt after a confirmed insert. It requires an affirmative `sg_optional_tracking` cookie, no `Sec-GPC: 1`, the exact production host and environment, a valid user agent, dataset ID, Graph version, and server token. It sends a SHA-256 normalized email hash, user agent, and available Meta browser matching cookies. It sends no raw email, phone or form answers. On a delivery failure, the database lead remains the authoritative count. There is no automatic replay queue in this change; do not backfill without reviewing the consent evidence for each source row.

## Privacy and event boundaries

- A new `sg_optional_tracking` preference defaults to off. PostHog, ELU, Whop, first-touch attribution cookie, and Meta browser collection load only after an affirmative choice. `Sec-GPC: 1` and browser Global Privacy Control keep optional collection off. Revocation reloads the page to stop already loaded scripts and clears this site's first-touch and Meta cookies.
- Widgo remains a functional chat widget on ordinary marketing pages, including safe preview pages; it and all optional scripts are excluded from prefill, report and booking-confirmation URLs. Its passive data behavior still needs provider review. Hero and assessment navigation into query-bearing URLs uses a full document load so scripts from an earlier safe page do not persist.
- Meta PageView skips internal, giveaway, scorecard report, portal, API and booking-confirmation paths. All browser trackers skip URLs with query parameters beyond UTMs, `fbclid` and `gclid`, and reject values that look like email, phone, URL or free text. The first-touch cookie applies the same value rule. Browser Lead/Contact strips prefill query parameters before firing.
- The site sends `Referrer-Policy: strict-origin` so leaving a prefilled booking or report URL cannot expose its path or query as `document.referrer` on the next page. HTTPS destinations still receive the Service Ghost origin, which the booking embed may use for origin checks.
- The public `/book/confirmed` visit sends no browser analytics event. Only a trusted GHL appointment record can establish a booking.
- Raw scorecard report and teaser HTML load no optional analytics. The report route removes the old PostHog bootstrap from previously saved HTML and uses a content security policy that blocks analytics script and network endpoints while preserving its paywall scripts and booking iframe.
- The $97 report Stripe webhook still unlocks a paid report. Its PostHog event now uses a stable opaque lead identity and actual session amount, only when a signed live session contains checkout-time consent metadata. It does not create a Meta Purchase. Ghost System and Care remain outside this code until their verified payment, consent, refund and credit flows are specified.

## Release and verification

1. Review privacy wording and Widgo behavior; confirm the target geographic audience and required consent treatment. Keep optional flags off until that review passes.
2. Confirm the dataset, ad account, domain verification tag, Page access and draft campaign in Meta. Keep the campaign unpublished. Verify the domain after the code is live and the tag is visible in the rendered head.
3. Set only the two `NEXT_PUBLIC_SG_META_*` browser variables for the first release. Redeploy from the reviewed commit. Confirm that no request to Meta occurs before opting in or after declining/GPC.
4. Opt in on the real production domain and capture a `PageView` request for the Service Ghost Pixel in browser network tools and Meta Events Manager. Use a real ordinary page visit, not a fabricated lead or payment.
5. Observe a genuine assessment or contact submission only when one occurs, compare the persisted lead UUID to its `eventID`, and verify Meta accepts one Lead or Contact. If it does not, debug the browser request before considering CAPI activation.
6. If CAPI is later enabled, use a token generated for the same dataset and compare browser/server event IDs for deduplication. Do not send test Purchase or Schedule events from public click and confirmation routes.
