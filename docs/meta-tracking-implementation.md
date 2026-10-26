# Service Ghost Meta tracking implementation

**Live status (October 25, 2026 Pacific):** production is READY at merged commit `14538b49f5a3f66407c95bfef0d711dcd43f7411`. The Service Ghost Meta domain is Verified. The browser Pixel and server CAPI are configured and enabled in Production, but each visitor's optional collection remains off until an affirmative `sg_optional_tracking` choice and is blocked by Global Privacy Control. In the checked production session, no Meta, Whop, ELU or PostHog resource loaded before consent; after opt-in, the homepage sent a `PageView` request to `www.facebook.com/tr` with Pixel ID `2243091132619968` and `dl=https://serviceghost.ai/`. Do not substitute a FastLaunch dataset or token.

**Verification update (October 25, 2026, 11:19:17 PM Pacific):** a visit launched from Meta Test Events showed one `PageView` as **Processed**, **Received From Browser**, for `https://serviceghost.ai/`. The original normal homepage request returned HTTP 200, but Meta Overview still showed no activity at the check. This confirms receipt in Test Events for that launcher visit; it does not establish normal Overview counting, Lead/Contact delivery, or ad attribution. A production Decline followed by reload loaded no optional trackers. In an isolated GPC check, an existing allow cookie was overridden and no optional tracker requests appeared. Genuine Lead/Contact browser and CAPI delivery, and ROAS, remain unverified.

## Activation switches

| Variable | Use |
| --- | --- |
| `NEXT_PUBLIC_SG_META_ENABLED=true` | Enabled in the current Production build. Browser Pixel still requires an affirmative site choice on `serviceghost.ai` or `www.serviceghost.ai`. |
| `NEXT_PUBLIC_SG_META_PIXEL_ID=2243091132619968` | Verified Service Ghost Pixel ID in the Production build. Public configuration, not a secret; recheck before changing assets. |
| `SG_META_DOMAIN_VERIFICATION` | Optional override for the domain tag. The domain was Verified at activation; recheck the asset if the tag or domain changes. |
| `SG_META_ENABLED=true` | Enabled in Production. Server CAPI still requires every server value below and per-request consent evidence. |
| `SG_META_DATASET_ID` | Configured to the verified Service Ghost dataset ID in Production. |
| `SG_META_GRAPH_API_VERSION` | Configured to a supported `vN.N` Graph version in Production. Recheck support before changing; there is no implicit default. |
| `SG_META_CAPI_ACCESS_TOKEN` | Configured as a server-only Production secret for this dataset. Never expose it in browser, source, logs, or chat. |

The browser path needs no CAPI token. An assessment or contact browser event is sent only after its server action returns a persisted lead UUID. Assessment duplicate, honeypot, preview, validation and DB failure paths return no UUID for browser conversion tracking. The assessment then proceeds to the existing booking URL even if the Pixel is blocked. Browser and CAPI use the same `sg-lead-<uuid>` or `sg-contact-<uuid>` event ID so Meta can deduplicate when both deliveries succeed. No monetary value is attached to these events.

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

1. Production activation is complete at merged commit `14538b49f5a3f66407c95bfef0d711dcd43f7411`: the domain is Verified and both browser Pixel and server CAPI switches are configured. Keep the campaign unpublished until its separate Page, billing and creative decisions are resolved.
2. Repeat the production privacy check after changes: no optional tracker request before opting in or after declining/GPC. Pre-consent, Decline plus reload, and an isolated GPC override of an allow cookie each showed no optional tracker requests. Continue reviewing Widgo behavior, audience and applicable consent treatment as operations change.
3. The opted-in homepage browser request and one processed Test Events launcher `PageView` were observed for the Service Ghost Pixel. Meta Overview still showed no activity for the normal visit; continue checking ordinary reporting without treating the test receipt as all events counted. Do not use a fabricated lead or payment to satisfy the check.
4. When a genuine assessment or contact is submitted, compare the persisted lead UUID to browser and CAPI `event_id` values, then verify Meta receipt and deduplication. No genuine Lead or Contact delivery has yet been observed.
5. CAPI is best-effort after confirmed inserts and has no automatic replay queue. A failed delivery does not change the database lead count; do not backfill without reviewing consent evidence for each source row.
6. Do not send test Purchase or Schedule events from public click and confirmation routes. Neither event is enabled, and no ROAS is measurable yet.
