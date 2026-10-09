"""Function-calling handlers. LLM schemas stay on this server; Next.js executes writes."""

from __future__ import annotations

import os
from typing import Any, Callable

import aiohttp

from pipecat.services.llm_service import FunctionCallParams

NotifyFn = Callable[[dict[str, Any]], Any]


def _app_url() -> str:
    return os.environ.get("GASPAR_APP_URL", "http://127.0.0.1:3000").rstrip("/")


def _secret() -> str:
    return os.environ.get("GASPAR_INTERNAL_SECRET") or os.environ.get("SESSION_SECRET") or ""


async def _post_json(path: str, payload: dict[str, Any]) -> dict[str, Any]:
    secret = _secret()
    if not secret:
        return {"ok": False, "error": "missing_internal_secret"}
    url = f"{_app_url()}{path}"
    headers = {
        "Authorization": f"Bearer {secret}",
        "Content-Type": "application/json",
    }
    timeout = aiohttp.ClientTimeout(total=20)
    async with aiohttp.ClientSession(timeout=timeout) as session:
        async with session.post(url, json=payload, headers=headers) as resp:
            try:
                data = await resp.json()
            except Exception:
                data = {"ok": False, "error": f"http_{resp.status}"}
            if not isinstance(data, dict):
                return {"ok": False, "error": "invalid_response"}
            return data


def bind_tools(notify_client: NotifyFn, session_state: dict[str, str]):
    """Return direct-function tools closed over session state + RTVI notify."""

    async def capture_lead(
        params: FunctionCallParams,
        name: str,
        phone: str,
        email: str,
        trade: str = "",
        monthly_calls: str = "",
        lead_spend: str = "",
        summary: str = "",
        consent: bool = False,
    ):
        """Save a qualified contractor lead after they give name, phone, email, and consent.

        Args:
            name: Visitor's first and last name.
            phone: Direct phone number, including country code if given.
            email: Work email.
            trade: Trade they work in, e.g. HVAC, roofing, plumbing, electrical.
            monthly_calls: Rough monthly inbound call volume and missed-call share.
            lead_spend: What they spend a month on leads or ads.
            summary: Short summary of the conversation and next step.
            consent: True only if they agreed Service Ghost may contact them.
        """
        payload = {
            "name": name,
            "phone": phone,
            "email": email,
            "trade": trade,
            "monthlyCalls": monthly_calls,
            "leadSpend": lead_spend,
            "summary": summary,
            "sourcePage": session_state.get("source_page", ""),
            "consent": bool(consent),
        }
        result = await _post_json("/api/gaspar/lead", payload)
        await params.result_callback(result)

    async def open_booking(
        params: FunctionCallParams,
        name: str = "",
        email: str = "",
        phone: str = "",
    ):
        """Open the free 15-minute Fix My Leaks with Jason calendar on screen.

        Args:
            name: Visitor name to prefill.
            email: Visitor email to prefill.
            phone: Visitor phone to prefill.
        """
        result = await _post_json(
            "/api/gaspar/tools",
            {"tool": "open_booking", "name": name, "email": email, "phone": phone},
        )
        url = result.get("url") if isinstance(result, dict) else None
        await notify_client(
            {
                "type": "open_booking",
                "url": url or "https://serviceghost.ai/book",
                "label": (result or {}).get("label", "Fix My Leaks with Jason — 15 min"),
            }
        )
        await params.result_callback({"ok": True, "url": url, "hint": "calendar_on_screen"})

    async def show_scorecard(params: FunctionCallParams):
        """Show the free Job Leak Score card (link to /assessment)."""
        result = await _post_json("/api/gaspar/tools", {"tool": "show_scorecard"})
        url = result.get("url") if isinstance(result, dict) else None
        await notify_client(
            {
                "type": "show_scorecard",
                "url": url or "https://serviceghost.ai/assessment",
                "label": (result or {}).get("label", "Free Job Leak Score"),
            }
        )
        await params.result_callback({"ok": True, "url": url, "hint": "scorecard_on_screen"})

    return [capture_lead, open_booking, show_scorecard]
