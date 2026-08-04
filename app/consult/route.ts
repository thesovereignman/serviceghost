import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { NextResponse } from "next/server";

export const dynamic = "force-static";

/** Serves Consult Desk at https://serviceghost.ai/consult */
export async function GET() {
  const file = join(process.cwd(), "public", "consult", "index.html");
  const html = await readFile(file, "utf8");
  return new NextResponse(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
