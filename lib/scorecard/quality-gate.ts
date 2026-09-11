import type { HtmlEvidence, QualityFlags, ScorecardLeak } from './types'

export function evaluateQualityGate(
  html: HtmlEvidence,
  leaks: ScorecardLeak[],
  hasPagespeed: boolean,
  autoSendEnabled: boolean
): QualityFlags {
  const reasons: string[] = []

  const httpNotOk = html.httpStatus !== null && html.httpStatus !== 200
  if (httpNotOk) reasons.push(`HTTP status ${html.httpStatus}`)

  const parkedDomain = html.parkedSignals.length > 0
  if (parkedDomain) reasons.push('Parked/for-sale domain signals')

  const collectorsPartial =
    html.htmlLength === 0 || html.error != null || (!hasPagespeed && html.httpStatus === 200)
  if (collectorsPartial) reasons.push('Incomplete collector evidence (HTML or PSI)')

  const leaksUnder3 = leaks.length < 3
  if (leaksUnder3) reasons.push('Fewer than 3 leaks')

  const blockedByQuality = httpNotOk || parkedDomain || collectorsPartial || leaksUnder3
  const autoSendBlocked = !autoSendEnabled || blockedByQuality
  if (!autoSendEnabled) reasons.push('SCORECARD_AUTO_SEND is false')

  return {
    httpNotOk,
    parkedDomain,
    collectorsPartial,
    leaksUnder3,
    autoSendBlocked,
    reasons,
  }
}

export function shouldHold(flags: QualityFlags): boolean {
  return flags.httpNotOk || flags.parkedDomain || flags.collectorsPartial || flags.leaksUnder3
}
