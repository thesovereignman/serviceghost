/**
 * Parser for Lighthouse results: a raw Lighthouse JSON report, or a DataForSEO
 * on_page/lighthouse response that wraps one.
 */

export interface LighthouseFacts {
  fetchTime: string | null
  formFactor: string | null
  /** Set when Lighthouse could not load the page, e.g. INSECURE_DOCUMENT_REQUEST */
  error: string | null
  performance: number | null // 0-100
  lcpMs: number | null
  cls: number | null
  inpMs: number | null // navigation (lab) runs never report it
  viewport: boolean | null
  legibleText: boolean | null
}

export function parseLighthouse(response: any): LighthouseFacts {
  const lhr = response?.tasks?.[0]?.result?.[0] ?? response
  const audits = lhr?.audits ?? {}
  const error: string | null = lhr?.runtimeError?.code ?? null

  const numeric = (id: string): number | null =>
    error === null && typeof audits[id]?.numericValue === 'number' ? audits[id].numericValue : null
  const binary = (id: string): boolean | null =>
    error === null && typeof audits[id]?.score === 'number' ? audits[id].score === 1 : null

  const score = lhr?.categories?.performance?.score

  return {
    fetchTime: lhr?.fetchTime ?? null,
    formFactor: lhr?.configSettings?.formFactor ?? null,
    error,
    performance: error === null && typeof score === 'number' ? Math.round(score * 100) : null,
    lcpMs: numeric('largest-contentful-paint'),
    cls: numeric('cumulative-layout-shift'),
    inpMs: numeric('interaction-to-next-paint'),
    viewport: binary('viewport'),
    legibleText: binary('font-size'),
  }
}
