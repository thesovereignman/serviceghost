/**
 * Parser for DataForSEO Google Reviews responses
 */

export interface ParsedReviewsResult {
  totalReviews: number
  rating: number | null
  reviews: Array<{
    id: string
    timestamp: string
    rating: number
    text: string | null
    ownerReply: string | null
    ownerReplyTimestamp: string | null
  }>
  reviewsLast90Days: number
  ownerReplyRate: number
  newestReview: string | null
}

/**
 * Parse DataForSEO reviews task_get response
 */
export function parseReviewsResponse(response: any): ParsedReviewsResult {
  const task = response.tasks?.[0]
  if (!task || (task.status_code !== 20000 && task.status_code !== 20100)) {
    return {
      totalReviews: 0,
      rating: null,
      reviews: [],
      reviewsLast90Days: 0,
      ownerReplyRate: 0,
      newestReview: null,
    }
  }
  
  const result = task.result?.[0]
  if (!result) {
    return {
      totalReviews: 0,
      rating: null,
      reviews: [],
      reviewsLast90Days: 0,
      ownerReplyRate: 0,
      newestReview: null,
    }
  }
  
  const items = result.items || []
  const reviews: Array<{
    id: string
    timestamp: string
    rating: number
    text: string | null
    ownerReply: string | null
    ownerReplyTimestamp: string | null
  }> = items.map((item: any) => ({
    id: item.review_id || item.id || '',
    timestamp: item.timestamp || '',
    rating: item.rating?.value ?? 0,
    text: item.review_text || null,
    ownerReply: item.owner_answer?.text || null,
    ownerReplyTimestamp: item.owner_answer?.timestamp || null,
  }))
  
  // Calculate metrics
  const now = new Date()
  const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
  
  const reviewsLast90Days = reviews.filter((r) => {
    if (!r.timestamp) return false
    const reviewDate = new Date(r.timestamp)
    return reviewDate >= ninetyDaysAgo
  }).length
  
  const reviewsWithReplies = reviews.filter((r) => r.ownerReply !== null).length
  const ownerReplyRate = reviews.length > 0 ? reviewsWithReplies / reviews.length : 0
  
  const newestReview = reviews.length > 0 && reviews[0].timestamp ? reviews[0].timestamp : null
  
  return {
    totalReviews: result.reviews_count ?? reviews.length,
    rating: result.rating?.value ?? null,
    reviews,
    reviewsLast90Days,
    ownerReplyRate,
    newestReview,
  }
}
