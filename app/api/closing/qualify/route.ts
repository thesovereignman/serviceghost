import { NextResponse } from 'next/server'
import { isClosingFlowEnabled, isPreviewEnv } from '@/lib/closing/enabled'
import {
  buildBookingRedirectUrl,
  firstNameFromFullName,
  parseGhlQualifyFieldKeys,
  parseQualifyInput,
  storeLeadQualification,
  type QualifyInput,
} from '@/lib/closing/qualify'
import { stripeCallLinkOrFallback, withStripeClientFields } from '@/lib/closing/variant'
import { BOOK_URL } from '@/lib/scorecard/autoflow/constants'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  if (!isClosingFlowEnabled()) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 })
  }

  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 })
  }

  const body = raw as Record<string, unknown>
  const input: QualifyInput = {
    leadId: String(body.leadId ?? ''),
    prospectId: typeof body.prospectId === 'string' ? body.prospectId : null,
    trade: String(body.trade ?? ''),
    monthlyInboundCalls: String(body.monthlyInboundCalls ?? ''),
    monthlyLeadSpend: String(body.monthlyLeadSpend ?? ''),
    firstName: typeof body.firstName === 'string' ? body.firstName : null,
    email: typeof body.email === 'string' ? body.email : null,
    phone: typeof body.phone === 'string' ? body.phone : null,
    closingVariant: typeof body.closingVariant === 'string' ? body.closingVariant : null,
    scorecardUrl: typeof body.scorecardUrl === 'string' ? body.scorecardUrl : null,
    utm: isPlainStringRecord(body.utm) ? body.utm : undefined,
  }

  const parsed = parseQualifyInput(input)
  if ('error' in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 })
  }

  let stored = false
  let storeReason: string | undefined
  if (isPreviewEnv()) {
    storeReason = 'preview'
  } else {
    const write = await storeLeadQualification(input.leadId, parsed)
    stored = write.stored
    storeReason = write.reason
  }

  let firstName = input.firstName ?? ''
  let email = input.email ?? ''
  let phone = input.phone ?? ''
  if (!firstName || !email) {
    const lead = await lookupLeadContact(input.leadId)
    if (lead) {
      firstName = firstName || firstNameFromFullName(lead.name)
      email = email || lead.email
      phone = phone || lead.phone || ''
    }
  }

  const bookingUrl = buildBookingRedirectUrl({
    bookUrl: BOOK_URL,
    firstName,
    email,
    phone,
    trade: parsed.trade,
    monthlyInboundCalls: parsed.monthlyInboundCalls,
    monthlyLeadSpend: parsed.monthlyLeadSpend,
    closingVariant: parsed.closingVariant,
    scorecardUrl: input.scorecardUrl,
    utm: input.utm,
    fieldKeys: parseGhlQualifyFieldKeys(process.env.GHL_QUALIFY_FIELD_KEYS),
  })

  const dest = stripeCallLinkOrFallback(
    process.env.NEXT_PUBLIC_STRIPE_CALL_LINK,
    bookingUrl,
    parsed.closingVariant
  )
  const url = dest.usedStripeCall
    ? withStripeClientFields(dest.url, { leadId: input.leadId, email })
    : dest.url

  return NextResponse.json({
    ok: true,
    stored,
    reason: storeReason,
    bookingUrl: url,
    variant: dest.variant,
  })
}

function isPlainStringRecord(value: unknown): value is Record<string, string | undefined> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

async function lookupLeadContact(
  leadId: string
): Promise<{ name: string; email: string; phone: string | null } | null> {
  try {
    const { eq } = await import('drizzle-orm')
    const { db } = await import('@/db')
    const { leads } = await import('@/db/schema')
    const [row] = await db
      .select({ name: leads.name, email: leads.email, phone: leads.phone })
      .from(leads)
      .where(eq(leads.id, leadId))
      .limit(1)
    return row ?? null
  } catch {
    return null
  }
}
