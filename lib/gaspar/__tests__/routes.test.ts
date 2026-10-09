import { afterEach, describe, expect, it } from 'vitest'

describe('Gaspar HTTP gates', () => {
  afterEach(() => {
    delete process.env.NEXT_PUBLIC_GASPAR_ENABLED
    delete process.env.GASPAR_BOT_URL
    delete process.env.GASPAR_INTERNAL_SECRET
    delete process.env.SESSION_SECRET
  })

  it('session route 404s when the public flag is off', async () => {
    delete process.env.NEXT_PUBLIC_GASPAR_ENABLED
    const { POST } = await import('@/app/api/gaspar/session/route')
    const res = await POST(new Request('http://localhost/api/gaspar/session', { method: 'POST' }))
    expect(res.status).toBe(404)
  })

  it('lead route 401s without the bot secret even when enabled', async () => {
    process.env.NEXT_PUBLIC_GASPAR_ENABLED = 'true'
    process.env.GASPAR_INTERNAL_SECRET = 'b'.repeat(32)
    const { POST } = await import('@/app/api/gaspar/lead/route')
    const res = await POST(
      new Request('http://localhost/api/gaspar/lead', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: 'Pat',
          phone: '5551234567',
          email: 'pat@example.com',
          consent: true,
        }),
      })
    )
    expect(res.status).toBe(401)
  })
})
