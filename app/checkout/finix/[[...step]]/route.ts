// Intentionally isolated from the marketing layout and analytics. Never mounts in production.
import { handleReview } from '../../../../lib/finix/review.mjs'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 30

export async function GET(request: Request) {
  return handleReview(request)
}

export async function POST(request: Request) {
  return handleReview(request)
}
