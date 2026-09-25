/**
 * The SES event drain and the email dispatch gate it computes (P7).
 *
 * Assessment email is dispatched only after the sweep has applied the
 * Service Ghost SES events that could stop it (hard bounces, complaints).
 * The gate ("drained") opens when all of these hold:
 *
 *  1. No Service Ghost event failed in this drain, and no receive failed. A
 *     failed event stays in the queue for retry and, after five receives, the
 *     dead-letter queue. Messages that are not Service Ghost events are
 *     acknowledged and ignored (lib/email/events.ts); one that could not be
 *     deleted is re-read later and never closes the gate. Only Service Ghost
 *     events gate dispatch, so other brands' traffic on the shared topics
 *     cannot starve it.
 *  2. The backlog was read, by either of:
 *     - an empty long-poll receive (WaitTimeSeconds >= 1 queries every SQS
 *       server, so no visible message remained), or
 *     - the bounded staleness rule: the batch or time budget ran out, but
 *       every message in the last batch was sent less than `stalenessMs`
 *       before it was read. The drain has caught up to the recent edge of the
 *       queue, so what remains is at most `stalenessMs` old (SQS standard
 *       queues are ordered best-effort; SES's own tenant suppression list is
 *       the backstop for that residue).
 *  3. The dead-letter queue reports no messages (`confirmEmpty`). Only
 *     Service Ghost events can reach it (1), so a dead-lettered event means a
 *     suppression may be missing: dispatch stays closed until an operator
 *     reviews it.
 *
 * The main queue's approximate counts are no longer part of the gate: they
 * lag by up to a minute and count other brands' messages in flight, which
 * stalled sends. The dead-letter count is the only approximate count used,
 * and its lag errs on the closed side.
 */
import { parseSesNotification, type SesEmailEvent } from '@/lib/email/events'
import { toAssessmentEvent, type VerifiedAssessmentEvent } from './events'

export const EVENT_DRAIN_LIMITS = { budgetMs: 10_000, operationMs: 5_000, maxBatches: 10, stalenessMs: 120_000 } as const
/** Counts the gate reads on the dead-letter queue: visible and in flight (an operator inspecting it). */
export const QUEUE_BACKLOG_ATTRIBUTES = ['ApproximateNumberOfMessages', 'ApproximateNumberOfMessagesNotVisible', 'ApproximateNumberOfMessagesDelayed'] as const

/** Missing counts are unavailable evidence, never evidence of an empty queue. */
export function queueHasNoReportedBacklog(attributes: Record<string, string | undefined> | undefined) {
  return QUEUE_BACKLOG_ATTRIBUTES.every((name) => attributes?.[name] === '0')
}

/**
 * What processing one message did:
 * - 'event': a Service Ghost event, applied and acknowledged;
 * - 'ignored': not a Service Ghost event (or one that changes nothing), acknowledged;
 * - 'ignored_undeleted': not ours, but the delete failed; it is read again later.
 * A throw means a Service Ghost event (or an unreadable one carrying a
 * Service Ghost marker) that was not applied: it stays in the queue.
 */
export type DrainedMessage = 'event' | 'ignored' | 'ignored_undeleted'

/** Race as well as abort: a database driver or test adapter may ignore signals.
 * Adapters must check the signal again before deleting an acknowledged message. */
async function bounded<T>(work: (signal: AbortSignal) => Promise<T>, timeoutMs: number): Promise<T> {
  const controller = new AbortController()
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      controller.abort()
      reject(new Error('Assessment event operation timed out'))
    }, Math.max(1, timeoutMs))
  })
  try { return await Promise.race([Promise.resolve().then(() => work(controller.signal)), timeout]) }
  finally { if (timer) clearTimeout(timer) }
}

export interface DrainResult {
  /** Service Ghost events applied and acknowledged. */
  consumed: number
  /** Other messages acknowledged (or left for a later read) without effect. */
  ignored: number
  /** Service Ghost events not applied, and failed receives. */
  failures: number
  drained: boolean
  /** Why the gate opened: the queue read empty, or the backlog was within the staleness bound. */
  basis?: 'empty_receive' | 'caught_up'
}

/** An empty receive, or a caught-up backlog, only permits dispatch when every
 * observed Service Ghost event was handled. Failed events remain undeleted for
 * retry/DLQ, and never prevent other messages in that batch from recording a
 * valid suppression. */
export async function drainAssessmentEvents<T>(adapter: {
  receive: (signal: AbortSignal) => Promise<T[]>
  process: (message: T, signal: AbortSignal) => Promise<DrainedMessage | void>
  /** When SQS sent the message (the SentTimestamp attribute), in epoch ms; null when unknown. */
  sentAt?: (message: T) => number | null
  /** The dead-letter check (3 above). */
  confirmEmpty?: (signal: AbortSignal) => Promise<boolean>
  now?: () => number; budgetMs?: number; operationMs?: number; maxBatches?: number; stalenessMs?: number
}): Promise<DrainResult> {
  const now = adapter.now || Date.now
  const deadline = now() + Math.min(adapter.budgetMs ?? EVENT_DRAIN_LIMITS.budgetMs, EVENT_DRAIN_LIMITS.budgetMs)
  const remaining = () => Math.min(deadline - now(), adapter.operationMs ?? EVENT_DRAIN_LIMITS.operationMs, EVENT_DRAIN_LIMITS.operationMs)
  const stalenessMs = Math.min(adapter.stalenessMs ?? EVENT_DRAIN_LIMITS.stalenessMs, EVENT_DRAIN_LIMITS.stalenessMs)
  const maxBatches = Math.min(adapter.maxBatches ?? EVENT_DRAIN_LIMITS.maxBatches, EVENT_DRAIN_LIMITS.maxBatches)
  let consumed = 0
  let ignored = 0
  let failures = 0
  const closed = (): DrainResult => ({ consumed, ignored, failures, drained: false })
  const confirm = async (basis: NonNullable<DrainResult['basis']>): Promise<DrainResult> => {
    if (failures || now() >= deadline) return closed()
    try {
      const empty = !adapter.confirmEmpty || await bounded(adapter.confirmEmpty, remaining())
      return empty && now() < deadline ? { consumed, ignored, failures, drained: true, basis } : closed()
    } catch { failures++; return closed() }
  }
  let caughtUp = false
  for (let batch = 0; batch < maxBatches && now() < deadline; batch++) {
    let messages: T[]
    try { messages = await bounded(adapter.receive, remaining()) }
    catch { failures++; return closed() }
    if (now() >= deadline) return closed()
    if (!messages.length) return confirm('empty_receive')
    const readAt = now()
    caughtUp = Boolean(adapter.sentAt) && messages.every((message) => {
      const sent = adapter.sentAt!(message)
      return sent !== null && Number.isFinite(sent) && readAt - sent < stalenessMs
    })
    for (const message of messages) {
      if (now() >= deadline) return closed()
      try {
        const outcome = await bounded((signal) => adapter.process(message, signal), remaining())
        if (outcome === 'ignored' || outcome === 'ignored_undeleted') ignored++
        else consumed++
      } catch { failures++ }
    }
  }
  // The batch budget ran out before an empty read: the bounded staleness rule (2).
  return caughtUp ? confirm('caught_up') : closed()
}

/** Parse, apply and acknowledge one queue message (the drain's `process` for SQS). */
export async function processSesQueueMessage(message: { Body?: string }, deps: {
  /** lib/email/store.ts recordSesEmailEvent: brand-wide suppression. */
  record: (event: SesEmailEvent) => Promise<unknown>
  /** lib/assessment/repository.ts consumeVerifiedAssessmentEvent: the case and outbox. */
  consume: (event: VerifiedAssessmentEvent) => Promise<{ status: string }>
  /** Delete the message from the queue. */
  acknowledge: () => Promise<void>
  signal: AbortSignal
}): Promise<DrainedMessage> {
  // Throws only for a malformed Service Ghost event (P6); anything else that is
  // not ours is null, and is acknowledged so it never reaches the dead-letter queue.
  const event = message.Body ? parseSesNotification(message.Body) : null
  if (!event) {
    deps.signal.throwIfAborted()
    // A failed delete of a foreign message is re-read later; it never closes the gate.
    try { await deps.acknowledge(); return 'ignored' } catch { return 'ignored_undeleted' }
  }
  // Every Service Ghost campaign: hard bounces and complaints go to the
  // brand-wide email_suppressions list first (U6, U7); idempotent on replay.
  await deps.record(event)
  const assessment = toAssessmentEvent(event)
  if (assessment && (await deps.consume(assessment)).status === 'review') throw new Error('Assessment event requires review')
  // A timed-out persistence operation may finish later. Do not acknowledge
  // it after this drain has returned; replay is safe through event deduping.
  deps.signal.throwIfAborted()
  await deps.acknowledge()
  return 'event'
}
