import { NextRequest, NextResponse } from "next/server";

export async function OPTIONS() {
  const res = new NextResponse(null, { status: 204 });
  res.headers.set("Access-Control-Allow-Origin", "*");
  res.headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.headers.set("Access-Control-Allow-Headers", "Content-Type");
  return res;
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  console.log(
    JSON.stringify({
      type: "consult_desk_event",
      name: String(body.name || "unknown").slice(0, 80),
      props: body.props || {},
      path: String(body.path || "").slice(0, 200),
      ts: new Date().toISOString(),
    })
  );

  const key = process.env.POSTHOG_PROJECT_API_KEY || process.env.NEXT_PUBLIC_POSTHOG_KEY;
  const host = process.env.POSTHOG_HOST || "https://us.i.posthog.com";
  if (key) {
    try {
      await fetch(`${host.replace(/\/$/, "")}/capture/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          api_key: key,
          event: body.name || "unknown",
          properties: {
            ...(body.props || {}),
            $current_url: body.path,
            distinct_id: body.distinctId || "anonymous",
          },
        }),
      });
    } catch (err) {
      console.error("posthog forward failed", err);
    }
  }

  const res = new NextResponse(null, { status: 204 });
  res.headers.set("Access-Control-Allow-Origin", "*");
  return res;
}
