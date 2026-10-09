# Gaspar voice bot (Pipecat)

Server-side Pipecat pipeline for the Service Ghost widget. **Do not deploy from the draft PR.** The Next.js app talks to this process through `/api/gaspar/*` (session cookie + `GASPAR_INTERNAL_SECRET`). The system prompt lives in `agent.json` and is never sent to the browser.

## Pipeline

SmallWebRTC (no Daily account) → Silero VAD → Deepgram STT → OpenAI-compatible LLM (default **xAI Grok** at `https://api.x.ai/v1`) → Fish Audio TTS.

Interruptions use Fish as an interruptible TTS service plus Silero endpointing.

## Local

```bash
cd services/gaspar-voice
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # fill keys
python bot.py -t webrtc --host 127.0.0.1 --port 7860
```

In the Next.js app `.env.local`:

```
NEXT_PUBLIC_GASPAR_ENABLED=true
GASPAR_BOT_URL=http://127.0.0.1:7860
GASPAR_INTERNAL_SECRET=<same as bot>
GASPAR_LIVE_WRITES=     # leave unset — dry-run
```

`npm run dev`, open a marketing page, tap **Talk to Gaspar**.

## Deploy (documented, not run)

- **Pipecat Cloud:** `pcc-deploy.toml`. `pipecat cloud secrets set` then `pipecat cloud deploy`. agent-1x is $0.01/min compute.
- **Fly.io:** `fly.toml` + `Dockerfile`. 1 GB RAM for Silero. Keep the machine private to the Next.js proxy.

Put Next.js in front either way. The runner’s `/start` and `/api/offer` are authenticated with `GASPAR_INTERNAL_SECRET`.

Full env list, costs, and latency: [`docs/GASPAR.md`](../../docs/GASPAR.md).
