# Gaspar — voice widget (Pipecat + Fish Audio)

Draft only. Flag off by default. No production deploy, no merge, no live writes on preview.

Gaspar is Service Ghost’s in-browser AI guide. Stack: **Pipecat** (Python) + **Fish Audio TTS** + **Deepgram STT** + an **OpenAI-compatible LLM** (defaults to **xAI Grok** at `https://api.x.ai/v1`, env-overridable) + **SmallWebRTC** transport. ElevenLabs is not used.

Approved commercial facts in `services/gaspar-voice/agent.json` (server-side only): Ghost System **$4,997** (includes month one of **Ghost Care**; live in 72 business hours or we work free until it is); Ghost Care **$497/mo** or **$4,970/yr** upfront (two months free), no contract; free Job Leak Score plus **$97** full Scorecard 3.0 (credited toward Ghost System within 30 days).

## Flag

`NEXT_PUBLIC_GASPAR_ENABLED` must be the exact string `true` or the marketing layout does not mount the widget (no extra DOM). Unset preview HTML stays byte-identical.

`GASPAR_LIVE_WRITES=true` is required for Supabase `leads` inserts, SES, and GHL. Anything else is dry-run. Preview deploys share the live DB — leave this unset.

## Architecture

```
Browser (Daylight widget, @pipecat-ai/client-js + client-react)
  POST /api/gaspar/session     → cookie + SmallWebRTC connect params
  POST /api/gaspar/webrtc      → proxies SDP/ICE to the bot (secret header)
Pipecat bot (services/gaspar-voice)
  tools capture_lead / open_booking / show_scorecard
    → POST /api/gaspar/lead and /api/gaspar/tools (Bearer GASPAR_INTERNAL_SECRET)
```

Prompt, first message, and tool schemas: `services/gaspar-voice/agent.json`. Never shipped to page JS (Outfitter leaked theirs in the client).

## Local

1. Start the bot: see `services/gaspar-voice/README.md`.
2. Next.js `.env.local`: `NEXT_PUBLIC_GASPAR_ENABLED=true`, `GASPAR_BOT_URL=http://127.0.0.1:7860`, matching `GASPAR_INTERNAL_SECRET`.
3. Do not set `GASPAR_LIVE_WRITES` unless you intend to write the live DB.

## Env vars

### Next.js (Vercel — do not set the public flag on Production from this PR)

| Var | Required | Notes |
|-----|----------|--------|
| `NEXT_PUBLIC_GASPAR_ENABLED` | no | Only `true` mounts the widget |
| `GASPAR_BOT_URL` | to talk | Pipecat process, no trailing slash |
| `GASPAR_INTERNAL_SECRET` | to talk | Shared with the bot; falls back to `SESSION_SECRET` |
| `GASPAR_LIVE_WRITES` | no | Only `true` writes leads / GHL / SES |
| `NEXT_PUBLIC_APP_URL` | existing | Used to build book/scorecard URLs |
| `GHL_*` | existing | Used only when live writes **and** `GHL_SYNC_ENABLED=true` |
| `NEXT_PUBLIC_POSTHOG_KEY` | existing | Widget events no-op when unset |

### Bot (`services/gaspar-voice/.env`)

| Var | Required | Notes |
|-----|----------|--------|
| `FISH_AUDIO_API_KEY` | yes | Also accepts `FISH_API_KEY` |
| `FISH_AUDIO_VOICE_ID` | yes | Clone a warm mid-low American voice |
| `FISH_AUDIO_MODEL` | no | Default `s2.1-pro`. `s2.1-pro-free` is $0 for prototyping |
| `DEEPGRAM_API_KEY` | yes | Nova-3 streaming |
| `GASPAR_LLM_API_KEY` | yes | Or `XAI_API_KEY` / `OPENAI_API_KEY` |
| `GASPAR_LLM_BASE_URL` | no | Default `https://api.x.ai/v1` (Grok). Override for OpenAI or another compatible host |
| `GASPAR_LLM_MODEL` | no | Default `grok-3-mini`. Override e.g. `gpt-4o-mini` |
| `GASPAR_APP_URL` | yes | Next.js origin the bot calls for tools |
| `GASPAR_INTERNAL_SECRET` | yes | Same value as Next.js |

Do not put Fish, Deepgram, or LLM keys in Next.js.

## Transport choice

**SmallWebRTC** (chosen): peer-to-peer, no Daily/LiveKit bill, default in Pipecat quickstarts. Needs STUN (Google STUN is wired) and **TURN for some mobile NATs** before production.

**Daily** fallback: 1:1 voice is free on Pipecat Cloud; better echo cancellation; extra vendor. Swap the client transport import; the rest of the widget stays.

## Latency (not measured here; typical cascaded stack)

| Hop | Typical |
|-----|---------|
| Silero VAD endpointing | ~200–400 ms after they stop talking |
| Deepgram streaming STT | partials in ~200–400 ms |
| LLM first token | 200–800 ms (mini / Grok-mini) |
| Fish Audio TTFA | vendor claims sub-second |
| **Heard reply (TTFA)** | **~0.7–1.8 s** on a healthy region |

SmallWebRTC adds little vs Daily for 1:1. Video avatars (Tavus/HeyGen) would add 100–370+ ms and cost; not in this draft.

Cheaper STT alternative: **Groq Whisper** (`pipecat-ai[groq]`) is often lower $/min than Deepgram but higher latency. Deepgram Nova-3 at $0.0048/min is the quality default.

## Monthly cost estimate (web widget, no telephony)

Assumptions: bot speaks ~50% of connected minutes; Fish `s2.1-pro`; Deepgram Nova-3 monolingual streaming; LLM ~$0.01/connected minute (`grok-3-mini` default; override with `GASPAR_LLM_MODEL`); **no TURN vendor**. Prices checked 9–10 Oct 2026.

Sources: [Fish Audio pricing](https://docs.fish.audio/developer-guide/models-pricing/pricing-and-rate-limits) ($15 / 1M UTF-8 bytes ≈ 12 hours of speech → **~$0.021 per spoken minute**), [Deepgram pricing](https://deepgram.com/pricing) (Nova-3 streaming **$0.0048/min**), [Pipecat Cloud](https://www.daily.co/pricing/pipecat-cloud/) (agent-1x **$0.01/min** compute), SmallWebRTC **$0**. Fly.io shared-cpu-1x ~**$5–8/mo** always-on instead of per-minute hosting.

| Connected minutes | Fish TTS (~50% talk) | Deepgram STT | LLM (est.) | Hosting | Transport | **Total** |
|---|---|---|---|---|---|---|
| 100 | ~$1.04 | $0.48 | ~$1 | Cloud $1 **or** Fly ~$6 | $0 | **~$3.50 cloud / ~$8 Fly** |
| 500 | ~$5.20 | $2.40 | ~$5 | Cloud $5 **or** Fly ~$6 | $0 | **~$18 cloud / ~$19 Fly** |
| 2,000 | ~$20.80 | $9.60 | ~$20 | Cloud $20 **or** Fly ~$6 | $0 | **~$70 cloud / ~$57 Fly** |

LLM is the swing factor. Default is Grok at `https://api.x.ai/v1` (`grok-3-mini`). Override `GASPAR_LLM_BASE_URL` / `GASPAR_LLM_MODEL` for OpenAI or another compatible host. Fish `s2.1-pro-free` is $0 under fair-use (no TTFA/DPA).

## PostHog events

`gaspar_widget_open`, `gaspar_call_start`, `gaspar_call_end`, `gaspar_lead_captured` (property `dry_run`), `gaspar_booking_clicked`, `gaspar_scorecard_clicked`.

## Preview / production fences

- Draft PR only. Do not merge. Do not set Vercel Production env to enable the widget.
- Do not submit marketing forms or set `GASPAR_LIVE_WRITES=true` on preview URLs (live DB, SES, GHL).
- Bot process is separate from Vercel — widget “Talk” on a preview will 503 until `GASPAR_BOT_URL` points at a running bot.

## Open questions

See the PR body.
