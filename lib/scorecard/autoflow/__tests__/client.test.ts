import { describe, expect, it } from 'vitest'
import { DataForSeoClient } from '../client'

describe('DataForSeoClient cost cap', () => {
  it('skips the next call when it would exceed the cap and does not invent a response', async () => {
    const calls: string[] = []
    const fetchImpl = (async (input: RequestInfo | URL) => {
      calls.push(String(input))
      return new Response(
        JSON.stringify({ cost: 0.8, tasks: [{ status_code: 20000, cost: 0.8, result: [] }] }),
        { status: 200, headers: { 'content-type': 'application/json' } }
      )
    }) as typeof fetch

    const client = new DataForSeoClient({
      fetch: fetchImpl,
      costCapUsd: 0.81,
      login: 'user',
      password: 'pass',
    })

    const first = await client.post('serp/google/maps/live/advanced', [{ keyword: 'a' }])
    expect(first).toBeTruthy()
    const second = await client.post('backlinks/summary/live', [{ target: 'x.com' }])
    expect(second).toBeNull()
    expect(client.totalCost).toBeCloseTo(0.8)
    expect(client.log.some((e) => e.skipped && e.endpoint.includes('backlinks'))).toBe(true)
    expect(calls).toHaveLength(1)
  })

  it('does not call the network when credentials are missing', async () => {
    let called = false
    const fetchImpl = (async () => {
      called = true
      return new Response('{}', { status: 200 })
    }) as typeof fetch
    const client = new DataForSeoClient({ fetch: fetchImpl, login: '', password: '', costCapUsd: 1 })
    const json = await client.post('serp/google/maps/live/advanced', [{ keyword: 'a' }])
    expect(json).toBeNull()
    expect(called).toBe(false)
  })
})
