# Assessment UI verification

> **Integration note (feat/business-leak-funnel).** The record below is from Codex's branch (1ae2369), including its own homepage, `/book` default and Growth Installation page. None of those three came over: this branch keeps main's homepage, keeps `/book` as the Launch Call (the free assessment is `/book?intent=assessment`), and does not publish the Growth Installation page. The screenshots stay on `origin/codex/business-leak-scorecard`. Rerun `npm run test:assessment:ui` on a disposable database; captures go to the gitignored `test-results/assessment-ui/`.

Local preview verification, 2026-09-25. This is not production deployment or live email/calendar proof.

## Verified

- Homepage, assessment, booking, invalid private result, reminder confirmation, and internal Growth Installation brief returned HTTP 200 in Chromium at desktop (1440 × 1000) and mobile (390 × 844) sizes.
- No browser exceptions or horizontal overflow were observed on those pages.
- Visually inspected assessment desktop/mobile and homepage mobile; existing paper, ink, madder, and type system retained.
- Booking shows an honest unavailable state until the dedicated 30-minute calendar is explicitly verified.
- (Codex branch) Existing paid-service Launch Call CTAs used `/book?intent=job-capture`. Superseded here by D3: plain `/book` stays the Launch Call.
- Reminder checkbox starts unchecked. Form retries preserve one request key and retain visible input values.
- Opening a reminder confirmation page does not POST consent. Clicking its button with an invalid token gives a recoverable error.
- Invalid website input gives an error without accepting a request. No real assessment email was sent by these checks.
- Scoped ESLint passed on the UI, including the economics and effort fields.

Screenshots and the first responsive check results are in `screenshots/`. These are development previews, so the development indicator is visible.

## Integrated browser verification completed

The disposable database smoke passed using synthetic business records and a real magic-link/authenticator enrollment flow. It verified website-only preview access cannot read owner answers or released plans; the email-only owner token can. A healthy result showed 100/100 and no fabricated problems; incomplete coverage withheld the total. Owner answers saved, operator access required MFA, cumulative cash was recorded, and a reviewed plan released. The resulting email stayed queued, with no provider call. No browser exceptions were observed.

Screenshots include healthy and partial results, the staff queue, the staff case, and the released plan. `integrated-checks.json` records results. Next development returned `no-cache, must-revalidate`; production `private/no-store` requires the separate production-build check.

## Still requires launch verification
- Actual 30-minute calendar configuration and booking events.
- Production identity, delivery, replies, reminders, and unsubscribe behavior.

The available and unavailable states are implemented. Unverified integrations must not be described as live.

## Final intake protection

The explicit Turnstile widget follows Cloudflare's official [client rendering](https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/) and [configuration](https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/widget-configurations/) APIs. It uses action `assessment`, keeps the response in a hidden form field, clears expired responses, resets after failed submissions, and removes the widget on unmount. It is absent without a configured public site key; server enforcement and the default-off intake switch remain the authority. Live challenge verification requires the configured production keys and approved hostnames.
