import Anthropic from '@anthropic-ai/sdk'
import { z } from 'zod'
import { SYSTEM_PROMPT, buildUserPrompt, type ProspectPromptInput } from './prompts'

/**
 * Per CLAUDE.md the model is locked to claude-sonnet-4-6. Don't swap
 * without updating the spec.
 */
const MODEL = 'claude-sonnet-4-6'
const MAX_TOKENS = 1500

/**
 * Strict-JSON schema for what Claude must return. Field names mirror the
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

let cachedClient: Anthropic | null = null
function getClient(): Anthropic {
  if (cachedClient) return cachedClient
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error('ANTHROPIC_API_KEY is not set')
  }
  cachedClient = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  return cachedClient
}

/**
 * Strip code fences if Claude defies the "no markdown fences" rule.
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
 * - System prompt is cached via cache_control: { type: 'ephemeral' }, so
 *   subsequent calls within ~5min only pay 10% input cost on the system block.
 * - One retry on schema-parse failure (re-prompt with a stricter reminder).
 * - All errors are logged with context and re-thrown so the bulk caller
 *   can record per-prospect failures without crashing the batch.
 */
export async function generateForProspect(
  prospect: ProspectPromptInput,
  attempt = 0
): Promise<{ result: AiGenerationResult; model: string }> {
  const client = getClient()

  const userPrompt =
    attempt === 0
      ? buildUserPrompt(prospect)
      : `${buildUserPrompt(prospect)}\n\nIMPORTANT: previous reply could not be parsed. Reply with ONLY the JSON object, no fences, no commentary.`

  let response: Awaited<ReturnType<typeof client.messages.create>>
  try {
    response = await client.messages.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      system: [
        {
          type: 'text',
          text: SYSTEM_PROMPT,
          cache_control: { type: 'ephemeral' },
        },
      ],
      messages: [{ role: 'user', content: userPrompt }],
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown Anthropic error'
    console.error('[ai/generate] anthropic call failed', {
      prospect: prospect.name,
      attempt,
      message,
    })
    throw err
  }

  // Extract the text block from the response
  const textBlock = response.content.find((b) => b.type === 'text')
  if (!textBlock || textBlock.type !== 'text') {
    throw new Error('Anthropic response had no text block')
  }

  const raw = stripFences(textBlock.text)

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
    throw new Error('Anthropic returned non-JSON content twice')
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
    throw new Error('Anthropic response failed schema validation twice')
  }

  return { result: validated.data, model: MODEL }
}

/**
 * Concurrency-limited bulk generate. Keep concurrency low (3) to stay
 * under tier-1 ITPM/OTPM caps; the bottleneck on a 50-prospect batch is
 * Anthropic's per-minute token budget, not our roundtrips.
 */
export async function generateForManyWithLimit<T extends ProspectPromptInput>(
  prospects: T[],
  onResult: (
    prospect: T,
    result: { ok: true; data: AiGenerationResult; model: string } | { ok: false; error: string }
  ) => Promise<void> | void,
  concurrency = 3
): Promise<{ successes: number; failures: number }> {
  let cursor = 0
  let successes = 0
  let failures = 0

  async function worker() {
    while (true) {
      const idx = cursor++
      if (idx >= prospects.length) return
      const prospect = prospects[idx]
      try {
        const { result, model } = await generateForProspect(prospect)
        await onResult(prospect, { ok: true, data: result, model })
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
  return { successes, failures }
}
