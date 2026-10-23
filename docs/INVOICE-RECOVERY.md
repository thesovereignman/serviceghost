# Service Ghost Invoice Recovery

The restaurant invoice-recovery offer is implemented at `/invoice-recovery` as an independent early-access route. It uses the shared root fonts and Service Ghost ghost mark, with a focused restaurant offer header and footer. Its CSS module scopes all styles to the offer wrapper.

The route preserves the original three tiers, supplied terms, worked invoice example, source links, and email-only founding-group signup. The example is visibly labeled illustrative. No payment, document upload, accounting connection, or recovery workflow is implemented by this landing page.

## Capture configuration

Email signup uses the offer's Firestore client in `lib/invoice-recovery/`. It does not use the existing site's Postgres lead table or CRM capture. Configure these build-time public variables for the intended Firebase web app:

- `NEXT_PUBLIC_INVOICE_FIREBASE_API_KEY`
- `NEXT_PUBLIC_INVOICE_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_INVOICE_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_INVOICE_FIREBASE_APP_ID`
- `NEXT_PUBLIC_INVOICE_FIREBASE_DATABASE_ID` (optional named database; otherwise the default)

Deploy the offer's create-only Firestore rules before enabling production capture. These browser-visible web-app identifiers are configuration, not an authorization boundary; Firestore rules must validate allowed fields and reject reads, updates, and deletes. Keep actual email addresses out of application logs and analytics payloads.

The form validates email, drops honeypot submissions, disables repeat submission while pending, and shows success only after persistence succeeds. A missing configuration must return the existing unavailable message rather than claim a saved signup. Pricing buttons record interest in a tier and do not charge the visitor.

## Preview and release state

The route has a canonical URL of `https://serviceghost.ai/invoice-recovery`, dedicated social metadata, and `noindex`. It is intentionally absent from the main navigation and sitemap while signup configuration remains unconnected. Before a public release, verify capture against the intended Firestore project and security rules, check email-only data handling and stated offer terms, and run the repository's `docs/SEO-AEO-LAUNCH-GATE.md`.

The hero is the existing illustrative invoice image, copied to `public/invoice-recovery/hero.webp`. The brand mark is the existing `public/brand/ghost-ui.svg`. No separate hosting platform is required for this Next.js route.

## Verification

- Production Next build and TypeScript pass. An existing file-tracing warning originates in the unchanged scorecard v3 route.
- Targeted ESLint passes for the new page and capture modules.
- 31 capture/config tests pass, including named Firebase app isolation, production ignoring emulator configuration, honeypot drops, exact payloads, and waiting for Firestore acknowledgement.
- Desktop and 375px browser checks: correct branding, no horizontal overflow, pricing-tier dialog, Escape/focus return, anchor navigation, and unavailable-capture error verified.
- No live production signup is claimed. Firestore rules are copied from the previously tested offer implementation at `firebase/invoice-recovery.firestore.rules` (38 emulator cases passed in the standalone project). The native route does not deploy these rules automatically.
- A patched gRPC override prevents adding the Firebase dependency's known vulnerable pinned transitive version. The existing site's unrelated dependency advisories are not remediated by this offer change.
