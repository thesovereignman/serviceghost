/**
 * Parser for DataForSEO Google Reviews responses (business_data/google/reviews/task_get)
 */

const DAY_MS = 24 * 60 * 60 * 1000

export interface ParsedReview {
  id: string
  timestamp: string
  rating: number | null
  text: string | null
  ownerReply: string | null
}

export interface ParsedReviewsResult {
  /** When the reviews were fetched; the 90-day window ends here */
  asOf: string | null
  title: string | null
  cid: string | null
  placeId: string | null
  totalReviews: number
  rating: number | null
  reviews: ParsedReview[]
  reviewsLast90Days: number
  /** Share of fetched reviews with an owner reply; null when there are no reviews to reply to */
  ownerReplyRate: number | null
  repliesFound: number
  newestReview: string | null
}

export function parseReviewsResponse(response: any): ParsedReviewsResult {
  const task = response?.tasks?.[0]
  const ok = task && (task.status_code === 20000 || task.status_code === 20100)
  const result = ok ? task.result?.[0] : null

  const reviews: ParsedReview[] = (result?.items ?? []).map((item: any) => {
    // owner_answer is a string in task_get responses; older payloads used { text }
    const answer = item.owner_answer
    const ownerReply = typeof answer === 'string' ? answer : answer?.text ?? null
    return {
      id: item.review_id ?? '',
      timestamp: item.timestamp ?? '',
      rating: item.rating?.value ?? null,
      text: item.review_text ?? null,
      ownerReply: ownerReply && ownerReply.trim().length > 0 ? ownerReply : null,
    }
  })

  const asOf: string | null = result?.datetime ?? null
  const end = asOf ? new Date(asOf).getTime() : Date.now()
  const times = reviews.map(r => new Date(r.timestamp).getTime()).filter(t => !Number.isNaN(t))
  const repliesFound = reviews.filter(r => r.ownerReply !== null).length

  return {
    asOf,
    title: result?.title ?? null,
    cid: result?.cid ?? null,
    placeId: result?.place_id ?? null,
    totalReviews: result?.reviews_count ?? result?.rating?.votes_count ?? reviews.length,
    rating: result?.rating?.value ?? null,
    reviews,
    reviewsLast90Days: times.filter(t => t <= end && t > end - 90 * DAY_MS).length,
    ownerReplyRate: reviews.length > 0 ? repliesFound / reviews.length : null,
    repliesFound,
    newestReview: times.length > 0 ? new Date(Math.max(...times)).toISOString() : null,
  }
}
