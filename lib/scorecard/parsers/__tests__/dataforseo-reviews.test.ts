/**
 * Unit tests for DataForSEO reviews parser
 */

import { describe, it, expect } from 'vitest'
import { loadFixture } from '../../load-fixture'
import { parseReviewsResponse } from '../dataforseo-reviews'

describe('parseReviewsResponse', () => {
  it('reads owner_answer as a string, matching the real task_get shape', () => {
    const result = parseReviewsResponse({
      tasks: [{
        status_code: 20000,
        result: [{
          datetime: '2026-10-08 06:04:57 +00:00',
          reviews_count: 2,
          rating: { value: 5 },
          items: [
            { review_id: '1', timestamp: '2026-05-29 17:39:22 +00:00', rating: { value: 5 }, owner_answer: 'Thank you!' },
            { review_id: '2', timestamp: '2026-04-01 12:00:00 +00:00', rating: { value: 5 }, owner_answer: '   ' },
          ],
        }],
      }],
    })
    expect(result.ownerReplyRate).toBe(0.5)
    expect(result.reviews[0].ownerReply).toBe('Thank you!')
    expect(result.reviews[1].ownerReply).toBeNull()
  })

  it('returns a null reply rate when there are 0 reviews', () => {
    const result = parseReviewsResponse({
      tasks: [{
        status_code: 20000,
        result: [{
          datetime: '2026-10-08 06:07:40 +00:00',
          reviews_count: 0,
          rating: { value: null, votes_count: null },
          items: null,
        }],
      }],
    })
    expect(result.totalReviews).toBe(0)
    expect(result.rating).toBeNull()
    expect(result.ownerReplyRate).toBeNull()
    expect(result.reviewsLast90Days).toBe(0)
  })

  it('should calculate owner reply rate from owner_answer field', () => {
    const mockResponse = {
      tasks: [{
        status_code: 20000,
        result: [{
          reviews_count: 4,
          rating: { value: 4.5 },
          items: [
            {
              review_id: '1',
              timestamp: '2026-10-01',
              rating: { value: 5 },
              review_text: 'Great service!',
              owner_answer: {
                text: 'Thank you!',
                timestamp: '2026-10-02',
              },
            },
            {
              review_id: '2',
              timestamp: '2026-09-15',
              rating: { value: 4 },
              review_text: 'Good work',
              owner_answer: {
                text: 'We appreciate your feedback!',
                timestamp: '2026-09-16',
              },
            },
            {
              review_id: '3',
              timestamp: '2026-09-10',
              rating: { value: 3 },
              review_text: 'Okay',
              owner_answer: null, // No reply
            },
            {
              review_id: '4',
              timestamp: '2026-09-05',
              rating: { value: 5 },
              review_text: 'Excellent!',
              owner_answer: null, // No reply
            },
          ],
        }],
      }],
    }
    
    const result = parseReviewsResponse(mockResponse)
    
    // 2 out of 4 reviews have owner replies = 50%
    expect(result.ownerReplyRate).toBe(0.5)
    expect(result.reviews.length).toBe(4)
    
    // Check that owner replies are correctly extracted
    expect(result.reviews[0].ownerReply).toBe('Thank you!')
    expect(result.reviews[1].ownerReply).toBe('We appreciate your feedback!')
    expect(result.reviews[2].ownerReply).toBeNull()
    expect(result.reviews[3].ownerReply).toBeNull()
  })
  
  it('should handle 100% owner reply rate', () => {
    const mockResponse = {
      tasks: [{
        status_code: 20000,
        result: [{
          reviews_count: 3,
          rating: { value: 4.7 },
          items: [
            {
              review_id: '1',
              timestamp: '2026-10-01',
              rating: { value: 5 },
              review_text: 'Great!',
              owner_answer: { text: 'Thanks!', timestamp: '2026-10-02' },
            },
            {
              review_id: '2',
              timestamp: '2026-09-15',
              rating: { value: 5 },
              review_text: 'Awesome!',
              owner_answer: { text: 'Appreciate it!', timestamp: '2026-09-16' },
            },
            {
              review_id: '3',
              timestamp: '2026-09-10',
              rating: { value: 4 },
              review_text: 'Good',
              owner_answer: { text: 'Thank you!', timestamp: '2026-09-11' },
            },
          ],
        }],
      }],
    }
    
    const result = parseReviewsResponse(mockResponse)
    
    // All 3 reviews have owner replies = 100%
    expect(result.ownerReplyRate).toBe(1.0)
  })
  
  it('should handle 0% owner reply rate', () => {
    const mockResponse = {
      tasks: [{
        status_code: 20000,
        result: [{
          reviews_count: 2,
          rating: { value: 4.0 },
          items: [
            {
              review_id: '1',
              timestamp: '2026-10-01',
              rating: { value: 4 },
              review_text: 'Okay',
              owner_answer: null,
            },
            {
              review_id: '2',
              timestamp: '2026-09-15',
              rating: { value: 4 },
              review_text: 'Decent',
              owner_answer: null,
            },
          ],
        }],
      }],
    }
    
    const result = parseReviewsResponse(mockResponse)
    
    // No owner replies = 0%
    expect(result.ownerReplyRate).toBe(0)
  })

  describe('real Advanced Prop Tech fixtures', () => {
    it('parses APT as 0 reviews, no rating, no reply rate', () => {
      const raw = loadFixture('reviews-advanced-prop-tech.json')
      const payload = raw.tasks[0].result[0]
      // Real task_get shape: no items array and no reviews_count when the listing has none
      expect(payload.items).toBeNull()
      expect(payload.reviews_count).toBeNull()
      expect(payload.rating.value).toBeNull()

      const r = parseReviewsResponse(raw)
      expect(r.title).toBe('Advanced Prop Tech')
      expect(r.totalReviews).toBe(0)
      expect(r.rating).toBeNull()
      expect(r.ownerReplyRate).toBeNull()
      expect(r.reviewsLast90Days).toBe(0)
      expect(r.newestReview).toBeNull()
    })

    it('parses Security One as 13/13 replies (100%)', () => {
      const r = parseReviewsResponse(loadFixture('reviews-security-one-services.json'))
      expect(r.totalReviews).toBe(13)
      expect(r.reviews).toHaveLength(13)
      expect(r.repliesFound).toBe(13)
      expect(r.ownerReplyRate).toBe(1)
      expect(r.reviewsLast90Days).toBe(0)
      expect(r.newestReview).toBe('2026-05-29T17:39:22.000Z')
      expect(typeof r.reviews[0].ownerReply).toBe('string')
      expect(typeof loadFixture('reviews-security-one-services.json').tasks[0].result[0].items[0].owner_answer).toBe('string')
    })

    it('parses True Protection as 1/1 replies (100%)', () => {
      const r = parseReviewsResponse(loadFixture('reviews-true-protection.json'))
      expect(r.totalReviews).toBe(1)
      expect(r.repliesFound).toBe(1)
      expect(r.ownerReplyRate).toBe(1)
      expect(r.newestReview).toBe('2021-11-12T19:59:36.000Z')
    })

    it('parses Electrician Atlanta as 0 replies among the newest 50 of 93', () => {
      const r = parseReviewsResponse(loadFixture('reviews-electrician-atlanta.json'))
      expect(r.totalReviews).toBe(93)
      expect(r.reviews).toHaveLength(50)
      expect(r.repliesFound).toBe(0)
      expect(r.ownerReplyRate).toBe(0)
      expect(r.reviewsLast90Days).toBe(0)
    })
  })
})
