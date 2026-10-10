import OpenAI from 'openai'
import { z } from 'zod'
import { SYSTEM_PROMPT, buildUserPrompt, type ProspectPromptInput } from './prompts'

/**
 * xAI Grok model configuration.
 * Reads from XAI_MODEL env var with sensible default.
 * Default is grok-4.7 (latest reasoning model; Jason wants the highest Grok).
 */
const MODEL = process.env.XAI_MODEL || 'grok-4.7'
const MAX_TOKENS = 8000

/**
 * xAI Grok 4.7 pricing per 1M tokens (USD).
 * $2.00 input / $6.00 output
 * Source: https://docs.x.ai/developers/pricing
 */
const PRICE_PER_M_INPUT = 2.00
const PRICE_PER_M_OUTPUT = 6.00

/**
 * Strict-JSON schema for what Grok must return. Field names mirror the
 * snake_case used in the prompt; we map to camelCase columns at the call site.
 */
const aiOutputSchema = z.object({
  diagnosis: z.string().min(1),
  site_brief: z.string().min(1),
  cold_subject: z.string().min(1),
  cold_message: z.string().min(1),
  follow_up_1: z.string().min(1),
  follow_up_2: z.string().min(1),
})

export type AiGenerationResult = z.infer<typeof aiOutputSchema>

let cachedClient: OpenAI | null = null
function getClient(): OpenAI {
  if (cachedClient) return cachedClient
  if (!process.env.XAI_API_KEY) {
    throw new Error('XAI_API_KEY is not set')
  }
  cachedClient = new OpenAI({
    apiKey: process.env.XAI_API_KEY,
    baseURL: 'https://api.x.ai/v1',
  })
  return cachedClient
}

/**
 * Strip code fences if Grok defies the "no markdown fences" rule.
 * Hedge against schema retries — cheap to do.
 */
function stripFences(s: string): string {
  return s
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim()
}

/**
 * Generate the 6 outreach fields for a single prospect.
 *
 * - One retry on schema-parse failure (re-prompt with a stricter reminder).
 * - All errors are logged with context and re-thrown so the bulk caller
 *   can record per-prospect failures without crashing the batch.
 * - Cost tracking: calculates USD spend based on xAI's published rates.
 */
export async function generateForProspect(
  prospect: ProspectPromptInput,
  attempt = 0
): Promise<{ result: AiGenerationResult; model: string; cost_usd: number }> {
  const client = getClient()

  const userPrompt =
    attempt === 0
      ? buildUserPrompt(prospect)
      : `${buildUserPrompt(prospect)}\n\nIMPORTANT: previous reply could not be parsed. Reply with ONLY the JSON object, no fences, no commentary.`

  let response: OpenAI.Chat.Completions.ChatCompletion
  try {
    response = await client.chat.completions.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPrompt },
      ],
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown xAI error'
    console.error('[ai/generate] xAI Grok call failed', {
      prospect: prospect.name,
      attempt,
      message,
    })
    throw err
  }

  // Calculate cost based on xAI pricing
  // For reasoning models, reasoning tokens are reported in completion_tokens_details
  // and already included in completion_tokens, so no double-billing.
  const usage = response.usage
  const cost_usd = usage
    ? (usage.prompt_tokens / 1_000_000) * PRICE_PER_M_INPUT +
      (usage.completion_tokens / 1_000_000) * PRICE_PER_M_OUTPUT
    : 0

  // Extract the text content from the response
  const content = response.choices[0]?.message?.content
  if (!content) {
    throw new Error('xAI Grok response had no content')
  }

  const raw = stripFences(content)

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    if (attempt === 0) {
      console.warn('[ai/generate] non-JSON response, retrying', { prospect: prospect.name })
      return generateForProspect(prospect, attempt + 1)
    }
    console.error('[ai/generate] non-JSON response after retry', {
      prospect: prospect.name,
      raw: raw.slice(0, 500),
    })
    throw new Error('xAI Grok returned non-JSON content twice')
  }

  const validated = aiOutputSchema.safeParse(parsed)
  if (!validated.success) {
    if (attempt === 0) {
      console.warn('[ai/generate] schema mismatch, retrying', {
        prospect: prospect.name,
        issues: validated.error.issues,
      })
      return generateForProspect(prospect, attempt + 1)
    }
    console.error('[ai/generate] schema mismatch after retry', {
      prospect: prospect.name,
      issues: validated.error.issues,
    })
    throw new Error('xAI Grok response failed schema validation twice')
  }

  return { result: validated.data, model: MODEL, cost_usd }
}

/**
 * Concurrency-limited bulk generate. Keep concurrency low (3) to stay
 * under rate limits; the bottleneck on a 50-prospect batch is
 * xAI's per-minute token budget, not our roundtrips.
 */
export async function generateForManyWithLimit<T extends ProspectPromptInput>(
  prospects: T[],
  onResult: (
    prospect: T,
    result:
      | { ok: true; data: AiGenerationResult; model: string; cost_usd: number }
      | { ok: false; error: string }
  ) => Promise<void> | void,
  concurrency = 3
): Promise<{ successes: number; failures: number; totalCostUsd: number }> {
  let cursor = 0
  let successes = 0
  let failures = 0
  let totalCostUsd = 0

  async function worker() {
    while (true) {
      const idx = cursor++
      if (idx >= prospects.length) return
      const prospect = prospects[idx]
      try {
        const { result, model, cost_usd } = await generateForProspect(prospect)
        totalCostUsd += cost_usd
        await onResult(prospect, { ok: true, data: result, model, cost_usd })
        successes++
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error'
        await onResult(prospect, { ok: false, error: message })
        failures++
      }
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, prospects.length) }, worker)
  await Promise.all(workers)
  return { successes, failures, totalCostUsd }
}
