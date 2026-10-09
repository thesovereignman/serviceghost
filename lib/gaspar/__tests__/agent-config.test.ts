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
    expect(agent.system_prompt).toMatch(/Ghost Managed is \$497/)
    expect(agent.system_prompt).toMatch(/72 business hours/)
    expect(agent.system_prompt).toMatch(/No invented numbers/)
  })

  it('lists capture_lead, open_booking, and show_scorecard', () => {
    expect(agent.tools.map((t) => t.name).sort()).toEqual(
      ['capture_lead', 'open_booking', 'show_scorecard'].sort()
    )
  })
})
