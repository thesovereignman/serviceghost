/**
 * Unit tests for DataForSEO reviews parser
 */

import { describe, it, expect } from 'vitest'
import { parseReviewsResponse } from '../dataforseo-reviews'

describe('parseReviewsResponse', () => {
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
})
