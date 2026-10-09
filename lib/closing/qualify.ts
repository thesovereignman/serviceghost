import { BOOK_URL } from '@/lib/scorecard/autoflow/constants'
import {
  CALL_BUCKETS,
  DEFAULT_GHL_QUALIFY_FIELD_KEYS,
  SPEND_BUCKETS,
  TRADE_OPTIONS,
  type CallBucket,
  type SpendBucket,
  type TradeValue,
} from './copy'
import { normalizeClosingVariant } from './variant'
import type { ClosingVariant } from './copy'
import type { QualifyAnswers } from './dollar-formulas'

export type QualifyInput = {
  leadId: string
  prospectId?: string | null
  trade: string
  monthlyInboundCalls: string
  monthlyLeadSpend: string
  firstName?: string | null
  email?: string | null
  phone?: string | null
  closingVariant?: string | null
  scorecardUrl?: string | null
  utm?: Record<string, string | undefined>
}

export type QualifyRecord = {
  trade: TradeValue
  monthlyInboundCalls: CallBucket
  monthlyLeadSpend: SpendBucket
  closingVariant: ClosingVariant
  answeredAt: string
}

export type GhlQualifyFieldKeys = {
  trade: string
  monthly_inbound_calls: string
  monthly_lead_spend: string
  closing_variant: string
  scorecard_url: string
}

const TRADE_SET = new Set<string>(TRADE_OPTIONS.map((o) => o.value))
const CALL_SET = new Set<string>(CALL_BUCKETS.map((o) => o.value))
const SPEND_SET = new Set<string>(SPEND_BUCKETS.map((o) => o.value))

export function parseQualifyInput(raw: QualifyInput): QualifyRecord | { error: string } {
  if (!raw.leadId || typeof raw.leadId !== 'string') return { error: 'lead_id_required' }
  if (!TRADE_SET.has(raw.trade)) return { error: 'trade_required' }
  if (!CALL_SET.has(raw.monthlyInboundCalls)) return { error: 'calls_required' }
  if (!SPEND_SET.has(raw.monthlyLeadSpend)) return { error: 'spend_required' }
  return {
    trade: raw.trade as TradeValue,
    monthlyInboundCalls: raw.monthlyInboundCalls as CallBucket,
    monthlyLeadSpend: raw.monthlyLeadSpend as SpendBucket,
    closingVariant: normalizeClosingVariant(raw.closingVariant),
    answeredAt: new Date().toISOString(),
  }
}

export function qualifyAnswersFromRecord(record: QualifyRecord): QualifyAnswers {
  return {
    monthlyInboundCalls: record.monthlyInboundCalls,
    monthlyLeadSpend: record.monthlyLeadSpend,
  }
}

export function parseGhlQualifyFieldKeys(raw: string | undefined): GhlQualifyFieldKeys {
  if (!raw) return { ...DEFAULT_GHL_QUALIFY_FIELD_KEYS }
  try {
    const parsed = JSON.parse(raw) as Partial<GhlQualifyFieldKeys>
    return {
      trade: parsed.trade || DEFAULT_GHL_QUALIFY_FIELD_KEYS.trade,
      monthly_inbound_calls:
        parsed.monthly_inbound_calls || DEFAULT_GHL_QUALIFY_FIELD_KEYS.monthly_inbound_calls,
      monthly_lead_spend:
        parsed.monthly_lead_spend || DEFAULT_GHL_QUALIFY_FIELD_KEYS.monthly_lead_spend,
      closing_variant: parsed.closing_variant || DEFAULT_GHL_QUALIFY_FIELD_KEYS.closing_variant,
      scorecard_url: parsed.scorecard_url || DEFAULT_GHL_QUALIFY_FIELD_KEYS.scorecard_url,
    }
  } catch {
    return { ...DEFAULT_GHL_QUALIFY_FIELD_KEYS }
  }
}

export function firstNameFromFullName(name: string | null | undefined): string {
  if (!name) return ''
  return name.trim().split(/\s+/)[0] ?? ''
}

export function buildBookingRedirectUrl(input: {
  bookUrl?: string
  firstName?: string | null
  email?: string | null
  phone?: string | null
  trade: string
  monthlyInboundCalls: string
  monthlyLeadSpend: string
  closingVariant: string
  scorecardUrl?: string | null
  utm?: Record<string, string | undefined>
  fieldKeys?: GhlQualifyFieldKeys
}): string {
  const keys = input.fieldKeys ?? parseGhlQualifyFieldKeys(process.env.GHL_QUALIFY_FIELD_KEYS)
  let url: URL
  try {
    url = new URL(input.bookUrl || BOOK_URL)
  } catch {
    url = new URL(BOOK_URL)
  }
  const set = (key: string, value: string | null | undefined) => {
    if (value) url.searchParams.set(key, value)
  }
  set('first_name', input.firstName ?? '')
  set('email', input.email ?? '')
  set('phone', input.phone ?? '')
  set(keys.trade, input.trade)
  set(keys.monthly_inbound_calls, input.monthlyInboundCalls)
  set(keys.monthly_lead_spend, input.monthlyLeadSpend)
  set(keys.closing_variant, input.closingVariant)
  set(keys.scorecard_url, input.scorecardUrl ?? '')
  if (input.utm) {
    for (const [k, v] of Object.entries(input.utm)) {
      if (k.startsWith('utm_') && v) url.searchParams.set(k, v)
    }
  }
  return url.toString()
}

export async function storeLeadQualification(
  leadId: string,
  record: QualifyRecord
): Promise<{ stored: boolean; reason?: string }> {
  try {
    const { eq } = await import('drizzle-orm')
    const { db } = await import('@/db')
    const { leads } = await import('@/db/schema')
    await db
      .update(leads)
      .set({ qualification: record })
      .where(eq(leads.id, leadId))
    return { stored: true }
  } catch (err) {
    return {
      stored: false,
      reason: err instanceof Error ? err.message : 'qualification_write_failed',
    }
  }
}

export async function loadLeadQualification(leadId: string): Promise<QualifyRecord | null> {
  try {
    const { eq } = await import('drizzle-orm')
    const { db } = await import('@/db')
    const { leads } = await import('@/db/schema')
    const [row] = await db
      .select({ qualification: leads.qualification })
      .from(leads)
      .where(eq(leads.id, leadId))
      .limit(1)
    const q = row?.qualification
    if (!q || typeof q !== 'object') return null
    const rec = q as Partial<QualifyRecord>
    const parsed = parseQualifyInput({
      leadId,
      trade: rec.trade ?? '',
      monthlyInboundCalls: rec.monthlyInboundCalls ?? '',
      monthlyLeadSpend: rec.monthlyLeadSpend ?? '',
      closingVariant: rec.closingVariant,
    })
    if ('error' in parsed) return null
    return parsed
  } catch {
    return null
  }
}
