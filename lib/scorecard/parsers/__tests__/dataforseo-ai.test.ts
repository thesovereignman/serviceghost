import { describe, it, expect } from 'vitest'
import { loadFixture } from '../../load-fixture'
import { aiOverviewAnswer, parseChatGPTResponse, parseLLMMentions } from '../dataforseo-ai'
import { parseOrganicSerp } from '../dataforseo-serp'

const TARGET = { domain: 'advancedproptech.com', names: ['Advanced Prop Tech'] }

describe('AI visibility parsers', () => {
  it('names the businesses Google’s CCTV AI Overview actually linked to, and not APT', () => {
    const serp = parseOrganicSerp(loadFixture('serp-cctv-atlanta.json'))
    const answer = aiOverviewAnswer(serp, TARGET)
    expect(answer.answerShown).toBe(true)
    expect(answer.mentioned).toBe(false)
    expect(answer.businessesNamed).toEqual([
      'The Camera Guys',
      'Pro Tech Multimedia Solutions LLC',
      'Security One Services',
    ])
  })

  it('marks a search with no AI Overview as not shown', () => {
    const serp = parseOrganicSerp(loadFixture('serp-access-control-atlanta.json'))
    const answer = aiOverviewAnswer(serp, TARGET)
    expect(answer.answerShown).toBe(false)
    expect(answer.mentioned).toBe(false)
    expect(answer.businessesNamed).toEqual([])
  })

  it('reads ChatGPT company names from annotations, and APT is not among them', () => {
    const access = parseChatGPTResponse(
      loadFixture('ai_chatgpt_llm_responses_live__best_access_control_installer_atlanta_4b01.json'),
      TARGET,
    )
    expect(access.mentioned).toBe(false)
    expect(access.businessesNamed).toEqual([
      'NT Security - Surveillance Cameras & Access Control',
      'Power Access Control',
      'SAV Systems',
      'JNC Technologies',
    ])

    const lowVoltage = parseChatGPTResponse(
      loadFixture('ai_chatgpt_llm_responses_live__best_commercial_low_voltage_apartments_atlanta_1277.json'),
      TARGET,
    )
    expect(lowVoltage.mentioned).toBe(false)
    expect(lowVoltage.businessesNamed).toContain('LV Pros (Low Voltage Pros)')
  })

  it('reads 0 LLM-mentions database hits for the domain', () => {
    expect(parseLLMMentions(loadFixture('ai_llm_mentions_search_mentions_live__domain_advancedproptech_chatgpt_1bff.json'))).toBe(0)
    expect(parseLLMMentions(loadFixture('ai_llm_mentions_search_mentions_live__domain_advancedproptech_google_39dd.json'))).toBe(0)
  })
})
