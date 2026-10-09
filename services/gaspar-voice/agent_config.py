"""Load Gaspar's server-side agent config. Never send this file to the browser."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

_CONFIG_PATH = Path(__file__).with_name("agent.json")


def load_agent_config() -> dict[str, Any]:
    with _CONFIG_PATH.open(encoding="utf-8") as fh:
        return json.load(fh)


def system_prompt() -> str:
    return str(load_agent_config()["system_prompt"])


def first_message() -> str:
    return str(load_agent_config()["first_message"])
