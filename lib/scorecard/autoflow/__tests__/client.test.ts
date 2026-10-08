import { describe, expect, it } from 'vitest'
import { DataForSeoClient } from '../client'
import { pullCacheKey } from '../pulls'

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}

describe('DataForSeoClient cost cap', () => {
  it('skips the next call when it would exceed the cap and does not invent a response', async () => {
    const calls: string[] = []
    const fetchImpl = (async (input: RequestInfo | URL) => {
      calls.push(String(input))
      return json({ cost: 0.8, tasks: [{ status_code: 20000, cost: 0.8, result: [] }] })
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
    const jsonBody = await client.post('serp/google/maps/live/advanced', [{ keyword: 'a' }])
    expect(jsonBody).toBeNull()
    expect(called).toBe(false)
  })

  it('reserves the estimate before awaiting so parallel calls cannot overshoot', async () => {
    const client = new DataForSeoClient({
      fetch: (async () => {
        await new Promise((r) => setTimeout(r, 30))
        return json({ cost: 0.002, tasks: [{ status_code: 20000, cost: 0.002, result: [] }] })
      }) as typeof fetch,
      costCapUsd: 0.003,
      login: 'user',
      password: 'pass',
    })
    const [a, b] = await Promise.all([
      client.post('serp/google/maps/live/advanced', [{ keyword: 'a' }]),
      client.post('serp/google/maps/live/advanced', [{ keyword: 'b' }]),
    ])
    const hits = [a, b].filter(Boolean)
    expect(hits).toHaveLength(1)
    expect(client.log.filter((e) => e.skipped)).toHaveLength(1)
    expect(client.totalCost).toBeCloseTo(0.002)
  })
})

describe('DataForSeoClient timeouts and task errors', () => {
  it('does not retry a Live call after abort/timeout', async () => {
    let calls = 0
    const fetchImpl = (async (_input: RequestInfo | URL, init?: RequestInit) => {
      calls += 1
      await new Promise((_, reject) => {
        init?.signal?.addEventListener('abort', () => {
          const err = new Error('The operation was aborted')
          err.name = 'AbortError'
          reject(err)
        })
      })
      return json({})
    }) as typeof fetch

    const client = new DataForSeoClient({
      fetch: fetchImpl,
      costCapUsd: 1,
      login: 'user',
      password: 'pass',
      timeouts: { default: 20, llm: 20 },
    })
    const result = await client.post('serp/google/maps/live/advanced', [{ keyword: 'a' }])
    expect(result).toBeNull()
    expect(calls).toBe(1)
    expect(client.log.some((e) => e.note && /abort/i.test(e.note))).toBe(true)
  })

  it('retries 429 then succeeds', async () => {
    let calls = 0
    const fetchImpl = (async () => {
      calls += 1
      if (calls === 1) return json({ message: 'slow down' }, 429)
      return json({ cost: 0.002, tasks: [{ status_code: 20000, cost: 0.002, result: [] }] })
    }) as typeof fetch
    const client = new DataForSeoClient({
      fetch: fetchImpl,
      costCapUsd: 1,
      login: 'user',
      password: 'pass',
    })
    const result = await client.post('serp/google/maps/live/advanced', [{ keyword: 'a' }])
    expect(result).toBeTruthy()
    expect(calls).toBe(2)
  })

  it('treats tasks[0].status_code !== 20000 as a failure', async () => {
    const fetchImpl = (async () =>
      json({
        cost: 0.002,
        tasks: [{ status_code: 40102, status_message: 'No Search Results', cost: 0.002, result: [] }],
      })) as typeof fetch
    const client = new DataForSeoClient({
      fetch: fetchImpl,
      costCapUsd: 1,
      login: 'user',
      password: 'pass',
    })
    const result = await client.post('serp/google/maps/live/advanced', [{ keyword: 'a' }])
    expect(result).toBeNull()
    expect(client.log.some((e) => e.ok === false && e.note?.includes('40102'))).toBe(true)
  })

  it('reuses a checkpointed pull and does not call the network', async () => {
    const tasks = [{ keyword: 'a' }]
    const endpoint = 'serp/google/maps/live/advanced'
    const key = pullCacheKey(endpoint, tasks)
    let called = false
    const client = new DataForSeoClient({
      fetch: (async () => {
        called = true
        return json({})
      }) as typeof fetch,
      costCapUsd: 1,
      login: 'user',
      password: 'pass',
      pulls: { [key]: { cached: true } },
    })
    const result = await client.post(endpoint, tasks)
    expect(result).toEqual({ cached: true })
    expect(called).toBe(false)
    expect(client.totalCost).toBe(0)
    expect(client.log.some((e) => e.note === 'checkpoint reuse')).toBe(true)
  })
})
