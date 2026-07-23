# Senior Care Market Research Video — Production Record

**Goal:** 60s vertical (9:16) authority/lead-gen video for senior care operators in Concord/East Bay.
CTA: book an appointment with ServiceGhost. Narrated in Jason's cloned voice.
Two versions produced in parallel to compare stacks (July 23, 2026).

## Persistent assets (reuse for future videos in the series)

| Asset | ID | Notes |
|---|---|---|
| Cloned voice | `86273945-2824-494f-811f-df4cba0f5fe1` (`voice_type: element`) | "Jason-Rashidnia-v2" — works with seed_audio and text2speech_v2 (elevenlabs/minimax/seed_speech) |
| Character reference | media `249c99d8-1175-48a0-a5ac-215f92ab632f` | user-designated character image (Higgsfield media library) |
| Style key A (flat 2D) | job `c234aaff-5367-4ecd-955b-a5c3b086ce7f` | nano_banana_pro, 768×1376, navy/teal/gold flat 2D, ghost mascot |
| Style key B (cinematic 3D) | job `086ec856-f521-4245-bc5a-e8b5ab763786` | gpt_image_2 high, 752×1344, Pixar-style ghost in senior-living lobby |
| ServiceGhost logo | Drive `1GtO--YpsY3i4_VUapPDOInl4TQg6Ry_k` | white line-art ghost holding red heart |

## Script (6 blocks × 10s)

1. The average senior living lead now costs four hundred thirty one dollars. And honestly, that is the cheap part of the problem.
2. When that lead comes through a referral agency, one single move in costs you three thousand five hundred to twelve thousand dollars.
3. Here in the East Bay that is normal. (About) sixty percent of senior living leads flow through just two national aggregators.
4. Meanwhile demand keeps climbing. Contra Costa's sixty plus population hits three hundred forty eight thousand by twenty thirty. Nearly a third of the county.
5. Operators who own their search (presence) pay twelve hundred to twenty eight hundred per move in. Same resident, a fraction of the cost.
6. They own their leads instead of renting them. We mapped the whole Concord Walnut Creek market. If you run a community here, let's talk.

All figures from `research/senior-care-market-concord-east-bay.md` (verified brief).

## Version A — Higgsfield skill (gemini_omni + seed_audio + server assembly)

Clips (gemini_omni, 10s, 720p, 9:16, style key A):
1. `0ec9f013-c9ba-406d-b28d-850e103eb4d0` — mascot greet + rising price tag
2. `7e8f6af4-db99-4221-b0fd-08ca615e4b37` — side-scroll, coins drain to vault
3. `cf2a04fb-f32c-4f7c-9f63-e38ef0019eec` — top-down funnel, two golden gates
4. `c25b6aed-ade3-4b58-8ac5-1557ac8c2607` — East Bay map lights up
5. `21c3df21-7aaa-4de2-a88a-d912b7ccf7f8` — split: crumbling vs compounding stack
6. `49dee03f-88f8-4a14-a784-ea16e6b5877d` — mascot CTA + calendar icon

Voice takes (seed_audio, Jason-Rashidnia-v2):
1. `c28e061e-d7c5-48d5-b4fc-30861bd2da9f` (7.95s)
2. `cf512311-0fea-4e1f-b144-a5cd0138c2da` (8.87s)
3. `bc1bfafa-d4a4-4e3c-9e89-403a00650768` (re-voice, rate 12; replaces 6eaad9ec @10.12s)
4. `2cb19246-b359-4d09-8507-b6ff50d45f4c` (8.35s)
5. `9ef1b188-0769-4722-954e-c17369a760aa` (re-voice, rate 15; replaces f5ad466e @11.53s)
6. `cc23ee25-cfcf-4bee-bc5d-36ef86c09972` (9.94s)

## Version B — Replicate-skill pipeline via hosted equivalents

Same models the `ai-short-form-video` skill specifies (Seedance 2.0 + ElevenLabs), hosted on
Higgsfield because the sandbox egress policy blocks `api.replicate.com` and the CDN (no local
FFmpeg assembly possible either — assembled server-side instead).

Clips (seedance_2_0, 10s, 720p, 9:16, style key B):
1. `c1bf5e25-b105-40e2-9884-ba94e0099130` — ghost greet + price tag (start_image)
2. `c5bd821e-25b4-4d0b-aa79-c7adae0cbf9a` — coins drain to vault, dusk street
3. `4a444fe3-0b8c-4bc2-bef3-f94fbb63e11d` — lantern funnel, two gates (declined "Earth zoom out" preset)
4. `821f22fa-bc3a-45cd-91e7-2831d0c29798` — aerial East Bay dawn
5. `fb92d15b-cd8b-4ddd-9c63-6688ad6e2ef4` — split coin stacks + ghost
6. `345f240d-0fb3-4611-9984-936bdc2c4197` — ghost CTA + calendar

Voice takes (text2speech_v2, variant elevenlabs, Jason-Rashidnia-v2):
1. `a8e0a09d-b288-467d-8e46-b2c452d21d61` (6.48s)
2. `cb6bb0a6-bcf7-4067-a023-1ef14923c185` (7.60s)
3. `edc322b3-e919-4f76-8501-51f985d8a7a8` (6.72s)
4. `976114f9-e181-40b8-9274-c4430eea9948` (9.76s)
5. `248b2925-fc4c-4c90-8d8e-7064169d7bf1` (7.28s)
6. `f8f4da9b-61fc-4da1-aaca-556e96504846` (7.44s)

## Assembly

`explainer_video`, 720×1280, subtitles ON — font `marker` (A), `anton` (B).

- **Version A final MP4:** job `38ba3111-c4bb-4010-af3f-6d345d46f99a`
  https://d8j0ntlcm91z4.cloudfront.net/user_3Dy7PYQVVFkVoVTjl7BMjITCYXD/hf_20260723_011726_38ba3111-c4bb-4010-af3f-6d345d46f99a.mp4
- **Version B final MP4:** job `2040906f-71e7-45dd-b639-af032a083d17`
  https://d8j0ntlcm91z4.cloudfront.net/user_3Dy7PYQVVFkVoVTjl7BMjITCYXD/hf_20260723_012854_2040906f-71e7-45dd-b639-af032a083d17.mp4

Block 6 of Version B: first render flagged by moderation (flaky), clean on retry as-is —
final clip job is `f3918ee2-ebc4-4857-a610-4e36fe68b91e` (replaces `345f240d`).

## Decisions (July 23, 2026 — post-comparison)

- **Pipeline: Higgsfield only.** Replicate is dropped going forward (egress-blocked here anyway,
  and the Higgsfield stack won the comparison). Use the `ai-short-form-video-higgsfield` skill.
- **Voice: Seed Audio** (`model: seed_audio`) with cloned voice `Jason-Rashidnia-v2`
  (`86273945-2824-494f-811f-df4cba0f5fe1`, `voice_type: element`) — Jason confirmed this engine
  is closest to his real voice. Do NOT use the text2speech_v2/elevenlabs variant.
- **Character: JASON HIMSELF, not the ghost.** The ghost-mascot renders (v1 videos) are
  superseded — Jason is the on-camera brand. Ghost stays logo-only.
- **Format: hybrid.** Photoreal lip-synced Jason for Block 1 (hook) and Block 6 (CTA);
  clean branded data-visual b-roll for Blocks 2–5.
- **Likeness: train a Soul** (5–20 photos, `show_characters action=train`). Soul → hero
  portrait stills via `soul_2` → those stills feed Seedance 2.0.
- **Talking-head engine: Seedance 2.0** with `image_references` (Jason portrait) +
  `audio_references` (the seed_audio VO take) — identity + lip-sync. NOTE: `start_image`
  and `audio_references` are mutually exclusive (E006) — use references only.
- **Captions: one word at a time, FFmpeg-burned** (server phrase captions got cut off —
  do not reuse). Style: big bold white, active word in brand gold, black outline,
  centered ~60% height. Assemble the master WITHOUT server subtitles, then burn ASS
  captions locally using real take durations (block N audio starts at 10×(N−1) + (10−takeDur)/2).

### Blocked on Jason (as of this writing)

1. **5–20 photos of Jason** uploaded to the Higgsfield media library (app) for Soul training —
   only ~3 candidate jpgs exist there now and they can't be verified from this sandbox.
2. **Network allowlist** for `d8j0ntlcm91z4.cloudfront.net` + `d2ol7oe51mr4n9.cloudfront.net`
   in the Claude Code environment settings — unlocks FFmpeg caption burning AND visual QC
   of generations from inside the session.

## Environment notes

- Egress policy blocks `api.replicate.com`, `replicate.delivery`, and Higgsfield CDN — native
  Replicate runs and local FFmpeg post-processing need those hosts allowlisted in the
  environment's network policy first. Replicate API key provided by Jason (not stored here).
- Superseded takes: `6eaad9ec-550f-4561-af86-97cb86f47228`, `f5ad466e-af12-4990-a233-004f1d4a4631` (too long).
- First style-key pair (mascot.gif reference, superseded by user-designated image): `d5d9085f`, `92314611`.
