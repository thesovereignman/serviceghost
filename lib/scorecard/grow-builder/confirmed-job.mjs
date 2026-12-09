import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { publicBusinessOrigin } from '../confirmed-grow-config.ts'

const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/

/** Input is the authenticated routine event, never an owner-supplied packet. */
export function readGrowJob(event) {
  if (!event || typeof event !== 'object' || Array.isArray(event) ||
    Object.keys(event).sort().join(',') !== 'job_id,type,website' ||
    event.type !== 'jason.report.grow.confirmed' || typeof event.job_id !== 'string' ||
    !uuid.test(event.job_id) || typeof event.website !== 'string' ||
    publicBusinessOrigin(event.website) !== event.website) {
    throw new Error('Expected a confirmed Grow job with its original public HTTPS origin and job UUID.')
  }
  return { jobId: event.job_id, expectedHost: new URL(event.website).hostname }
}

export async function buildConfirmedJob(event, packetPath, teaserId, outDir) {
  const { jobId, expectedHost } = readGrowJob(event)
  if (!uuid.test(teaserId) || jobId === teaserId) throw new Error('Supply a separate teaser UUID.')
  const { buildBundle } = await import('./cli.mjs')
  return buildBundle({
    outDir,
    businesses: [{ expectedHost, packetPath }],
    track: 'grow',
    publication: { jobId, teaserId },
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const [eventFile, packetFile, teaserId, outDir] = process.argv.slice(2)
    if (process.argv.length !== 6) throw new Error('Usage: node confirmed-job.mjs EVENT.json EVIDENCE.json TEASER_UUID NEW_OUTPUT_DIR')
    const event = JSON.parse(await readFile(eventFile, 'utf8'))
    const result = await buildConfirmedJob(event, packetFile, teaserId, outDir)
    console.log(result.index)
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'Grow report build failed.')
    process.exitCode = 1
  }
}
