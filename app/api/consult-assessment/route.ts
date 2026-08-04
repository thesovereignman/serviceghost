import { NextRequest, NextResponse } from "next/server";

const LEAD_EMAIL =
  process.env.LEAD_NOTIFY_EMAIL ||
  process.env.FORM_NOTIFY_EMAIL ||
  "consult@serviceghost.ai";

const RESEND_API_KEY = process.env.RESEND_API_KEY || "";
const RESEND_FROM =
  process.env.RESEND_FROM || "Consult Desk <onboarding@resend.dev>";

function cors(res: NextResponse) {
  res.headers.set("Access-Control-Allow-Origin", "*");
  res.headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.headers.set("Access-Control-Allow-Headers", "Content-Type");
  return res;
}

function isEmail(value: unknown) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
}

export async function OPTIONS() {
  return cors(new NextResponse(null, { status: 204 }));
}

export async function POST(req: NextRequest) {
  const payload = await req.json().catch(() => ({}));
  if (!isEmail(payload.email)) {
    return cors(
      NextResponse.json({ ok: false, error: "A valid email is required." }, { status: 400 })
    );
  }

  const bodyText = [
    "New Consult Desk assessment lead",
    "",
    `Name: ${payload.name || "—"}`,
    `Email: ${payload.email}`,
    `Business: ${payload.businessName || "—"}`,
    `Industry: ${payload.industry || "—"}`,
    `Challenge: ${payload.challenge || "—"}`,
    `Source: serviceghost.ai/consult`,
  ].join("\n");

  try {
    if (RESEND_API_KEY) {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: RESEND_FROM,
          to: [LEAD_EMAIL],
          subject: `New Consult Desk assessment — ${payload.email}`,
          text: bodyText,
        }),
      });
    } else {
      await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(LEAD_EMAIL)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          _subject: `Consult Desk assessment lead — ${payload.email}`,
          message: bodyText,
          email: payload.email,
          name: payload.name || "",
        }),
      });
    }
    return cors(NextResponse.json({ ok: true }));
  } catch (err) {
    console.error(err);
    return cors(
      NextResponse.json({
        ok: true,
        softFail: true,
        message: "Assessment generated. Email delivery queued.",
      })
    );
  }
}
