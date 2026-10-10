import { describe, expect, it } from 'vitest'
import { assessmentSchema } from '../assessment-schema'

const valid = {
  website: 'https://marinosplumbing.com/contact',
  name: 'Mike Rivera',
  email: 'mike@marinosplumbing.com',
  phone: '(512) 555-0148',
  businessName: 'Marinos Plumbing',
  businessType: 'Plumbing',
  smsConsent: true,
}

describe('assessmentSchema', () => {
  it('accepts the six capture fields and strips the website to a domain', () => {
    const parsed = assessmentSchema.parse(valid)
    expect(parsed.website).toBe('marinosplumbing.com')
    expect(parsed.phone).toBe('+15125550148')
    expect(parsed.businessType).toBe('Plumbing')
    expect(parsed.smsConsent).toBe(true)
  })

  it('requires phone, business name, and a listed trade', () => {
    expect(assessmentSchema.safeParse({ ...valid, phone: '' }).success).toBe(false)
    expect(assessmentSchema.safeParse({ ...valid, businessName: '' }).success).toBe(false)
    expect(assessmentSchema.safeParse({ ...valid, businessType: 'Not a trade' }).success).toBe(false)
  })

  it('accepts Other as a trade', () => {
    expect(assessmentSchema.parse({ ...valid, businessType: 'Other' }).businessType).toBe('Other')
  })
})
