"""Gaspar — Pipecat voice bot (SmallWebRTC + Deepgram + OpenAI-compatible LLM + Fish Audio).

System prompt and tool schemas stay on this process. The Next.js widget never
receives them. Keys come from env only.
"""

from __future__ import annotations

import os
from typing import Any

from dotenv import load_dotenv
from loguru import logger

load_dotenv()

from pipecat.audio.vad.silero import SileroVADAnalyzer
from pipecat.frames.frames import LLMRunFrame
from pipecat.pipeline.pipeline import Pipeline
from pipecat.pipeline.runner import PipelineRunner
from pipecat.pipeline.task import PipelineParams, PipelineTask
from pipecat.processors.aggregators.llm_context import LLMContext
from pipecat.processors.aggregators.llm_response_universal import (
    LLMContextAggregatorPair,
    LLMUserAggregatorParams,
)
from pipecat.runner.types import RunnerArguments, SmallWebRTCRunnerArguments
from pipecat.services.deepgram.stt import DeepgramSTTService
from pipecat.services.fish.tts import FishAudioTTSService
from pipecat.services.openai.llm import OpenAILLMService
from pipecat.transports.base_transport import BaseTransport

from agent_config import first_message, load_agent_config, system_prompt
from tools import bind_tools

try:
    from pipecat.processors.frameworks.rtvi import RTVIConfig, RTVIObserver, RTVIProcessor
except ImportError:  # pragma: no cover
    RTVIConfig = None  # type: ignore
    RTVIObserver = None  # type: ignore
    RTVIProcessor = None  # type: ignore


def _require_env(*names: str) -> str:
    for name in names:
        value = os.environ.get(name)
        if value:
            return value
    joined = " or ".join(names)
    raise RuntimeError(f"Missing required env: {joined}")


def _first_env(*names: str) -> str | None:
    for name in names:
        value = os.environ.get(name, "").strip()
        if value:
            return value
    return None


def _build_llm() -> OpenAILLMService:
    cfg = load_agent_config().get("llm") or {}
    default_base = str(cfg.get("default_base_url") or "https://api.x.ai/v1")
    default_model = str(cfg.get("default_model") or "grok-3-mini")
    api_key = _require_env("GASPAR_LLM_API_KEY", "XAI_API_KEY", "OPENAI_API_KEY")
    base_url = _first_env("GASPAR_LLM_BASE_URL", "OPENAI_BASE_URL") or default_base
    model = _first_env("GASPAR_LLM_MODEL", "OPENAI_MODEL") or default_model
    return OpenAILLMService(
        api_key=api_key,
        base_url=base_url,
        settings=OpenAILLMService.Settings(
            model=model,
            system_instruction=system_prompt(),
            temperature=0.4,
        ),
    )


def _build_tts() -> FishAudioTTSService:
    api_key = _require_env("FISH_AUDIO_API_KEY", "FISH_API_KEY")
    voice = _require_env("FISH_AUDIO_VOICE_ID")
    model = os.environ.get("FISH_AUDIO_MODEL", "s2.1-pro")
    return FishAudioTTSService(
        api_key=api_key,
        settings=FishAudioTTSService.Settings(
            voice=voice,
            model=model,
            latency="balanced",
        ),
    )


async def _notify_via_rtvi(rtvi: Any, payload: dict[str, Any]) -> None:
    if rtvi is None:
        logger.warning("RTVI unavailable; dropping client payload {payload}", payload=payload)
        return
    if hasattr(rtvi, "send_server_message"):
        await rtvi.send_server_message(payload)
        return
    try:
        from pipecat.processors.frameworks.rtvi import RTVIServerMessageFrame

        await rtvi.push_frame(RTVIServerMessageFrame(data=payload))
    except Exception as exc:  # pragma: no cover
        logger.exception("Failed to notify client: {exc}", exc=exc)


async def run_bot(transport: BaseTransport, runner_args: RunnerArguments) -> None:
    cfg = load_agent_config()
    idle = int(cfg.get("max_call_seconds") or getattr(runner_args, "pipeline_idle_timeout_secs", 600) or 600)

    stt = DeepgramSTTService(api_key=_require_env("DEEPGRAM_API_KEY"))
    tts = _build_tts()
    llm = _build_llm()

    session_state: dict[str, str] = {"source_page": ""}
    rtvi = RTVIProcessor(config=RTVIConfig(config=[])) if RTVIProcessor and RTVIConfig else None

    async def notify(payload: dict[str, Any]) -> None:
        await _notify_via_rtvi(rtvi, payload)

    tool_fns = bind_tools(notify, session_state)
    context = LLMContext(tools=tool_fns)
    user_aggregator, assistant_aggregator = LLMContextAggregatorPair(
        context,
        user_params=LLMUserAggregatorParams(vad_analyzer=SileroVADAnalyzer()),
    )

    stages = [transport.input()]
    if rtvi is not None:
        stages.append(rtvi)
    stages.extend(
        [
            stt,
            user_aggregator,
            llm,
            tts,
            transport.output(),
            assistant_aggregator,
        ]
    )
    pipeline = Pipeline(stages)

    observers = [RTVIObserver(rtvi)] if rtvi is not None and RTVIObserver else []

    intro = first_message()

    if rtvi is not None:

        @rtvi.event_handler("on_client_ready")
        async def on_client_ready(processor):  # noqa: ARG001
            if hasattr(rtvi, "set_bot_ready"):
                await rtvi.set_bot_ready()

        @rtvi.event_handler("on_client_message")
        async def on_client_message(processor, message):  # noqa: ARG001
            data = getattr(message, "data", message) or {}
            if isinstance(data, dict):
                page = data.get("sourcePage") or data.get("source_page")
                if page:
                    session_state["source_page"] = str(page)[:500]
            # Some SDKs wrap {type, data}
            inner = data.get("data") if isinstance(data, dict) else None
            if isinstance(inner, dict) and inner.get("sourcePage"):
                session_state["source_page"] = str(inner["sourcePage"])[:500]

    task = PipelineTask(
        pipeline,
        params=PipelineParams(enable_metrics=True, enable_usage_metrics=True),
        observers=observers,
        idle_timeout_secs=idle,
    )

    @transport.event_handler("on_client_connected")
    async def on_client_connected_legacy(transport, client):  # noqa: ARG001
        logger.info("Gaspar client connected")
        context.add_message(
            {
                "role": "developer",
                "content": (
                    "A visitor just joined. Greet them using this exact first message, "
                    f"then wait: {intro}"
                ),
            }
        )
        await task.queue_frames([LLMRunFrame()])

    @transport.event_handler("on_client_disconnected")
    async def on_client_disconnected_legacy(transport, client):  # noqa: ARG001
        logger.info("Gaspar client disconnected")
        await task.cancel()

    runner = PipelineRunner()
    await runner.run(task)


async def bot(runner_args: RunnerArguments):
    """Pipecat runner / Pipecat Cloud entry point."""
    from pipecat.transports.smallwebrtc.transport import SmallWebRTCTransport

    if not isinstance(runner_args, SmallWebRTCRunnerArguments):
        raise RuntimeError(
            "Gaspar draft transport is SmallWebRTC only. "
            "Start with: python bot.py -t webrtc"
        )

    transport = SmallWebRTCTransport(webrtc_connection=runner_args.webrtc_connection)
    await run_bot(transport, runner_args)


if __name__ == "__main__":
    from pipecat.runner.run import app, main
    from fastapi.responses import JSONResponse

    @app.middleware("http")
    async def require_internal_secret(request, call_next):
        path = request.url.path
        if path.startswith("/api/offer") or path in {"/start", "/api/offer"}:
            expected = os.environ.get("GASPAR_INTERNAL_SECRET") or os.environ.get("SESSION_SECRET")
            header = request.headers.get("authorization", "")
            if not expected or header != f"Bearer {expected}":
                return JSONResponse({"error": "unauthorized"}, status_code=401)
        return await call_next(request)

    @app.get("/healthz")
    async def healthz():
        return {"status": "ok", "agent": "gaspar"}

    main()
