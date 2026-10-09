import { NextResponse } from 'next/server'
import { secretsMatch, webhookSecretFromHeaders } from '@/lib/closing/auth'
import { isClosingFlowEnabled } from '@/lib/closing/enabled'
import {
  classifyClosingWebhookEvent,
  extractWebhookContact,
  fireClosingServerEvent,
  runFollowup,
  type ClosingWebhookPayload,
} from '@/lib/closing/webhook'
import { createTask } from '@/lib/ghl/client'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  if (!isClosingFlowEnabled()) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 })
  }

  const expected = process.env.CLOSING_WEBHOOK_SECRET
  if (!expected) {
    return NextResponse.json({ error: 'not_configured' }, { status: 503 })
  }

  const provided = webhookSecretFromHeaders(request.headers)
  if (!secretsMatch(provided, expected)) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }

  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 })
  }

  const payload = (raw ?? {}) as ClosingWebhookPayload
  const event = classifyClosingWebhookEvent(payload)
  if (!event) {
    return NextResponse.json({ ok: true, ignored: true })
  }

  const contact = extractWebhookContact(payload)
  if (!contact.leadId && contact.email) {
    const found = await lookupLeadByEmail(contact.email)
    if (found) {
      contact.leadId = found.id
      contact.prospectId = contact.prospectId || found.id
      contact.name = contact.name || found.name
    }
  }

  if (event === 'booked') await fireClosingServerEvent('booked', contact)
  if (event === 'won') await fireClosingServerEvent('won', contact)

  const followup = await runFollowup({
    event,
    name: contact.name,
    email: contact.email,
    leadId: contact.leadId,
    prospectId: contact.prospectId,
    contactId: contact.contactId,
    createTask,
  })

  return NextResponse.json({
    ok: true,
    event,
    followup: {
      executed: followup.executed,
      reason: followup.reason ?? null,
      actions: followup.actions,
    },
  })
}

async function lookupLeadByEmail(
  email: string
): Promise<{ id: string; name: string } | null> {
  try {
    const { eq } = await import('drizzle-orm')
    const { db } = await import('@/db')
    const { leads } = await import('@/db/schema')
    const [row] = await db
      .select({ id: leads.id, name: leads.name })
      .from(leads)
      .where(eq(leads.email, email.trim().toLowerCase()))
      .limit(1)
    return row ?? null
  } catch {
    return null
  }
}
