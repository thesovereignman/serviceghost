import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { GASPAR_DISCLOSURE, GASPAR_NAME } from '../facts'

const agent = JSON.parse(
  readFileSync(resolve(process.cwd(), 'services/gaspar-voice/agent.json'), 'utf8')
) as {
  name: string
  first_message: string
  system_prompt: string
  llm?: { default_base_url?: string; default_model?: string }
  tools: Array<{ name: string }>
}

describe('Gaspar agent.json (server-side prompt)', () => {
  it('is named Gaspar and discloses AI in the first message', () => {
    expect(agent.name).toBe(GASPAR_NAME)
    expect(agent.first_message.startsWith(GASPAR_DISCLOSURE)).toBe(true)
    expect(agent.first_message.toLowerCase()).toMatch(/computer, not a person/)
  })

  it('never claims the Ghost books jobs', () => {
    expect(agent.system_prompt).toMatch(/NEVER say the Ghost books jobs/)
    expect(agent.system_prompt).toMatch(/hands the lead/i)
    expect(agent.system_prompt).not.toMatch(/the Ghost books appointments/)
  })

  it('states live offers only', () => {
    expect(agent.system_prompt).toMatch(/Ghost System is \$4,997/)
    expect(agent.system_prompt).toMatch(/Ghost Care is \$497/)
    expect(agent.system_prompt).toMatch(/\$4,970 per year/)
    expect(agent.system_prompt).toMatch(/No contract/)
    expect(agent.system_prompt).not.toMatch(/Ghost Managed/)
    expect(agent.system_prompt).toMatch(/72 business hours/)
    expect(agent.system_prompt).toMatch(/No invented numbers/)
  })

  it('may mention the $97 Scorecard 3.0 with a 30-day Ghost System credit', () => {
    expect(agent.system_prompt).toMatch(/full Scorecard 3\.0 report is \$97/)
    expect(agent.system_prompt).toMatch(/credited toward Ghost System if they buy within 30 days/)
    expect(agent.system_prompt).toMatch(/You may mention the \$97 report/)
  })

  it('defaults the LLM to xAI Grok over the OpenAI-compatible base URL', () => {
    expect(agent.llm?.default_base_url).toBe('https://api.x.ai/v1')
    expect(agent.llm?.default_model).toMatch(/^grok/i)
    const bot = readFileSync(resolve(process.cwd(), 'services/gaspar-voice/bot.py'), 'utf8')
    expect(bot).toMatch(/https:\/\/api\.x\.ai\/v1/)
    expect(bot).toMatch(/grok-3-mini/)
    expect(bot).toMatch(/GASPAR_LLM_BASE_URL/)
    expect(bot).toMatch(/OPENAI_BASE_URL/)
  })

  it('lists capture_lead, open_booking, and show_scorecard', () => {
    expect(agent.tools.map((t) => t.name).sort()).toEqual(
      ['capture_lead', 'open_booking', 'show_scorecard'].sort()
    )
  })
})
