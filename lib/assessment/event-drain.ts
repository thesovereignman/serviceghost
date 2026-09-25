export const EVENT_DRAIN_LIMITS = { budgetMs: 10_000, operationMs: 5_000, maxBatches: 10 } as const
export const QUEUE_BACKLOG_ATTRIBUTES = ['ApproximateNumberOfMessages', 'ApproximateNumberOfMessagesNotVisible', 'ApproximateNumberOfMessagesDelayed'] as const

/** Missing counts are unavailable evidence, never evidence of an empty queue. */
export function queueHasNoReportedBacklog(attributes: Record<string, string | undefined> | undefined) {
  return QUEUE_BACKLOG_ATTRIBUTES.every((name) => attributes?.[name] === '0')
}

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

/** An empty receive only permits dispatch when every observed message was
 * handled. Failed messages remain undeleted for retry/DLQ, and never prevent
 * other messages in that batch from recording a valid suppression. */
export async function drainAssessmentEvents<T>(adapter: {
  receive: (signal: AbortSignal) => Promise<T[]>
  process: (message: T, signal: AbortSignal) => Promise<void>
  confirmEmpty?: (signal: AbortSignal) => Promise<boolean>
  now?: () => number; budgetMs?: number; operationMs?: number; maxBatches?: number
}) {
  const now = adapter.now || Date.now
  const deadline = now() + Math.min(adapter.budgetMs ?? EVENT_DRAIN_LIMITS.budgetMs, EVENT_DRAIN_LIMITS.budgetMs)
  const remaining = () => Math.min(deadline - now(), adapter.operationMs ?? EVENT_DRAIN_LIMITS.operationMs, EVENT_DRAIN_LIMITS.operationMs)
  let consumed = 0
  let failures = 0
  for (let batch = 0; batch < Math.min(adapter.maxBatches ?? EVENT_DRAIN_LIMITS.maxBatches, EVENT_DRAIN_LIMITS.maxBatches) && now() < deadline; batch++) {
    let messages: T[]
    try { messages = await bounded(adapter.receive, remaining()) }
    catch { return { consumed, failures: failures + 1, drained: false } }
    if (now() >= deadline) return { consumed, failures, drained: false }
    if (!messages.length) {
      if (failures) return { consumed, failures, drained: false }
      try {
        const empty = !adapter.confirmEmpty || await bounded(adapter.confirmEmpty, remaining())
        return { consumed, failures, drained: empty && now() < deadline }
      } catch { return { consumed, failures: failures + 1, drained: false } }
    }
    for (const message of messages) {
      if (now() >= deadline) return { consumed, failures, drained: false }
      try { await bounded((signal) => adapter.process(message, signal), remaining()); consumed++ }
      catch { failures++ }
    }
  }
  return { consumed, failures, drained: false }
}
