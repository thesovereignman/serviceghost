import { z } from 'zod'
import { normalizeUsPhone } from '@/lib/leads/phone'
import { isAssessmentTrade } from '@/lib/leads/trades'

export const websiteField = z
  .string()
  .min(3, "That doesn't look like a web address.")
  .max(300)
  .trim()
  .transform((v) => v.replace(/^https?:\/\//i, '').replace(/\/.*$/, ''))
  .refine(
    (v) => /^[a-z0-9][a-z0-9.-]*\.[a-z]{2,}$/i.test(v) && !v.includes('..'),
    "That doesn't look like a full business address — include the domain, e.g. marinosplumbing.com"
  )

export const assessmentSchema = z.object({
  website: websiteField,
  name: z.string().min(1, 'So we know who to write to.').max(120).trim(),
  email: z
    .string()
    .email("That email doesn't look complete — the ghost needs somewhere to send the scan.")
    .max(200)
    .trim(),
  phone: z
    .string()
    .min(7, 'Add a mobile number so Jason can text you the score.')
    .max(32)
    .trim()
    .transform((v, ctx) => {
      const e164 = normalizeUsPhone(v)
      if (!e164) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Use a US mobile number, e.g. (512) 555-0148.',
        })
        return z.NEVER
      }
      return e164
    }),
  businessName: z.string().min(1, 'The business name that shows on the scorecard.').max(160).trim(),
  businessType: z
    .string()
    .min(1, 'Pick your trade.')
    .refine(isAssessmentTrade, 'Pick a trade from the list, or Other.'),
  smsConsent: z.boolean().optional(),
})

/** The public scorecard only needs a site to inspect and an inbox for delivery. */
export const assessmentPageSchema = z.object({
  website: websiteField,
  email: assessmentSchema.shape.email,
  businessType: z.string().optional(),
}).transform(({ website, email, businessType }) => ({
  website,
  email,
  // Existing downstream systems expect a nonempty contact name; email copy
  // can safely say "Hi there" until the prospect chooses to share a name.
  name: 'there',
  phone: null,
  businessName: null,
  businessType: businessType && isAssessmentTrade(businessType) ? businessType : null,
  smsConsent: false,
}))
