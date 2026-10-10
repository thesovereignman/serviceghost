#!/usr/bin/env python3
"""One-shot HTML→JSX helper for Daylight mockups. Not a runtime dependency."""
from __future__ import annotations

import html as htmlmod
import re
from pathlib import Path

SRC = Path("/tmp/daylight-src")
OUT = Path("/tmp/daylight-jsx")
OUT.mkdir(exist_ok=True)

HREF = {
    "index.html": "/",
    "pricing.html": "/pricing",
    "how-it-works.html": "/how-it-works",
    "assessment.html": "/assessment",
    "for-plumbing.html": "/for/plumbing",
    "book.html": "/book",
    "ghost-system.html": "/ghost-system",
    "ai-answering-service-for-contractors.html": "/ai-answering-service-for-contractors",
    "#todo/for/hvac": "/for/hvac",
    "#todo/for/roofing": "/for/roofing",
    "#todo/for/electrical": "/for/electrical",
    "#todo/for": "/for",
    "#todo/about": "/about",
    "#todo/answers": "/how-it-works",
    "#todo/privacy": "/privacy",
    "#todo/terms": "/terms",
}

ATTR_MAP = {
    "class": "className",
    "for": "htmlFor",
    "tabindex": "tabIndex",
    "colspan": "colSpan",
    "rowspan": "rowSpan",
    "stroke-width": "strokeWidth",
    "stroke-linecap": "strokeLinecap",
    "stroke-linejoin": "strokeLinejoin",
    "fill-opacity": "fillOpacity",
    "clip-path": "clipPath",
    "font-family": "fontFamily",
    "font-size": "fontSize",
    "font-weight": "fontWeight",
    "text-anchor": "textAnchor",
    "xmlns:xlink": "xmlnsXlink",
    "xml:space": "xmlSpace",
    "autocomplete": "autoComplete",
    "autocapitalize": "autoCapitalize",
    "spellcheck": "spellCheck",
    "crossorigin": "crossOrigin",
    "inputmode": "inputMode",
}

VOID = {"img", "input", "br", "hr", "path", "circle", "rect", "line", "polyline", "polygon", "stop", "source", "area", "col"}

COPY = [
    ("answered, booked, and sent to you", "answered, written up, and sent to you"),
    ("answered and booked", "answered, written up, and sent to you"),
    ("Estimate booked · Tue 9:00 AM", "Written up · sent to you"),
    ("Booked · Tue 9:00 AM", "Written up · sent to you"),
    ("asks what the job is, and books it", "asks what the job is, writes it up, and sends it to you"),
    ("The Ghost answers your missed and after-hours calls and books the job", "The Ghost answers your missed and after-hours calls, writes them up, and sends them to you"),
    ("Missed and after-hours calls get answered and booked, day and night.", "Missed and after-hours calls get answered, written up, and sent to you, day and night."),
    ("A site you own that works on a phone and books the estimate.", "A site you own that works on a phone and captures the estimate request."),
    ("It asks what the job is and books it.", "It asks what the job is, writes it up, and sends it to you."),
    ("finds out what the job is, books it on your calendar, and sends the details to your lead manager.", "finds out what the job is and sends the details to your assigned lead manager."),
    ("collects the job details and books the visit.", "collects the job details and sends them to you."),
    ("keeps the phone agent booking missed and after-hours calls", "keeps the phone agent answering missed and after-hours calls"),
    ("books the job, and sends the details", "writes it up, and sends the details"),
    ("and book the job.", "and send it to you."),
    ("Answer emergency and after-hours plumbing calls and book the job.", "Answer emergency and after-hours plumbing calls, write them up, and send them to you."),
    ("Every missed call answered. Every job on the calendar.", "Every missed call answered. Every job written up and sent to you."),
    ("within a day", "in 24 to 48 hours"),
    ("Within a day", "In 24 to 48 hours"),
    ("back within a day", "back in 24 to 48 hours"),
    ("Back within a day", "Back in 24 to 48 hours"),
    ("A person reads it before it's sent.", "The report lands in 24 to 48 hours."),
    ("A person reads it before it goes.", "The report lands in 24 to 48 hours."),
    ("Jason Rashidnia, the founder, cuts anything that isn't true.", "Jason Rashidnia, the founder, reads the findings."),
    ("We don't call. We don't sell your address. One report, then silence unless you reply.", "Jason may text you once with your score."),
    ("Three fields. That's the whole form.", "Your site and how to reach you."),
    ("Three fields. One report, then silence unless you reply.", "Your site and how to reach you. Jason may text you once with your score."),
    ("Nothing else to do. We don't call.", "Next, book 15 minutes with Jason if you want the leaks fixed."),
]


def apply_copy(s: str) -> str:
    for a, b in COPY:
        s = s.replace(a, b)
    return s


def css_to_obj(css: str) -> str:
    parts = []
    for chunk in css.split(";"):
        chunk = chunk.strip()
        if not chunk or ":" not in chunk:
            continue
        k, v = chunk.split(":", 1)
        k = k.strip()
        v = v.strip()
        if k.startswith("--"):
            key = f'"{k}"'
        else:
            key = re.sub(r"-([a-z])", lambda m: m.group(1).upper(), k)
        if re.fullmatch(r"-?\d+(\.\d+)?", v) and not k in ("line-height", "font-weight"):
            val = v
        else:
            val = json_str(v)
        parts.append(f"{key}: {val}")
    return "{" + ", ".join(parts) + "}"


def json_str(v: str) -> str:
    return '"' + v.replace("\\", "\\\\").replace('"', '\\"') + '"'


def attr_to_jsx(name: str, value: str | None) -> str:
    jsx_name = ATTR_MAP.get(name, name)
    if value is None:
        return jsx_name
    if jsx_name == "className" and value == "on":
        value = "on"
    if name == "style":
        return f"style={{{css_to_obj(value)}}}"
    if name in ("checked", "disabled", "required", "open", "hidden", "autoFocus"):
        if value in ("", name, "true"):
            return jsx_name
        return f"{jsx_name}={{{value == 'true'}}}"
    if re.fullmatch(r"-?\d+", value) and name in ("width", "height", "x", "y", "r", "cx", "cy", "rx", "ry", "tabindex"):
        return f"{jsx_name}={{{value}}}"
    return f"{jsx_name}={json_str(value)}"


ATTR_RE = re.compile(r'([:@A-Za-z][\w:.-]*)(?:\s*=\s*(".*?"|\'.*?\'|[^\s>]+))?', re.S)


def convert_tag(tag: str) -> str:
    m = re.match(r"</?([A-Za-z][\w:-]*)", tag)
    if not m:
        return tag
    name = m.group(1)
    closing = tag.startswith("</")
    if closing:
        return f"</{name}>"
    rest = tag[m.end() :].rstrip("/> ").strip()
    attrs = []
    for am in ATTR_RE.finditer(rest):
        an = am.group(1)
        av = am.group(2)
        if av is None:
            attrs.append(attr_to_jsx(an, None))
            continue
        if av[0] in "\"'":
            av = av[1:-1]
        if an == "href":
            av = HREF.get(av, av)
            if av.startswith("assessment.html"):
                av = av.replace("assessment.html", "/assessment")
        if an == "src" and av.startswith("assets/img/"):
            av = "/daylight/img/" + av.split("/")[-1]
        if an == "src" and av.startswith("assets/"):
            av = "/daylight/" + av[len("assets/") :]
        attrs.append(attr_to_jsx(an, htmlmod.unescape(av)))
    self_close = name.lower() in VOID or tag.endswith("/>")
    bits = " ".join([name] + attrs)
    return f"<{bits} />" if self_close else f"<{bits}>"


def html_to_jsx(fragment: str) -> str:
    fragment = apply_copy(fragment)
    out = []
    i = 0
    for m in re.finditer(r"<[^>]+>", fragment):
        text = fragment[i : m.start()]
        if text:
            text = htmlmod.unescape(text)
            text = text.replace("{", "&#123;").replace("}", "&#125;")
            # keep as text; JSX can include raw text
            out.append(text)
        tag = m.group(0)
        if tag.startswith("<!"):
            i = m.end()
            continue
        out.append(convert_tag(tag))
        i = m.end()
    out.append(fragment[i:])
    jsx = "".join(out)
    jsx = re.sub(r"<!--.*?-->", "", jsx, flags=re.S)
    jsx = jsx.replace("className=on", 'className="on"')
    jsx = jsx.replace("href=ghost-system.html", 'href="/ghost-system"')
    jsx = jsx.replace("href=pricing.html", 'href="/pricing"')
    jsx = jsx.replace("href=ai-answering-service-for-contractors.html", 'href="/ai-answering-service-for-contractors"')
    jsx = jsx.replace("href=assessment.html", 'href="/assessment"')
    jsx = jsx.replace("id=pricing", 'id="pricing"')
    jsx = jsx.replace("id=calc", 'id="calc"')
    jsx = jsx.replace("id=pay", 'id="pay"')
    jsx = jsx.replace("id=care", 'id="care"')
    jsx = jsx.replace("id=full-report", 'id="full-report"')
    return jsx


def extract_main(html: str) -> str:
    body = re.search(r"<body[^>]*>(.*)</body>", html, re.S)
    if not body:
        return html
    inner = body.group(1)
    inner = re.sub(r"<header class=\"nav\">.*?</header>", "", inner, flags=re.S)
    inner = re.sub(r"<footer class=\"foot\">.*?</footer>", "", inner, flags=re.S)
    inner = re.sub(r"<script>.*?</script>", "", inner, flags=re.S)
    return inner.strip()


def strip_unwanted(html: str) -> str:
    # payment terms section
    html = re.sub(r'<section[^>]*id=pay.*?</section>', '', html, flags=re.S)
    html = re.sub(r'<section[^>]*id="pay".*?</section>', '', html, flags=re.S)
    html = re.sub(r'<span class="flag">.*?</span>', '', html, flags=re.S)
    html = re.sub(r'<div class="placeholder[^"]*">.*?</div>', '', html, flags=re.S)
    html = re.sub(r'<blockquote class="quote"[^>]*>.*?</blockquote>', '', html, flags=re.S)
    html = re.sub(r'<!-- DRAFT quote:.*?-->', '', html, flags=re.S)
    html = re.sub(r'<p class="cap"[^>]*>Pay in full, in 3 payments.*?</p>', '', html, flags=re.S)
    html = re.sub(r'Your payment options: in full, 3 payments of \$1,666, or \$997 to reserve your slot \(held 7 days\)', 'Whether Ghost System or Ghost Care fits, and the 72-hour promise', html)
    html = re.sub(r'Pick a payment option, hand over access', 'Hand over access', html)
    html = re.sub(r'<h3>Pick a payment option</h3><p>Pay in full, 3 payments of \$1,666, or \$997 to reserve your slot\. We hold your slot 7 days after the call\.</p>', '<h3>Hand over access</h3><p>Share your domain, Google profile and phone setup. We start the 72-hour clock when intake is complete.</p>', html)
    html = re.sub(r'Pay in full, in 3 payments of \$1,666, or \$997 to reserve your slot\. Then share your domain, Google profile and phone setup\.', 'Share your domain, Google profile and phone setup. We start the 72-hour clock when intake is complete.', html)
    html = re.sub(r'<h2>Pay in full, in three, or reserve your slot\.</h2>.*?(?=<div class="sec-head|<section|$)', '', html, flags=re.S)
    html = re.sub(r'<p style="margin-top:18px">Reserve with \$997.*?</p>', '', html, flags=re.S)
    html = re.sub(r'How can I pay for Ghost System\?.*?</details>', '', html, flags=re.S)
    html = re.sub(r'What does the \$997 deposit do\?.*?</details>', '', html, flags=re.S)
    html = re.sub(r'How can I pay\?.*?</details>', '', html, flags=re.S)
    html = re.sub(r'<details open><summary>How can I pay for Ghost System\?</summary>.*?</details>', '', html, flags=re.S)
    html = re.sub(r'book how you want to pay, and go live', 'hand over access, and go live', html)
    html = re.sub(r'pick how you want to pay, and go live', 'hand over access, and go live', html)
    html = re.sub(r'\$4,997, or 3 × \$1,666, or \$997 to reserve', '$4,997', html)
    html = re.sub(r'<div class="grid2" style="gap:16px"><div class="placeholder.*?</div></div>', '', html, flags=re.S)
    return html


for f in SRC.glob("*.html"):
    raw = f.read_text()
    main = extract_main(raw)
    main = strip_unwanted(main)
    jsx = html_to_jsx(main)
    (OUT / (f.stem + ".jsx")).write_text(jsx)
    print(f.stem, len(jsx))
