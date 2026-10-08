import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

const PROCEED_ACCESS_ID = '6d7c0a3a-4202-4d6a-a193-a5cf84c51027'
const HTML_PATH = join(process.cwd(), 'content/scorecard-v3/proceed-access.html')

export const runtime = 'nodejs'

export async function GET(
  _request: Request,
  context: { params: Promise<{ prospectId: string }> },
) {
  const { prospectId } = await context.params
  if (prospectId !== PROCEED_ACCESS_ID) {
    return new Response(null, { status: 404 })
  }

  const body = await readFile(HTML_PATH)
  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  })
}
