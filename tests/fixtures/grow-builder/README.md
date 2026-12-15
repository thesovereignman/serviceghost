# Two recorded business evidence packs

These are historical public observations of two real businesses. Advanced Prop Tech is a commercial access-control installer in Atlanta, Georgia. Its records span October 7–8, 2026. No Bullshit Marketing is an agency serving home-service businesses in Millersville, Maryland. Its capture took place on December 4, 2026.

Each `pack.json` contains the measurements passed to the Grow evaluator. Each adjacent `sources/` file contains its business hostname, capture scope, factual extract, measurement, raw capture locator and SHA-256. The installer originals are already in `lib/scorecard/fixtures`. The agency originals are in the dated Grok handoff ZIP. The compact exhibits omit customer identities, contact details and full model answers. They retain the exact model prompts, answer-text hashes and brand matches used in the AI check.

The review does not include any owner inquiry logs. Inquiry response and after-hours coverage are unscored. The AI sample includes only completed, unbranded questions, and the Maps observation describes a single search location for each business.

Run the offline consistency checks from the repository root with `node tests/fixtures/grow-builder/verify-packets.mjs`. Supply the path to `scorecard-handoff-2026-12-08.zip` as the last argument to verify the original agency captures as well.
