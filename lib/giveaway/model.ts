import { z } from 'zod'

export const CAMPAIGN_ID = 'golden-ticket-v1'
export const CONSENT_VERSION = 'golden-ticket-2026-10-13'
export const EMAIL_CONSENT = 'I would like Service Ghost to email me business tips and promotional offers. Optional; not required to enter or win. Unsubscribe at any time.'
export const SMS_CONSENT = 'I agree to receive automated marketing texts from Service Ghost at the number provided. Optional; consent is not a condition of purchase, entry or winning. Message frequency varies. Message and data rates may apply. Reply STOP to opt out or HELP for help.'
export const ADMIN_NOTICE = 'Service Ghost will email you about this entry and the contest result. These administrative emails are separate from optional marketing.'

export const campaignSchema = z.object({
  startsAt: z.string().datetime({ offset: true }),
  endsAt: z.string().datetime({ offset: true }),
  drawAt: z.string().datetime({ offset: true }),
  timezone: z.string().refine(v => { try { new Intl.DateTimeFormat('en-US', { timeZone: v }); return true } catch { return false } }),
  rulesVersion: z.string().trim().min(1).max(80),
  rulesText: z.string().trim().min(200).max(30000),
  eligibility: z.string().trim().min(20).max(2000),
  prizeTerms: z.string().trim().min(20).max(4000),
  sponsor: z.string().trim().min(3).max(300),
  supportEmail: z.string().email(),
  capacity: z.number().int().min(1).max(10000),
  rulesApproved: z.boolean(),
  fulfillmentApproved: z.boolean(),
  messagingTested: z.boolean(),
}).superRefine((c, ctx) => {
  if (Date.parse(c.startsAt) >= Date.parse(c.endsAt) || Date.parse(c.endsAt) > Date.parse(c.drawAt)) {
    ctx.addIssue({ code: 'custom', message: 'Dates must be ordered: start, end, draw.' })
  }
  if (/\{\{|\[TBD\]|\[INSERT|REPLACE_ME/i.test(c.rulesText + c.prizeTerms + c.eligibility + c.sponsor)) {
    ctx.addIssue({ code: 'custom', message: 'Replace draft placeholders before saving final terms.' })
  }
})
export type CampaignConfig = z.infer<typeof campaignSchema>
export type Phase = 'draft' | 'open' | 'paused' | 'frozen' | 'drawn' | 'published'
export type Campaign = { id: string; phase: Phase; config: CampaignConfig | null; pool: string[] | null; pool_hash: string | null; draw_order: string[] | null; winner_id: string | null; public_winner: string | null; drawn_at: Date | null }
export type EntryState = 'pending' | 'valid' | 'ineligible'
export const entrySchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254).transform(v => v.toLowerCase()),
  phone: z.string().trim().max(20).refine(v => !v || /^\+[1-9]\d{7,14}$/.test(v), 'Use international format, for example +18135550123.'),
  business: z.string().trim().min(2).max(160),
  businessType: z.enum(['contractor','field_service','appointments','consultations','other_local_service']),
  trade: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(80),
  website: z.string().trim().max(250).refine(v => !v || /^https?:\/\/[^\s]+$/i.test(v), 'Use a full https:// address, or leave this blank.'),
  track: z.enum(['jobs', 'appointments', 'consultations']),
  challenge: z.string().trim().min(10).max(1200),
  inquiryMethod: z.enum(['phone','website','booking','mixed','other']),
  attribution: z.record(z.string().max(40),z.string().max(200)).default({}),
  emailConsent: z.boolean(), smsConsent: z.boolean(),
  adminSmsConsent: z.boolean(),
  eligible: z.literal(true), rulesAccepted: z.literal(true),
  rulesVersion: z.string().max(80),
  websiteConfirm: z.string().max(0),
  source: z.string().max(80).regex(/^[a-zA-Z0-9_.-]*$/),
}).refine(v => !(v.smsConsent||v.adminSmsConsent) || !!v.phone, { path: ['phone'], message: 'A phone number is needed for optional texts.' })
export type EntryInput = z.infer<typeof entrySchema>
export type Entry = { id: string; campaign_id: string; created_at: Date; name: string; email: string; phone: string; business: string; business_type:string; trade:string; state: string; website: string; business_key: string; track: string; challenge:string; inquiry_method:string; attribution:Record<string,string>; source: string; rules_version: string; consent_version: string; consent_text: Record<string,string>; email_consent: boolean; sms_consent: boolean; admin_sms_consent: boolean; review_state: EntryState; review_reason: string | null; ghl_contact_id: string | null }

export function businessKey(business: string, state: string) {
  return `${business.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')}:${state.normalize('NFKC').trim().toLowerCase()}`
}
export function isEntryOpen(c: Campaign, now = new Date()) {
  return c.phase === 'open' && !!c.config && now.getTime() >= Date.parse(c.config.startsAt) && now.getTime() < Date.parse(c.config.endsAt)
}
export function entryWindowEnded(c: Campaign, now = new Date()) {
  return !!c.config && now.getTime() >= Date.parse(c.config.endsAt)
}
export function approvalGaps(config: CampaignConfig | null): string[] {
  if (!config) return ['Final campaign dates, rules, eligibility, sponsor and prize terms']
  return [!config.rulesApproved && 'Official rules approved', !config.fulfillmentApproved && 'Prize fulfillment capacity confirmed', !config.messagingTested && 'GHL receipt and result delivery tested'].filter(Boolean) as string[]
}

export class CampaignError extends Error {}
