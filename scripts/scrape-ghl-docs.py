#!/usr/bin/env python3
"""Resume Firecrawl scrapes into research/ghl-docs/ with rate-limit backoff."""
from __future__ import annotations

import json
import pathlib
import re
import subprocess
import time

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / "research" / "ghl-docs"
OUT.mkdir(parents=True, exist_ok=True)
MANIFEST_PATH = OUT / "MANIFEST.json"
LOG = ROOT / ".firecrawl" / "scrape-runner.log"
LOG.parent.mkdir(parents=True, exist_ok=True)


def log(msg: str) -> None:
    line = f"{time.strftime('%H:%M:%S')} {msg}"
    print(line, flush=True)
    with LOG.open("a") as f:
        f.write(line + "\n")


def slug_from_url(url: str) -> str:
    path = re.sub(r"^https?://[^/]+/", "", url).rstrip("/")
    path = re.sub(r"[^a-zA-Z0-9/_-]+", "-", path)
    return path[:180]


def load_manifest() -> list[dict]:
    if MANIFEST_PATH.exists():
        try:
            return json.loads(MANIFEST_PATH.read_text())
        except Exception:
            return []
    return []


def save_manifest(manifest: list[dict]) -> None:
    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2))


def scrape_one(url: str, dest: pathlib.Path) -> tuple[bool, str]:
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = ROOT / ".firecrawl" / "single.md"
    if tmp.exists():
        tmp.unlink()
    r = subprocess.run(
        [
            "npx",
            "--yes",
            "firecrawl-cli",
            "scrape",
            url,
            "--only-main-content",
            "-f",
            "markdown",
            "-o",
            str(tmp),
        ],
        cwd=str(ROOT),
        capture_output=True,
        text=True,
    )
    blob = (r.stdout or "") + (r.stderr or "")
    if "Rate limit" in blob or "rate limit" in blob.lower():
        return False, "rate_limit"
    if r.returncode != 0 or not tmp.exists() or tmp.stat().st_size < 20:
        return False, blob[:300]
    header = (
        f"---\nsource: {url}\nscraped_at: "
        f"{time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())}\n---\n\n"
    )
    dest.write_text(header + tmp.read_text())
    return True, ""


def build_queue() -> list[tuple[str, str]]:
    marketplace = [
        u.strip()
        for u in (OUT / "_maps" / "marketplace-nonversioned.txt").read_text().splitlines()
        if u.strip()
    ]
    help_urls = [
        u.strip()
        for u in (OUT / "_maps" / "help-priority-750.txt").read_text().splitlines()
        if u.strip()
    ]
    api_article = (
        "https://help.gohighlevel.com/support/solutions/articles/"
        "48001060529-highlevel-api-documentation"
    )
    if api_article not in help_urls:
        help_urls = [api_article] + help_urls

    crit_keys = (
        "/contacts/",
        "/opportunities/",
        "/oauth/",
        "/locations/",
        "/calendars/",
        "/conversations/",
        "/webhooks",
        "/tags",
        "rate-limits",
        "Authorization",
        "/custom-fields",
    )
    critical = [u for u in marketplace if any(k in u for k in crit_keys)]
    rest_m = [u for u in marketplace if u not in critical]
    # Order: critical API → help priority → remaining marketplace
    # (help articles are higher value for the brain once contacts/ops are in)
    queue: list[tuple[str, str]] = (
        [(u, "marketplace") for u in critical]
        + [(u, "help") for u in help_urls]
        + [(u, "marketplace") for u in rest_m]
    )
    return queue


def main() -> None:
    manifest = load_manifest()
    done = {m["url"] for m in manifest if m.get("ok")}
    queue = [(u, s) for u, s in build_queue() if u not in done]
    log(f"resume queue={len(queue)} already_ok={len(done)}")

    pause = 5
    i = 0
    while i < len(queue):
        url, section = queue[i]
        dest = OUT / section / (slug_from_url(url) + ".md")
        ok, err = scrape_one(url, dest)
        if err == "rate_limit":
            log("rate_limit — sleep 45s")
            time.sleep(45)
            ok, err = scrape_one(url, dest)
            if err == "rate_limit":
                log("rate_limit again — sleep 90s")
                time.sleep(90)
                ok, err = scrape_one(url, dest)
        if ok:
            manifest.append(
                {
                    "url": url,
                    "ok": True,
                    "section": section,
                    "path": str(dest.relative_to(ROOT)),
                }
            )
            log(f"OK [{len([m for m in manifest if m.get('ok')])}] {section} {url}")
            i += 1
            save_manifest(manifest)
            time.sleep(pause)
        else:
            manifest.append(
                {"url": url, "ok": False, "section": section, "error": err[:200]}
            )
            log(f"FAIL {url} :: {err[:120]}")
            save_manifest(manifest)
            i += 1
            time.sleep(8)

    ok_n = sum(1 for m in manifest if m.get("ok"))
    fail_n = sum(1 for m in manifest if not m.get("ok"))
    log(f"DONE ok={ok_n} fail={fail_n}")


if __name__ == "__main__":
    main()
