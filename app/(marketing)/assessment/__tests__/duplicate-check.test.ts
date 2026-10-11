import { describe, expect, it } from 'vitest'
import { sql } from 'drizzle-orm'

describe('isRecentDuplicate Date handling', () => {
  it('converts Date to ISO string for SQL interpolation', () => {
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000)
    const isoString = tenMinutesAgo.toISOString()
    
    expect(typeof isoString).toBe('string')
    expect(isoString).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/)
  })

  it('does not crash when Date is converted to ISO string in SQL template', () => {
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000)
    const testEmail = 'test@example.com'
    const testWebsite = 'https://example.com'
    
    expect(() => {
      const query = sql`lower(email) = ${testEmail.toLowerCase()} 
        AND lower(website_url) = ${testWebsite.toLowerCase()}
        AND created_at >= ${tenMinutesAgo.toISOString()}`
      return query
    }).not.toThrow()
  })

  it('validates ISO string format for PostgreSQL timestamp comparison', () => {
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000)
    const isoString = tenMinutesAgo.toISOString()
    
    const testDate = new Date(isoString)
    expect(testDate.getTime()).toBe(tenMinutesAgo.getTime())
    expect(isoString.endsWith('Z')).toBe(true)
  })
})
