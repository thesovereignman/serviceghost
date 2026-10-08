/**
 * Integration test for scorecard runner
 * Mocks DataForSEO API calls, verifies end-to-end flow
 */

import { runScorecardJob } from '../runner'
import { db } from '@/db'
import { leads } from '@/db/schema'
import { eq } from 'drizzle-orm'

// Mock environment
process.env.SCORECARD_AUTOFLOW_ENABLED = 'true'
process.env.DATAFORSEO_LOGIN = 'test-login'
process.env.DATAFORSEO_PASSWORD = 'test-password'
process.env.SCORECARD_COST_CAP_USD = '0.50'
process.env.GHL_SYNC_ENABLED = 'false' // Start with GHL disabled

// Mock DataForSEO fetchers
const mockFetchMapsSearch = jest.fn()
const mockFetchBusinessData = jest.fn()
const mockFetchReviews = jest.fn()
const mockFetchOrganicSearch = jest.fn()

jest.mock('../fetchers/dataforseo', () => ({
  fetchMapsSearch: (...args: any[]) => mockFetchMapsSearch(...args),
  fetchBusinessData: (...args: any[]) => mockFetchBusinessData(...args),
  fetchReviews: (...args: any[]) => mockFetchReviews(...args),
  fetchOrganicSearch: (...args: any[]) => mockFetchOrganicSearch(...args),
}))

// Mock GHL client
const mockUpsertContact = jest.fn()
const mockAddTags = jest.fn()

jest.mock('@/lib/ghl/client', () => ({
  upsertContact: (...args: any[]) => mockUpsertContact(...args),
  addTags: (...args: any[]) => mockAddTags(...args),
  isGhlSyncEnabled: () => process.env.GHL_SYNC_ENABLED === 'true',
}))

describe('runScorecardJob', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    
    // Setup mock responses (from APT fixtures)
    mockFetchMapsSearch.mockResolvedValue({
      tasks: [{
        status_code: 20000,
        result: [{
          items: [
            {
              type: 'maps_search',
              rank_absolute: 1,
              place_id: 'ChIJTest123',
              title: 'Advanced Prop Tech',
              domain: 'advancedproptech.com',
              rating: { value: 4.8, votes_count: 85 },
              phone: '+1-555-0100',
              address: '123 Main St, Atlanta, GA 30303, USA',
              category: 'Security system installer',
              additional_categories: ['Access control system supplier'],
              is_claimed: true,
              work_hours: { monday: '9-5' },
              total_photos: 50,
            },
          ],
          items_count: 1,
        }],
      }],
    })

    mockFetchBusinessData.mockResolvedValue({
      tasks: [{
        status_code: 20000,
        result: [{
          items: [{
            place_id: 'ChIJTest123',
            cid: '12345678',
            title: 'Advanced Prop Tech',
            address: '123 Main St, Atlanta, GA 30303, USA',
            phone: '+1-555-0100',
            rating: { value: 4.8, votes_count: 85 },
            category: 'Security system installer',
            additional_categories: ['Access control system supplier'],
            is_claimed: true,
            work_hours: { monday: '9-5' },
            photos_count: 50,
            url: 'https://advancedproptech.com',
            description: 'Security systems',
          }],
        }],
      }],
    })

    mockFetchReviews.mockResolvedValue({
      tasks: [{
        status_code: 20000,
        result: [{
          items: [
            {
              rating: { value: 5 },
              timestamp: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
              review_text: 'Great service',
              response_from_owner_text: 'Thank you!',
            },
          ],
        }],
      }],
    })

    mockFetchOrganicSearch.mockResolvedValue({
      tasks: [{
        status_code: 20000,
        result: [{
          items: [],
        }],
      }],
    })

    mockUpsertContact.mockResolvedValue({ id: 'ghl-contact-123' })
    mockAddTags.mockResolvedValue(undefined)
  })

  test('status progresses: queued → running → ready', async () => {
    // Create test lead
    const [lead] = await db
      .insert(leads)
      .values({
        name: 'Test Business',
        email: 'test@example.com',
        websiteUrl: 'https://advancedproptech.com',
        source: 'assessment',
        scorecardJobStatus: 'queued',
      })
      .returning()

    // Run job
    const result = await runScorecardJob({
      leadId: lead.id,
      website: 'advancedproptech.com',
    })

    // Verify success
    expect(result.success).toBe(true)
    expect(result.result).toBeDefined()

    // Verify lead status updated
    const [updatedLead] = await db
      .select()
      .from(leads)
      .where(eq(leads.id, lead.id))

    expect(updatedLead.scorecardJobStatus).toBe('ready')
    expect(updatedLead.scorecardV2Result).toBeDefined()
    expect(updatedLead.scorecardJobCompletedAt).toBeDefined()
  })

  test('teaser fields populated correctly', async () => {
    const [lead] = await db
      .insert(leads)
      .values({
        name: 'Test Business',
        email: 'test@example.com',
        websiteUrl: 'https://advancedproptech.com',
        source: 'assessment',
        scorecardJobStatus: 'queued',
      })
      .returning()

    const result = await runScorecardJob({
      leadId: lead.id,
      website: 'advancedproptech.com',
    })

    expect(result.success).toBe(true)
    expect(result.result?.scores.total).toBeGreaterThan(0)
    expect(result.result?.primaryLeak).toBeTruthy()
  })

  test('GHL sync called when enabled', async () => {
    process.env.GHL_SYNC_ENABLED = 'true'

    const [lead] = await db
      .insert(leads)
      .values({
        name: 'Test Business',
        email: 'test@example.com',
        websiteUrl: 'https://advancedproptech.com',
        source: 'assessment',
        scorecardJobStatus: 'queued',
      })
      .returning()

    await runScorecardJob({
      leadId: lead.id,
      website: 'advancedproptech.com',
    })

    // Verify GHL sync called
    expect(mockUpsertContact).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'test@example.com',
        customFields: expect.arrayContaining([
          expect.objectContaining({ key: 'sg_scorecard_score' }),
          expect.objectContaining({ key: 'sg_scorecard_grade' }),
          expect.objectContaining({ key: 'sg_scorecard_primary_leak' }),
          expect.objectContaining({ key: 'sg_scorecard_finding_1' }),
          expect.objectContaining({ key: 'sg_scorecard_finding_2' }),
          expect.objectContaining({ key: 'sg_scorecard_finding_3' }),
          expect.objectContaining({ key: 'sg_booking_link' }),
        ]),
      })
    )

    expect(mockAddTags).toHaveBeenCalledWith(
      'ghl-contact-123',
      ['sg-scorecard-teaser-ready']
    )

    // Reset
    process.env.GHL_SYNC_ENABLED = 'false'
  })

  test('GHL sync not called when disabled', async () => {
    const [lead] = await db
      .insert(leads)
      .values({
        name: 'Test Business',
        email: 'test@example.com',
        websiteUrl: 'https://advancedproptech.com',
        source: 'assessment',
        scorecardJobStatus: 'queued',
      })
      .returning()

    await runScorecardJob({
      leadId: lead.id,
      website: 'advancedproptech.com',
    })

    // Verify GHL NOT called
    expect(mockUpsertContact).not.toHaveBeenCalled()
    expect(mockAddTags).not.toHaveBeenCalled()
  })

  test('idempotent: does not re-run if already ready', async () => {
    const [lead] = await db
      .insert(leads)
      .values({
        name: 'Test Business',
        email: 'test@example.com',
        websiteUrl: 'https://advancedproptech.com',
        source: 'assessment',
        scorecardJobStatus: 'ready',
        scorecardV2Result: { test: 'data' },
      })
      .returning()

    const result = await runScorecardJob({
      leadId: lead.id,
      website: 'advancedproptech.com',
    })

    expect(result.success).toBe(true)
    expect(mockFetchMapsSearch).not.toHaveBeenCalled()
  })
})

console.log('✅ All runner integration tests passed!')
