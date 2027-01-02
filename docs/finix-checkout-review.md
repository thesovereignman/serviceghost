# Service Ghost contractor checkout | App review

## App review first
- Preview route: `/checkout/finix` on the protected Vercel review deployment only. Review buyer page, hosted handoff simulation, confirmation simulation, and merchant view (fictional Northline Plumbing Co., $250).
- Production always returns 404 for this route, including POST, even if someone sets preview credentials. No homepage/navigation changes, schema migration, email, or Stripe changes.
- No Finix access is needed for the labeled review mode. No data is sent to the provider in that mode.
- Local Next dev: `SG_FINIX_LOCAL_REVIEW=1 npm run dev`, then open `http://localhost:3000/checkout/finix`. Focused tests: `node --test scripts/finix-review.test.mjs`.

## Sandbox evidence after design review
1. Use an approved Finix sandbox application/API user and dedicated fictional test merchant with Checkout Forms enabled. Configure only the preview branch in Vercel, never Production: `SG_FINIX_SANDBOX_USERNAME`, `SG_FINIX_SANDBOX_PASSWORD`, `SG_FINIX_SANDBOX_MERCHANT`, `SG_FINIX_PREVIEW_ORIGIN`. Set exact HTTPS origin for the intended protected preview; don't send credentials through email or chat.
2. Run `node --env-file=.env.finix-preview scripts/provision-finix-review.mjs --create-one-test-form` once. Set the returned matching `SG_FINIX_CHECKOUT_FORM_ID` and `SG_FINIX_CHECKOUT_URL` only in Preview. The app checks merchant, amount, currency, single-use, and hosted URL before handoff; checkout return ignores request parameters and confirms only a matching successful debit.
3. In the sandbox, use a Finix test card and synthetic buyer. Capture the matching merchant record, buyer payment entry, real hosted payment page, and confirmed return. Verify successful, declined, pending/canceled, expired and duplicate cases. Send evidence to Finix only after Jason agrees to the draft. Historical Stripe scorecard screens are not submerchant proof.

## Separate production activation, not in this draft
- Gates: Jason's app approval; Finix underwriting and production merchant/Checkout Forms access; approved merchant-specific terms, contact and refunds.
- Add durable invoice-to-form records, opaque per-invoice buyer links, operator sign-in and tenant ownership on all changes, invoice-specific expiry and replay prevention. Add validated webhook ingestion and idempotent accounting updates; monitor pending/failed states and reconciliation. Treat the Finix return as a navigation signal only.
- Keep existing Stripe flows isolated. Default production off. Use an explicit separately reviewed release and rollback flag; recheck pilot merchant, amount, notification and receipt before any live charge. Do not enable a real merchant or send a payment link from this draft.
