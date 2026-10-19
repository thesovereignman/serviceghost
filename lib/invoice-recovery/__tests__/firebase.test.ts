import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  getApps: vi.fn(),
  getApp: vi.fn(),
  initializeApp: vi.fn(),
  getFirestore: vi.fn(),
  connectFirestoreEmulator: vi.fn(),
}))

vi.mock('firebase/app', () => ({
  getApps: mocks.getApps,
  getApp: mocks.getApp,
  initializeApp: mocks.initializeApp,
}))
vi.mock('firebase/firestore/lite', () => ({
  getFirestore: mocks.getFirestore,
  connectFirestoreEmulator: mocks.connectFirestoreEmulator,
}))

const appName = 'service-ghost-invoice-recovery'

describe('invoice recovery Firebase configuration boundary', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.resetAllMocks()
    vi.stubEnv('NODE_ENV', 'development')
    vi.stubEnv('NEXT_PUBLIC_INVOICE_FIREBASE_API_KEY', 'local-test-key')
    vi.stubEnv('NEXT_PUBLIC_INVOICE_FIREBASE_AUTH_DOMAIN', '')
    vi.stubEnv('NEXT_PUBLIC_INVOICE_FIREBASE_PROJECT_ID', 'demo-invoice-recovery')
    vi.stubEnv('NEXT_PUBLIC_INVOICE_FIREBASE_APP_ID', 'local-test-app')
    vi.stubEnv('NEXT_PUBLIC_INVOICE_FIREBASE_DATABASE_ID', '')
    vi.stubEnv('NEXT_PUBLIC_INVOICE_FIRESTORE_EMULATOR_HOST', '')
    mocks.getApps.mockReturnValue([])
    mocks.initializeApp.mockReturnValue({ name: appName })
    mocks.getFirestore.mockReturnValue({ marker: 'invoice-firestore' })
  })

  afterEach(() => vi.unstubAllEnvs())

  it.each([
    'NEXT_PUBLIC_INVOICE_FIREBASE_API_KEY',
    'NEXT_PUBLIC_INVOICE_FIREBASE_PROJECT_ID',
    'NEXT_PUBLIC_INVOICE_FIREBASE_APP_ID',
  ])('stays closed when required configuration is missing: %s', async (key) => {
    vi.stubEnv(key, '   ')
    const { getLeadDatabase } = await import('../firebase')
    expect(getLeadDatabase()).toBeNull()
    expect(mocks.initializeApp).not.toHaveBeenCalled()
    expect(mocks.getFirestore).not.toHaveBeenCalled()
  })

  it('initializes an isolated named app even when other Firebase apps exist', async () => {
    mocks.getApps.mockReturnValue([{ name: '[DEFAULT]' }, { name: 'other-offer' }])
    vi.stubEnv('NEXT_PUBLIC_INVOICE_FIREBASE_API_KEY', ' local-test-key ')
    const { getLeadDatabase } = await import('../firebase')
    expect(getLeadDatabase()).toEqual({ marker: 'invoice-firestore' })
    expect(mocks.initializeApp).toHaveBeenCalledExactlyOnceWith({
      apiKey: 'local-test-key',
      authDomain: '',
      projectId: 'demo-invoice-recovery',
      appId: 'local-test-app',
    }, appName)
    expect(mocks.getApp).not.toHaveBeenCalled()
    expect(mocks.getFirestore).toHaveBeenCalledExactlyOnceWith({ name: appName })
  })

  it('reuses only the matching named app and the explicitly selected database', async () => {
    const existing = { name: appName, marker: 'existing-app' }
    mocks.getApps.mockReturnValue([{ name: '[DEFAULT]' }, existing])
    mocks.getApp.mockReturnValue(existing)
    vi.stubEnv('NEXT_PUBLIC_INVOICE_FIREBASE_DATABASE_ID', ' invoice-leads ')
    const { getLeadDatabase } = await import('../firebase')
    getLeadDatabase()
    expect(mocks.getApp).toHaveBeenCalledExactlyOnceWith(appName)
    expect(mocks.initializeApp).not.toHaveBeenCalled()
    expect(mocks.getFirestore).toHaveBeenCalledExactlyOnceWith(existing, 'invoice-leads')
  })

  it.each(['127.0.0.1', 'localhost'])('connects once to an explicitly configured local development emulator: %s', async (host) => {
    vi.stubEnv('NEXT_PUBLIC_INVOICE_FIRESTORE_EMULATOR_HOST', `${host}:8085`)
    const { getLeadDatabase } = await import('../firebase')
    const first = getLeadDatabase()
    expect(getLeadDatabase()).toBe(first)
    expect(mocks.getFirestore).toHaveBeenCalledTimes(1)
    expect(mocks.connectFirestoreEmulator).toHaveBeenCalledExactlyOnceWith(
      { marker: 'invoice-firestore' }, host, 8085,
    )
  })

  it.each([
    'example.com:8085',
    '127.0.0.1.evil.test:8085',
    'http://localhost:8085',
    '127.0.0.1:0',
    'localhost:65536',
  ])('rejects an unsafe or malformed development emulator: %s', async (host) => {
    vi.stubEnv('NEXT_PUBLIC_INVOICE_FIRESTORE_EMULATOR_HOST', host)
    const { getLeadDatabase } = await import('../firebase')
    expect(() => getLeadDatabase()).toThrow('Firestore emulator must use a local host and valid port.')
    expect(mocks.connectFirestoreEmulator).not.toHaveBeenCalled()
  })

  it.each(['production', 'test'])('ignores emulator configuration outside development: %s', async (environment) => {
    vi.stubEnv('NODE_ENV', environment)
    vi.stubEnv('NEXT_PUBLIC_INVOICE_FIRESTORE_EMULATOR_HOST', '127.0.0.1:8085')
    const { getLeadDatabase } = await import('../firebase')
    expect(getLeadDatabase()).toEqual({ marker: 'invoice-firestore' })
    expect(mocks.connectFirestoreEmulator).not.toHaveBeenCalled()
  })
})
