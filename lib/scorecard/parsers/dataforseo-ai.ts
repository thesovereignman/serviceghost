/**
 * Parsers for AI visibility: Google AI Overviews (from an organic SERP), ChatGPT answers
 * (ai_optimization/chat_gpt/llm_responses) and the LLM mentions database.
 */

import { bareDomain, normalizeName, type OrganicSerp } from './dataforseo-serp'

export interface AITarget {
  domain: string
  names: string[]
}

export interface AIAnswer {
  query: string
  datetime: string | null
  /** false when Google showed no AI Overview for the search */
  answerShown: boolean
  mentioned: boolean
  businessesNamed: string[]
}

export function aiOverviewAnswer(serp: OrganicSerp, target: AITarget): AIAnswer {
  const { shown, text, businessesNamed, urls } = serp.aiOverview
  return {
    query: serp.keyword,
    datetime: serp.datetime,
    answerShown: shown,
    mentioned: shown && mentionsTarget([text, ...businessesNamed, ...urls], target),
    businessesNamed,
  }
}

export function parseChatGPTResponse(response: any, target: AITarget): AIAnswer {
  const task = response?.tasks?.[0]
  const result = task?.result?.[0]
  const sections: any[] = (result?.items ?? []).flatMap((item: any) => item.sections ?? [])
  const text = sections.map(s => s.text ?? '').join('\n')
  const annotations: any[] = sections.flatMap(s => s.annotations ?? [])

  const annotated = annotations.map(a => a.title).filter((t): t is string => typeof t === 'string' && t.length > 0)
  const bolded = [...text.matchAll(/\*\*\[([^\]]+)\]\(/g)].map(m => m[1].trim())

  return {
    query: task?.data?.user_prompt ?? '',
    datetime: result?.datetime ?? null,
    answerShown: sections.length > 0,
    mentioned: mentionsTarget([text, ...annotations.map(a => a.url ?? '')], target),
    businessesNamed: [...new Set(annotated.length > 0 ? annotated : bolded)],
  }
}

/** Number of AI answers in the LLM mentions database that cite the target */
export function parseLLMMentions(response: any): number {
  return response?.tasks?.[0]?.result?.[0]?.total_count ?? 0
}

function mentionsTarget(haystack: string[], target: AITarget): boolean {
  const domain = bareDomain(target.domain)
  const names = target.names.map(normalizeName)
  return haystack.some(h => {
    const lower = h.toLowerCase()
    const squashed = normalizeName(h)
    return lower.includes(domain) || names.some(n => squashed.includes(n))
  })
}
