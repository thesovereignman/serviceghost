import { createHash } from 'node:crypto'
import Stripe from 'stripe'
import { sql } from 'drizzle-orm'
import { acquisitionLabels, lookupCheckoutReference, type RevenueAttribution } from './stripe-attribution'
import type { FirstTouchAttribution } from './first-touch'
import { sendCampaignEvent } from './campaign-sink'
import { appointmentKey } from './booking/sync'

const MERCHANT = 'acct_1TMOvpILIFxrXu7c'
// This LLC also bills other brands. Resolve every line before emitting any part of a payment.
const OFFERS: Record<string, string> = {
  prod_VKijNJlqCdNZL9: 'ghost_system',
  prod_VKipATJruNpmaZ: 'ghost_agent',
  prod_VeYVVF8aupQfse: 'ghost_care',
  prod_Vaz18o9p6f863d: 'ghost_care',
  prod_VbGlpsEBTPg45a: 'ghost_care',
  prod_VbHcvXjnew5bnG: 'ghost_launch',
  prod_VQ1cQu7iAzjIfV: 'scorecard',
  prod_V14bjBt9Tnyxjq: 'job_leak_assessment',
  prod_V14aqs3SDuako8: 'job_capture_deposit',
  prod_VbHuuCRHteucQQ: 'service_ghost_setup',
  prod_VbHuAtBs0EGE0T: 'service_ghost_retainer',
  prod_VbeIA256ZyHOcU: 'service_ghost_retainer',
}
export function scopedOffer(products: (string | null)[]) {
  if (!products.length || products.some((p) => !p || !Object.hasOwn(OFFERS, p))) return null
  const offers = new Set(products.map((p) => OFFERS[p!]))
  return offers.size === 1 ? [...offers][0] : 'multiple'
}
export function movementType(category: string, amount: number) {
  const types: Record<string, [number, string]> = {
    charge: [1, 'payment'],
    refund: [-1, 'refund'],
    refund_failure: [1, 'refund_reversal'],
    failed_refund: [1, 'refund_reversal'],
    partial_capture_reversal: [-1, 'partial_capture_reversal'],
    dispute: [-1, 'dispute_withdrawal'],
    dispute_reversal: [1, 'dispute_reinstatement'],
  }
  const type = Object.hasOwn(types, category) ? types[category] : undefined
  return type && Math.sign(amount) === type[0] ? type[1] : null
}
export function stripeCurrencyExponent(currency: string) {
  if ('bif clp djf gnf jpy kmf krw mga pyg rwf vnd vuv xaf xof xpf'.split(' ').includes(currency)) return 0
  if (['bhd', 'jod', 'kwd', 'omr', 'tnd'].includes(currency)) return 3
  return 2 // Includes Stripe's two-decimal representation for ISK, UGX, HUF and TWD.
}
export function opaqueStripeId(key: string) {
  const b = createHash('sha256')
    .update('serviceghost:stripe:v1:' + key)
    .digest()
    .subarray(0, 16)
  b[6] = (b[6] & 15) | 0x80
  b[8] = (b[8] & 63) | 0x80
  const h = b.toString('hex')
  return [h.slice(0, 8), h.slice(8, 12), h.slice(12, 16), h.slice(16, 20), h.slice(20)].join('-')
}
const idOf = (v: string | { id: string } | null | undefined) => (typeof v === 'string' ? v : (v?.id ?? null))

async function scorecardAcquisition(session: Stripe.Checkout.Session) {
  const id = session.metadata?.scorecard_id
  if (
    !id ||
    !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id) ||
    session.metadata?.optional_tracking_consent !== 'granted' ||
    !session.metadata?.optional_tracking_consent_at
  )
    return null
  const { db } = await import('@/db')
  const rows = await db.execute<{ attribution: FirstTouchAttribution | null }>(sql`
    SELECT l.attribution FROM scorecard_v3_reports r JOIN leads l ON l.id=r.lead_id
    WHERE r.id=${id} AND l.created_at BETWEEN to_timestamp(${session.created}) - interval '90 days' AND to_timestamp(${session.created + 5})`)
  return measuredLeadLabels(rows[0]?.attribution, session.created)
}

function measuredLeadLabels(touch: FirstTouchAttribution | null | undefined, paidAt: number) {
  // A campaign hardcoded to a landing page is not evidence of the visitor's measured acquisition.
  const captured = touch?.captured_at && Date.parse(touch.captured_at)
  if (
    typeof captured !== 'number' ||
    !Number.isFinite(captured) ||
    captured < (paidAt - 90 * 86400) * 1000 ||
    captured > (paidAt + 5) * 1000
  )
    return null
  return acquisitionLabels(touch ?? null)
}

async function trustedLeadAcquisition(leadId: string, paidAt: number) {
  if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(leadId)) return null
  const { db } = await import('@/db')
  const rows = await db.execute<{ attribution: FirstTouchAttribution | null }>(sql`
    SELECT attribution FROM leads WHERE id=${leadId}
    AND created_at BETWEEN to_timestamp(${paidAt}) - interval '90 days' AND to_timestamp(${paidAt + 5})`)
  return measuredLeadLabels(rows[0]?.attribution, paidAt)
}

async function trustedBooking(id: string, paidAt: number) {
  if (!/^[A-Za-z0-9_-]{10,80}$/.test(id)) return null
  const { db } = await import('@/db')
  // Only the pinned GrowthOS Service Ghost calendar can populate this backend table.
  const [row] = await db.execute<{ labels: RevenueAttribution | null }>(sql`
    SELECT labels FROM sg_booking_state WHERE appointment_id=${id}
      AND status NOT IN ('invalid','deleted','moved_calendar','source_unavailable')
      AND booked_at BETWEEN to_timestamp(${paidAt}) - interval '90 days' AND to_timestamp(${paidAt + 5})`)
  return row ? { key: appointmentKey(id), labels: row.labels } : null
}

async function classifyCharge(stripe: Stripe, charge: Stripe.Charge) {
  const paymentIntent = idOf(charge.payment_intent)
  if (!paymentIntent || !charge.livemode || !charge.captured || !charge.paid) return null

  const leadIds = new Set<string>()
  const bookingIds = new Set<string>()
  const noteReferences = (metadata: Stripe.Metadata | null | undefined) => {
    if (metadata?.serviceghost_lead_id) leadIds.add(metadata.serviceghost_lead_id)
    if (metadata?.serviceghost_appointment_id) bookingIds.add(metadata.serviceghost_appointment_id)
  }
  noteReferences(charge.metadata)
  const sessions = await stripe.checkout.sessions.list({ payment_intent: paymentIntent, limit: 2 })
  let session = sessions.data.length === 1 ? sessions.data[0] : null
  const products: (string | null)[] = []
  if (session) {
    if (!session.livemode || session.payment_status !== 'paid') return null
    for await (const line of stripe.checkout.sessions.listLineItems(session.id, { limit: 100 })) {
      products.push(idOf(line.price?.product))
    }
    const invoiceId = idOf(session.invoice)
    if (invoiceId && scopedOffer(products)) {
      const invoice = await stripe.invoices.retrieve(invoiceId)
      if (!invoice.livemode) return null
      noteReferences(invoice.metadata)
      noteReferences(invoice.parent?.subscription_details?.metadata)
    }
  } else {
    // Recurring payments and paid invoices frequently have no Checkout Session for this PI.
    const allocations = await stripe.invoicePayments.list({
      payment: { type: 'payment_intent', payment_intent: paymentIntent },
      status: 'paid',
      limit: 2,
    })
    if (allocations.data.length !== 1 || allocations.has_more) return null
    const invoiceId = idOf(allocations.data[0].invoice)
    if (!invoiceId) return null
    const invoice = await stripe.invoices.retrieve(invoiceId)
    if (!invoice.livemode) return null
    noteReferences(invoice.metadata)
    noteReferences(invoice.parent?.subscription_details?.metadata)
    for await (const line of stripe.invoices.listLineItems(invoiceId, { limit: 100 })) {
      products.push(line.pricing?.price_details?.product ?? null)
    }
    const subscription = idOf(invoice.parent?.subscription_details?.subscription)
    if (subscription && scopedOffer(products)) {
      const origins = await stripe.checkout.sessions.list({ subscription, status: 'complete', limit: 2 })
      if (origins.data.length === 1 && origins.data[0].livemode) session = origins.data[0]
    }
  }
  const offer = scopedOffer(products)
  if (!offer) return null
  let labels: RevenueAttribution | null = null
  if (session) {
    noteReferences(session.metadata)
    labels = await lookupCheckoutReference(session.client_reference_id, offer, session.created)
    if (!labels && offer === 'scorecard') labels = await scorecardAcquisition(session)
  }
  const bookingId = bookingIds.size === 1 ? [...bookingIds][0] : null
  const booking = bookingId ? await trustedBooking(bookingId, charge.created) : null
  const awaitBooking = Boolean(
    bookingId && /^[A-Za-z0-9_-]{10,80}$/.test(bookingId) && (!booking || (!labels && !booking.labels)),
  )
  if (!labels && booking?.labels) labels = { ...booking.labels, basis: 'growthos_booking' }
  if (!labels && leadIds.size === 1) labels = await trustedLeadAcquisition([...leadIds][0], charge.created)
  return { offer, labels, appointment: booking?.key ?? null, awaitBooking }
}

async function originalCharge(stripe: Stripe, t: Stripe.BalanceTransaction) {
  const source = idOf(t.source)
  if (!source) return null
  if (/^(?:ch|py)_/.test(source)) return stripe.charges.retrieve(source)
  let chargeId: string | null = null
  if (/^(?:re|pyr)_/.test(source)) chargeId = idOf((await stripe.refunds.retrieve(source)).charge)
  else if (source.startsWith('dp_')) chargeId = idOf((await stripe.disputes.retrieve(source)).charge)
  return chargeId ? stripe.charges.retrieve(chargeId) : null
}

type Cursor = {
  since_seconds: string | number
  until_seconds: string | number | null
  page_cursor: string | null
  version: string | number
}
type PaymentContext = { offer: string; labels: RevenueAttribution | null; appointment: string | null }
type Database = Pick<typeof import('@/db').db, 'execute'>

async function paymentContext(
  db: Database,
  stripe: Stripe,
  charge: Stripe.Charge,
  payment: string,
  transaction: string,
) {
  const [prior] = await db.execute<PaymentContext>(
    sql`SELECT offer,labels,appointment FROM sg_stripe_payment_context WHERE payment_id=${payment}`,
  )
  if (prior) return prior
  const candidate = await classifyCharge(stripe, charge)
  if (!candidate) return null
  if (candidate.awaitBooking) {
    // Stripe can collect before the GHL polling job first sees the appointment.
    const [pending] = await db.execute<{
      expired: boolean
    }>(sql`INSERT INTO sg_stripe_pending(transaction_id,next_attempt_at)
      VALUES(${transaction},now()+interval '25 minutes') ON CONFLICT(transaction_id) DO UPDATE SET
      next_attempt_at=excluded.next_attempt_at RETURNING first_seen_at <= now()-interval '48 hours' AS expired`)
    if (!pending.expired) return 'pending'
  }
  const [saved] =
    await db.execute<PaymentContext>(sql`INSERT INTO sg_stripe_payment_context(payment_id,offer,labels,appointment)
    VALUES(${payment},${candidate.offer},${candidate.labels ? JSON.stringify(candidate.labels) : null}::jsonb,${candidate.appointment})
    ON CONFLICT(payment_id) DO UPDATE SET payment_id=excluded.payment_id RETURNING offer,labels,appointment`)
  return saved
}

export async function syncStripeRevenue() {
  if (process.env.VERCEL_ENV !== 'production') throw Error('Stripe reconciliation requires production')
  const key = process.env.STRIPE_SECRET_KEY
  if (!key || !/^(?:sk|rk)_live_/.test(key)) throw Error('Live Stripe configuration missing')
  const stripe = new Stripe(key, { apiVersion: '2026-09-30.endive', timeout: 6500, maxNetworkRetries: 1 })
  if ((await stripe.accounts.retrieveCurrent()).id !== MERCHANT) throw Error('Unexpected Stripe merchant')
  const { db } = await import('@/db')
  const [cursor] = await db.execute<Cursor>(
    sql`SELECT since_seconds, until_seconds, page_cursor, version FROM sg_stripe_sync WHERE singleton=true`,
  )
  if (!cursor) throw Error('Stripe reconciliation cursor missing')
  const until =
    cursor.until_seconds === null ? Math.floor(Date.now() / 1000) - 300 : Number(cursor.until_seconds)
  const since = Number(cursor.since_seconds)
  const page = await stripe.balanceTransactions.list({
    created: { gte: since, lte: until },
    limit: 10,
    ...(cursor.page_cursor ? { starting_after: cursor.page_cursor } : {}),
  })
  const due = await db.execute<{ transaction_id: string }>(sql`SELECT transaction_id FROM sg_stripe_pending
    WHERE next_attempt_at <= now() ORDER BY next_attempt_at, transaction_id LIMIT 5`)
  const items = new Map(page.data.map((t) => [t.id, t]))
  for (const row of due) {
    if (!items.has(row.transaction_id))
      items.set(row.transaction_id, await stripe.balanceTransactions.retrieve(row.transaction_id))
  }
  const summary = { movements: items.size, emitted: 0, skipped: 0, deferred: 0 }
  for (const t of items.values()) {
    const type = movementType(t.reporting_category, t.amount)
    if (!type) {
      summary.skipped++
      continue
    }
    const movement = opaqueStripeId(t.id)
    const delivered = await db.execute(sql`SELECT 1 FROM sg_stripe_delivered WHERE movement_id=${movement}`)
    if (delivered.length) continue
    const charge = await originalCharge(stripe, t)
    if (!charge) {
      summary.skipped++
      continue
    }
    const payment = opaqueStripeId(charge.id)
    const scoped = await paymentContext(db, stripe, charge, payment, t.id)
    if (!scoped) {
      summary.skipped++
      if (due.some((row) => row.transaction_id === t.id))
        await db.execute(sql`DELETE FROM sg_stripe_pending WHERE transaction_id=${t.id}`)
      continue
    }
    if (scoped === 'pending') {
      summary.deferred++
      continue
    }
    const { offer, labels, appointment } = scoped
    const exponent = stripeCurrencyExponent(t.currency)
    await sendCampaignEvent({
      uuid: movement,
      event: 'sg_stripe_cash_movement',
      timestamp: new Date(t.created * 1000).toISOString(),
      properties: {
        distinct_id: 'sg_payment_' + payment,
        $process_person_profile: false,
        $geoip_disable: true,
        $ip: null,
        $insert_id: movement,
        source: 'serviceghost_stripe',
        environment: 'production',
        movement_id: movement,
        payment_id: payment,
        ...(appointment ? { appointment_key: appointment } : {}),
        offer,
        movement_type: type,
        amount_minor: t.amount,
        currency: t.currency,
        currency_exponent: exponent,
        amount_major: t.amount / 10 ** exponent,
        attribution_status: labels ? 'matched' : 'unattributed',
        attribution_basis: labels?.basis ?? 'unknown',
        ...(labels
          ? { utm_source: labels.source, utm_medium: labels.medium, utm_campaign: labels.campaign }
          : {}),
      },
    })
    await db.execute(
      sql`WITH saved AS (INSERT INTO sg_stripe_delivered (movement_id) VALUES (${movement}) ON CONFLICT DO NOTHING)
        DELETE FROM sg_stripe_pending WHERE transaction_id=${t.id}`,
    )
    summary.emitted++
  }
  // Checkpoint only complete pages. An overlapping invocation reuses deterministic event IDs.
  // A short overlap picks up late source indexing without generating additional receipts.
  const more = page.has_more
  const next = more ? page.data.at(-1)?.id : null
  if (more && !next) throw Error('Stripe pagination failed')
  await db.execute(sql`UPDATE sg_stripe_sync SET since_seconds=${more ? since : Math.max(0, until - 3600)},
    until_seconds=${more ? until : null}, page_cursor=${next ?? null}, version=version+1
    WHERE singleton=true AND version=${cursor.version}`)
  return summary
}
