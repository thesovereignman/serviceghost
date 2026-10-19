import { getApp, getApps, initializeApp, type FirebaseOptions } from 'firebase/app'
import { connectFirestoreEmulator, getFirestore, type Firestore } from 'firebase/firestore/lite'

// Public web configuration only. This named app keeps the offer's database isolated.
const APP_NAME = 'service-ghost-invoice-recovery'
const config: FirebaseOptions = {
  apiKey: process.env.NEXT_PUBLIC_INVOICE_FIREBASE_API_KEY?.trim(),
  authDomain: process.env.NEXT_PUBLIC_INVOICE_FIREBASE_AUTH_DOMAIN?.trim(),
  projectId: process.env.NEXT_PUBLIC_INVOICE_FIREBASE_PROJECT_ID?.trim(),
  appId: process.env.NEXT_PUBLIC_INVOICE_FIREBASE_APP_ID?.trim(),
}
const databaseId = process.env.NEXT_PUBLIC_INVOICE_FIREBASE_DATABASE_ID?.trim()
let database: Firestore | undefined

/** No visitor authentication, fallback storage, or pretend successful writes. */
export function getLeadDatabase(): Firestore | null {
  if (!config.apiKey || !config.projectId || !config.appId) return null
  if (database) return database
  const app = getApps().some((existing) => existing.name === APP_NAME)
    ? getApp(APP_NAME)
    : initializeApp(config, APP_NAME)
  const instance = databaseId ? getFirestore(app, databaseId) : getFirestore(app)
  const emulatorEndpoint = process.env.NODE_ENV === 'development'
    ? process.env.NEXT_PUBLIC_INVOICE_FIRESTORE_EMULATOR_HOST?.trim()
    : undefined
  if (emulatorEndpoint) {
    const match = /^(127\.0\.0\.1|localhost):([0-9]{1,5})$/.exec(emulatorEndpoint)
    const port = match ? Number(match[2]) : 0
    if (!match || port < 1 || port > 65535) {
      throw new Error('Firestore emulator must use a local host and valid port.')
    }
    connectFirestoreEmulator(instance, match[1], port)
  }
  database = instance
  return database
}
