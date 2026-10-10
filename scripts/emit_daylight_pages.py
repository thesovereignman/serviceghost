#!/usr/bin/env python3
from pathlib import Path
import re

SRC = Path("/tmp/daylight-jsx")
OUT = Path("/workspace/components/daylight/content")
OUT.mkdir(parents=True, exist_ok=True)

REPLACES = [
    ("data-slot=\"h1\"", ""),
    ("onsubmit=\"return false\"", ""),
    ('<div className="grid2" style={{gap: "16px"}}></div>', ""),
    (
        '<div className="sec-head"><div className="eyebrow">Ways to pay</div>',
        "",
    ),
    (
        '<h3>Hand over access</h3><p>Pay in full, 3 payments of $1,666, or $997 to reserve your slot. Then share your domain, Google profile and phone setup. </p>',
        '<h3>Hand over access</h3><p>Share your domain, Google profile and phone setup. We start the 72-hour clock when intake is complete.</p>',
    ),
    (
        "$4,997 (pay in full, 3 × $1,666, or $997 to reserve; month 1 of Ghost Care included), then $497/mo, no contract",
        "$4,997 (month 1 of Ghost Care included), then $497/mo or $4,970/yr, no contract",
    ),
    (
        "Ghost System is $4,997, live in 72 business hours. Pay in full, in 3 payments of $1,666, or reserve your launch slot with $997 and pay the rest at go-live. Month 1 of Ghost Care is included, then $497/mo, no contract.",
        "Ghost System is $4,997, live in 72 business hours. Month 1 of Ghost Care is included, then $497/mo or $4,970/yr, no contract.",
    ),
    (
        '<details open><summary>How do I pay for Ghost System?</summary><p>Pay in full, in 3 payments of $1,666, or reserve your launch slot with $997 and pay the rest at go-live. Your money is backed by the 72-hour promise: live in 72 business hours of intake and access, or we work free until it is.</p></details>',
        "",
    ),
    (
        "An AI receptionist picks up and books the job.",
        "An AI receptionist picks up and takes the job details.",
    ),
    (
        "The one that books the job, not just takes a message, and hands emergencies to a person.",
        "The one that answers, writes up the job, and sends it to you — and hands emergencies to a person.",
    ),
    (
        '<details open><summary>Will it quote prices over the phone?</summary><p>Placeholder answer. </p></details>',
        "",
    ),
    (
        '<h2>A person reads every score.</h2>',
        "<h2>What happens after you send your site.</h2>",
    ),
    (
        "Back in 24 to 48 hours. A person reads it first.",
        "Back in 24 to 48 hours.",
    ),
    (
        '<div className="p">$497<small>/mo</small></div><div className="s">We run it. No contract.</div>',
        '<div className="p">$497<small>/mo</small></div><div className="s">or $4,970/yr. No contract.</div>',
    ),
    (
        '<div className="price">$497<small>/mo</small></div>',
        '<div className="price">$497<small>/mo</small></div><p className="cap">or $4,970/yr</p>',
    ),
    ("details open>", "details>"),
    ("alt=\"\"", 'alt=""'),
]

IMG_ALTS = {
    "S1-B.jpg": "Contractor walking a job site with a phone in hand",
    "S2-T1.jpg": "Trade van parked at a house",
    "S2-T2.jpg": "Technician at a residential service call",
    "S2-T3.jpg": "Close-up of a contractor at work",
    "S2-T4.jpg": "Home-service truck and crew",
    "S2-T5.jpg": "Owner on a job with a phone nearby",
    "S2-T6.jpg": "Residential job in progress",
    "S3-B-glow.jpg": "Phone glowing on a night stand after hours",
    "S3-C.jpg": "Paper estimate on a desk",
    "S3-D-mappack.jpg": "Phone showing a missed call over a map",
    "S4-A-booking.jpg": "Phone screen with a booking confirmation",
    "S4-B.jpg": "Contractor driving between jobs",
    "S4-C.jpg": "Calendar and phone on a kitchen counter",
    "S6-A-scorecard.jpg": "Sample Job Leak Scorecard on a laptop",
    "S7-A-report.jpg": "Sample monthly leak report",
    "S9-A.jpg": "Contractor on the phone at a job site",
    "S10-A.jpg": "Owner reviewing a cleaned-up Google profile on a phone",
    "S11-A.jpg": "Empty job site at dusk",
    "hero-ladder-ringing.jpg": "Contractor on a ladder hammering siding while his phone rings in his hip pouch",
}

FORM_MARKER = "{__ASSESSMENT_FORM__}"
CALC_MARKER = "{__LEAK_CALC__}"
BOOK_MARKER = "{__BOOK_EMBED__}"
HERO_SCAN_MARKER = "{__HERO_SCAN__}"

NAMES = {
    "index": "HomeContent",
    "pricing": "PricingContent",
    "how-it-works": "HowItWorksContent",
    "assessment": "AssessmentContent",
    "book": "BookCopy",
    "ghost-system": "GhostSystemContent",
    "for-plumbing": "TradeTemplateContent",
    "ai-answering-service-for-contractors": "AiAnsweringContent",
}


def patch(t: str, name: str) -> str:
    for a, b in REPLACES:
        t = t.replace(a, b)
    t = re.sub(
        r'<details>\s*<summary>How can I pay.*?</details>',
        "",
        t,
        flags=re.S,
    )
    t = re.sub(
        r'<details>\s*<summary>What does the \$997 deposit do\?</summary>.*?</details>',
        "",
        t,
        flags=re.S,
    )
    t = re.sub(
        r'<details>\s*<summary>How can I pay for Ghost System\?</summary>.*?</details>',
        "",
        t,
        flags=re.S,
    )
    t = re.sub(
        r'<p className="cap"[^>]*>Pay in full, in 3 payments.*?</p>',
        "",
        t,
    )
    # alts
    def alt_sub(m):
        src = m.group(1)
        file = src.rsplit("/", 1)[-1]
        alt = IMG_ALTS.get(file, "Illustrative photo of home-service work")
        rest = m.group(2) or ""
        if 'alt="' in rest or "alt='" in rest:
            rest = re.sub(r'alt="[^"]*"', f'alt="{alt}"', rest)
            return f'<img src="{src}"{rest}'
        return f'<img src="{src}" alt="{alt}"{rest}'

    t = re.sub(r'<img src="([^"]+)"([^>]*)/>', lambda m: alt_sub(m) + " />" if False else alt_sub(m).rstrip(" /") + " />", t)
    t = re.sub(r'<img src="([^"]+)"([^>]*)/>', lambda m: _img(m), t)

    if name == "assessment":
        t = re.sub(
            r'<form className="form".*?</form>',
            FORM_MARKER,
            t,
            count=1,
            flags=re.S,
        )
        t = re.sub(
            r'<div className="calc">.*?</div></div></div></section>',
            CALC_MARKER + "</div></section>",
            t,
            count=1,
            flags=re.S,
        )
    if name == "index":
        # inject URL-only scan under hero CTAs
        t = t.replace(
            '<div className="tert">Want the full write-up?',
            HERO_SCAN_MARKER + '<div className="tert">Want the full write-up?',
            1,
        )
        t = t.replace(
            'id="scan"',
            'id="scan"',
        )
    if name == "book":
        t = re.sub(
            r'<div>\s*$',
            "",
            t,
        )
        # replace remaining calendar column
        t = re.sub(
            r'<div><p className="cap" style=\{\{marginTop: "10px"\}\}>Calendar not loading\?.*$',
            BOOK_MARKER + "</div></div></div></section>",
            t,
            flags=re.S,
        )
        # if the placeholder was already stripped, the right column may be empty
        if BOOK_MARKER not in t:
            t = t.replace(
                "</div></div></div></section>",
                BOOK_MARKER + "</div></div></div></section>",
                1,
            ) if t.count("</div></div></div></section>") else t
            # append embed before last close of split
            if BOOK_MARKER not in t:
                t = t.replace(
                    '<div className="split"',
                    '<div className="split"',
                    1,
                )
                t += BOOK_MARKER
    return t


def _img(m):
    src = m.group(1)
    rest = m.group(2) or ""
    file = src.rsplit("/", 1)[-1]
    alt = IMG_ALTS.get(file, "Illustrative photo of home-service work")
    rest = re.sub(r'\s*alt="[^"]*"', "", rest)
    rest = re.sub(r"\s*alt='[^']*'", "", rest)
    return f'<img src="{src}" alt="{alt}"{rest} />'


HEADER = """import { AssessmentForm } from '@/components/marketing/assessment-form'
import { HeroScanForm } from '@/components/marketing/hero-scan-form'
import { LeakCalc } from '@/components/daylight/leak-calc'
import { BookingEmbed } from '@/components/daylight/booking-embed'

export function {name}() {{
  return (
    <>
{body}
    </>
  )
}}
"""


def to_body(t: str) -> str:
    t = t.replace(FORM_MARKER, "<AssessmentForm surface=\"page\" />")
    t = t.replace(
        HERO_SCAN_MARKER,
        '<div style={{marginTop: 28, maxWidth: 540}}><HeroScanForm /></div>',
    )
    t = t.replace(CALC_MARKER, "<LeakCalc />")
    t = t.replace(BOOK_MARKER, "<BookingEmbed />")
    # indent
    lines = t.splitlines()
    return "\n".join("      " + line if line else "" for line in lines)


for f in SRC.glob("*.jsx"):
    raw = f.read_text()
    cleaned = patch(raw, f.stem)
    # drop remaining payment FAQ if any
    if "$1,666" in cleaned or "Ways to pay" in cleaned:
        print("WARN leftover", f.stem)
    name = NAMES[f.stem]
    body = to_body(cleaned)
    tsx = HEADER.replace("{name}", name).replace("{body}", body)
    # only import what is used
    if "<AssessmentForm" not in tsx:
        tsx = tsx.replace("import { AssessmentForm } from '@/components/marketing/assessment-form'\n", "")
    if "<HeroScanForm" not in tsx:
        tsx = tsx.replace("import { HeroScanForm } from '@/components/marketing/hero-scan-form'\n", "")
    if "<LeakCalc" not in tsx:
        tsx = tsx.replace("import { LeakCalc } from '@/components/daylight/leak-calc'\n", "")
    if "<BookingEmbed" not in tsx:
        tsx = tsx.replace("import { BookingEmbed } from '@/components/daylight/booking-embed'\n", "")
    (OUT / f"{f.stem}.tsx").write_text(tsx)
    print("wrote", f.stem, len(tsx), "pay", cleaned.count("$1,666"), "books", cleaned.count("books the job"))
