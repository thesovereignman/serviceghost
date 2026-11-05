# Service Ghost Meta measurement contract

**Status:** Working measurement contract, October 25, 2026 (Pacific). The production tracking activation below was separately approved; the reporting rules and 90-day follow-up window remain subject to review. This document does not authorize a campaign, payment, or further production release.

## Current evidence snapshot (October 25, 2026 Pacific)

- Meta portfolio 1174459826016308 owns the Service Ghost dataset/Pixel 2243091132619968, Page 1059036514224081, Instagram @serviceghostai, ad account 190942245348000, and domain asset 1378059630526716. The dataset reports no received events; the Meta domain is not verified. Recheck its displayed verification tag at activation.
- Service Ghost 1 billing shows no payment method, a $0 balance, and no transactions in its displayed lifetime activity. Its unpublished Awareness draft uses the Coolest Company Ever Page, a $5/day draft budget, and reach as its goal. It is not a Service Ghost conversion campaign.
- Production Vercel is READY at Git SHA 774c7c318817928bde89b143838d4f1493c3d154. Vercel domain verification is separate from Meta domain verification.
- The connected live Stripe account acct_1TMOvpILIFxrXu7c owns the observed $4,997 Ghost System, $97 report, and Job Capture deposit links. Its charge list returned zero charges and observed link sessions were expired/unpaid. This does not rule out separate invoice, GHL, or outside-account receipts.
- The scorecard Stripe webhook exists but is subscribed only to checkout.session.completed. No Ghost System purchase webhook is registered. The GHL sales calendar API shows one confirmed and one cancelled appointment in the checked 30-day range, with no source attribution established. No subscribed signed GHL appointment webhook was found.
- Live PostHog project 105971 has analytics events, but the public booking-confirmation page can emit a booked-call event from a visit. Do not treat that event name as source appointment proof. Browser code also loads Whop and ELU; the current privacy notice and consent UI need correction.

These are time-stamped observations, not permanent account configuration.

## Live activation update (October 25, 2026 Pacific)

- Production now runs merged SHA `14538b49f5a3f66407c95bfef0d711dcd43f7411`. The Service Ghost Meta domain is Verified. The browser Pixel and server CAPI are configured and enabled for visitors who affirmatively allow optional tracking; the default remains off and Global Privacy Control overrides an allow cookie.
- In the checked production session, no Meta, Whop, ELU or PostHog resource loaded before consent. After opt-in, the normal homepage `PageView` request to `www.facebook.com/tr` for Pixel `2243091132619968` and `dl=https://serviceghost.ai/` returned HTTP 200, but Meta Overview still showed no activity. At 11:19:17 PM Pacific, a separate Meta Test Events launcher visit showed one `PageView` **Processed**, **Received From Browser**, for `https://serviceghost.ai/`. That test receipt does not establish ordinary Overview reporting or all events counted. Production Decline plus reload loaded no optional trackers; an isolated GPC check overrode an allow cookie and showed no optional tracker requests. No genuine Lead or Contact browser/CAPI delivery has been observed, and no ad-attributed or first-party ROAS can be calculated. CAPI is a best-effort attempt after a persisted insert, with no automatic replay or backfill.
- The dated snapshot above records what was observed before activation. It does not describe the current domain or collection state.

## Conversion dictionary

| Outcome | Authoritative record | Stable key | Amount sent to Meta | Rule |
| --- | --- | --- | --- | --- |
| Free Job Leak Scorecard lead | Successful assessment lead database insert | Persisted assessment lead ID | None | Emit `Lead` once after insert. Suppressed duplicate, honeypot, internal, giveaway, local, and preview paths do not qualify. |
| Contact inquiry | Successful contact database insert | Persisted contact ID | None | Keep distinct from the scorecard `Lead` event. A success-shaped honeypot response or button click is not an inquiry. |
| Launch Call booked | Confirmed GHL appointment in the Service Ghost sales location | GHL appointment ID plus status version | None | `Schedule` remains disabled until the calendar and trusted webhook or API status have been verified. Confirmation-page views are intent only. Report cancellations and reschedules separately. |
| Qualified phone call | GHL or phone-provider answered/qualified call outcome | Provider call ID | None | Exclude `tel:` clicks. Keep disabled until an outcome feed and qualification rule are verified. |
| $97 full report | Signed live Stripe paid event for the allowlisted report offer | Stripe payment intent or charge ID | Actual collected amount and currency | Keep a report product identifier separate from the core offer. Do not count an unpaid or asynchronous pending checkout. |
| Ghost System payment | Signed live Stripe paid event for verified Service Ghost checkout, invoice, or payment-link IDs | Stripe payment intent or charge ID | Actual collected amount and currency | Count each paid deposit or balance once. A checkout click and advertised price are not collections. |
| Ghost Care renewal | Signed live Stripe paid invoice or charge for a verified subscription | Stripe invoice/payment ID | None by default | Include net cash in first-party reporting. Meta optimization requires a separate decision and verified billing mapping. |
| Refund/chargeback | Stripe refund or dispute settlement tied to original payment | Stripe refund/dispute ID | Never a negative `Purchase` | Reverse collections in the business ledger. Show Meta's attributed value separately because platform purchase totals may not reflect later reversals. |

For any browser/server pair of the **same** event, reuse the same stable `event_id`. Store a durable delivery key or document an exact replay policy before enabling server delivery. No raw form answers, email, phone, payment reference, or secret belongs in browser analytics or logs.

## Attribution and revenue rules

1. **Meta attributed ROAS:** Meta Ads Manager attributed purchase value divided by Meta spend, using the same ad account, date range, currency, and explicitly recorded attribution setting. Preserve the platform's reported number as a platform estimate.
2. **First-party ad-sourced net collections:** Sum actual Service Ghost collections matched through a documented lead/CRM/customer/payment identity chain, less posted refunds and chargebacks, within a fixed cohort follow-up window. Include deposits, final payments, and renewals only when their source records are verified. Keep unmatched collections in a separate bucket.
3. **First-party cash ROAS:** First-party ad-sourced net collections divided by actual spend from the chosen Service Ghost ad account for the acquisition cohort. Record the cohort start/end and follow-up window beside every figure. Until spend, collections, and identity joins are all observed, display `not measurable` rather than zero or an estimate.
4. **Report credit:** Reconcile the $97 report and later Ghost System payment from Stripe's actual ledger entries. If the core checkout receives a $97 discount, its paid amount is already lower; if the report is refunded, subtract that refund once. Do not subtract the credit a second time.
5. **Blended efficiency:** Total company collections divided by ad spend, if shown, must be named a blended ratio and kept separate from ad-sourced ROAS.

The pilot proposal is a **90-day follow-up window from the acquisition cohort**, with cash measured when collected and refunds applied to the originating customer. Founder approval is required to lock that reporting choice. The current Meta attribution setting, spend source, receiving Stripe account, offer IDs, GHL calendar, and identity join must be read from the actual systems before publishing a number.

## Read-only ROAS reconciliation

The accompanying scripts/meta-roas-reconcile.mjs accepts one private JSON file and prints aggregate figures. It neither calls Meta, Stripe, or GHL nor writes account data. Keep the input outside Git and use opaque customer keys.

1. Export account-level Meta spend and attributed purchase value for the acquisition cohort, including account ID, currency, exact attribution setting, and export reference.
2. Create one acquisition row per customer from a verified CRM identity join, with source meta only when original ad-source evidence is preserved. Use other or unknown otherwise.
3. Add paid Stripe rows with actual amount in minor units, payment IDs, product classification, and source references. Add posted refunds/chargebacks as separate positive amounts referencing the original paid ID. Include unmatched transactions so they remain visible outside ROAS.
4. Run: node scripts/meta-roas-reconcile.mjs /private/path/reconciliation-input.json. A synthetic schema example is in scripts/meta-roas-reconcile.node.mjs; none of its values are Service Ghost activity.
5. Preserve the input export, reconciliation notes, and generated aggregate report in the approved private finance location, with report date and operator. Do not paste customer data or secrets into Git, ad tools, or chat.

The script rejects duplicate IDs, excess reversals, currency mismatches, and missing source references. It returns null for ROAS until positive spend and revenue are present, and it exposes unmatched cash separately. It cannot establish that an operator-entered source reference is genuine, so source-system review remains required.

## Activation gates

Review [Meta Business Tools Terms](https://www.facebook.com/legal/technology_terms) and applicable [California](https://cppa.ca.gov/faq) and [Colorado](https://coag.gov/opt-out/) requirements against Service Ghost's actual audience and business facts; no legal applicability conclusion is made here.

- Preserve the confirmed Service Ghost business, dataset, ad account, Page, and Meta domain ownership. Recheck authorizations when changing assets; do not substitute FastLaunch assets.
- Keep the privacy notice accurate about existing analytics and first-touch identifiers. The current production choice defaults off, gates optional browser tracking, and respects Global Privacy Control; revisit audience-specific consent treatment as facts change.
- Keep Meta disabled in preview, local, internal, and giveaway traffic. The Production Pixel ID is public configuration and the CAPI token remains a server-only secret.
- Confirm each payment offer's actual receiving Stripe account and allowlisted IDs. Scope and verify webhook signatures; handle unpaid, retries, refunds, and duplicate delivery.
- Test with isolated fixtures and signed local webhook fixtures. Do not manufacture a production lead, appointment, charge, or `Purchase` event to pass a test.
- A Meta Test Events launcher visit showed one processed browser `PageView`; continue verifying ordinary Overview reporting, which still showed no activity at the check. Verify paid and booked-call conversions only when a genuine source record and trusted webhook or API evidence exist.

## Open decisions and evidence still required

| Decision | Current position |
| --- | --- |
| Ad account and Page authorization | Existing account is available, but its draft uses the Coolest Company Ever Page, Connected assets is empty, broad partner access exists, and no payment method is set. Correct these only as an intentional campaign decision. |
| Stripe receiving account and product IDs | Observed links settle directly in the connected live account. Invoice/GHL routes and the Ghost Care offer remain unresolved; live Care pricing does not map to an observed Stripe Care product. |
| GHL `Schedule` and call optimization | Disabled until trusted appointment/call outcomes, source attribution, and cancellation rules exist. Current read API can distinguish confirmed from cancelled but no signed webhook subscription was found. |
| Meta collection and consent | Browser Pixel and CAPI are enabled in Production for affirmative opt-in only; default off, Decline plus reload, and GPC override checks showed no optional tracker requests. One Test Events launcher browser `PageView` was processed; normal Overview activity and genuine Lead/Contact browser/CAPI delivery remain unverified. |
| ROAS follow-up window | 90-day pilot proposal; founder to approve or replace before business ROAS is published. |

No ad-attributed ROAS or business ROAS should be asserted from clicks, public confirmation pages, hardcoded offer prices, or the existence of a Pixel alone.

- Nov 4, 2026: Jason approved tracking on v3 scorecard pages without a consent prompt; GPC honored. PostHog (autocapture, masked session replay, named `scorecard_*` events) loads only on `/scorecard/<id>/v3` responses, whose CSP opens to the PostHog ingest and assets hosts only. It skips init for GPC, `navigator.webdriver`, HeadlessChrome and browsers marked with `?internal=1`. Consent behavior elsewhere on the site is unchanged.
