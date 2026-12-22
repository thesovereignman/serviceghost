import { createHash } from 'node:crypto';
import { constants } from 'node:fs';
import { lstat, mkdir, mkdtemp, open, realpath, rename, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual, parseArgs } from 'node:util';
import { verifyOriginalCapture } from './capture-proof.mjs';
import { evaluateGrow } from './evaluate.mjs';
import { businessSlug, renderComparison, renderReport, renderSources, teaserTitle } from './render.mjs';

const uuid = /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/;
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const fileLimit = 2 * 1024 * 1024;

async function readJSON(path) {
  const handle = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW);
  try {
    const info = await handle.stat();
    if (!info.isFile() || info.size > fileLimit) throw new Error('Expected a JSON file no larger than 2 MiB');
    const bytes = await handle.readFile();
    if (bytes.length > fileLimit) throw new Error('Evidence file exceeds 2 MiB');
    return { bytes, data: JSON.parse(bytes.toString('utf8')) };
  } finally {
    await handle.close();
  }
}

// Resolve only ordinary JSON files inside this particular evidence packet.
// External URLs, links, hidden paths and parent references are disallowed.
async function sourceFile(root, reference) {
  if (typeof reference !== 'string' || !/^(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.json$/.test(reference)) {
    throw new Error('Source references must be local JSON paths');
  }
  const path = join(root, reference);
  if (await realpath(path) !== path) throw new Error('Linked evidence files are not accepted');
  return readJSON(path);
}

function hasEvidenceValue(value) {
  if (typeof value === 'string') return value.trim().length > 0;
  if (typeof value === 'number' || typeof value === 'boolean') return true;
  return value !== null && typeof value === 'object' && Object.values(value).some(hasEvidenceValue);
}

function validProvenance(entries) {
  return Array.isArray(entries) && entries.length > 0 && entries.every(entry =>
    typeof entry?.file === 'string' && entry.file.trim().length > 0 && /^[a-f\d]{64}$/.test(entry.sha256));
}

async function loadBusiness({ packetPath, expectedHost }, publication) {
  if (!expectedHost || !packetPath) throw new Error('Every evidence packet needs an independently supplied host');
  const path = resolve(packetPath);
  const root = await realpath(dirname(path));
  const { data: packet } = await readJSON(join(root, basename(path)));
  if (publication && (packet.mode !== 'offline' || packet.jobId !== publication.jobId)) {
    throw new Error('A publication receipt requires non-simulated evidence bound to this confirmed job ID');
  }
  if (!Array.isArray(packet.sources) || packet.sources.length > 128) throw new Error('Invalid evidence source list');
  const records = new Map();
  const approvedForPreview = new Set();
  const verifiedCaptures = new Map();
  let totalBytes = 0;
  for (const source of packet.sources) {
    const { bytes, data } = await sourceFile(root, source.reference);
    totalBytes += bytes.length;
    if (totalBytes > 16 * 1024 * 1024) throw new Error('Evidence packet exceeds 16 MiB');
    if (!/^[a-f\d]{64}$/.test(source.sha256) || sha256(bytes) !== source.sha256) {
      throw new Error(`Evidence digest mismatch for ${source.id}`);
    }
    if (!data || typeof data.extract !== 'object' || !hasEvidenceValue(data.extract) ||
        isDeepStrictEqual(data.extract, data.observations) || !validProvenance(data.provenance)) {
      throw new Error(`Source ${source.id} requires a substantive capture extract and original capture provenance`);
    }
    if (publication) {
      for (const origin of data.provenance) {
        if (verifiedCaptures.get(origin.file) === origin.sha256) continue;
        await verifyOriginalCapture(root, origin.file, origin.sha256);
        verifiedCaptures.set(origin.file, origin.sha256);
      }
    }
    if (source.host !== expectedHost || data.businessHost !== expectedHost || !data.observations ||
        data.title !== source.title || data.observedAt !== source.observedAt || data.kind !== source.kind ||
        !isDeepStrictEqual(data.observations, source.observations)) {
      throw new Error(`Evidence subject, metadata or observations mismatch for ${source.id}`);
    }
    if (records.has(source.id)) throw new Error('Evidence source IDs must be unique');
    records.set(source.id, data);
    if (data.publicForPreview === true) approvedForPreview.add(source.id);
    source.observations = data.observations;
  }
  const report = evaluateGrow(packet, expectedHost);
  return { report, records, approvedForPreview };
}

function validatePublication(options) {
  if (!uuid.test(options.jobId) || !uuid.test(options.teaserId) || options.jobId === options.teaserId) {
    throw new Error('A publication needs distinct lowercase job and teaser UUIDs');
  }
}

/** Purely offline. A publication file is a proposed receipt for a reviewed PR. */
export async function buildBundle({ outDir, businesses, track = 'grow', publication } = {}) {
  if (!outDir || !Array.isArray(businesses) || businesses.length < 1 || businesses.length > 2) {
    throw new Error('Supply an output directory and one or two business packets');
  }
  if (track !== 'grow' && track !== 'both') throw new Error('This builder supports Grow and Both reports');
  if (publication) {
    if (businesses.length !== 1) throw new Error('A confirmed job belongs to one business');
    validatePublication(publication);
  }
  const loaded = [];
  for (const business of businesses) loaded.push(await loadBusiness(business, publication));
  const slugList = loaded.map(item => businessSlug(item.report.business.host));
  if (new Set(slugList).size !== loaded.length) throw new Error('Each business must have a distinct output path');

  const destination = resolve(outDir);
  const destinationExists = await lstat(destination).then(() => true, error => {
    if (error.code !== 'ENOENT') throw error;
    return false;
  });
  if (destinationExists) throw new Error('Choose a new output directory to preserve earlier report builds');
  await mkdir(dirname(destination), { recursive: true });
  const stage = await mkdtemp(join(dirname(destination), '.grow-build-'));
  const result = { outDir: destination, index: join(destination, 'index.html'), reports: [] };
  try {
    for (const [i, item] of loaded.entries()) {
      const { report, records, approvedForPreview } = item;
      const slug = slugList[i];
      if (!/^[a-z\d-]+$/.test(slug)) throw new Error('Invalid business output path');
      const folder = join(stage, slug);
      await mkdir(folder);
      const full = `${slug}-full.html`;
      const teaser = `${slug}-teaser.html`;
      const teaserBytes = renderReport(report, { teaser: true, teaserId: publication?.teaserId, track, approvedForPreview });
      await Promise.all([
        writeFile(join(folder, full), renderReport(report, { track, records })),
        writeFile(join(folder, teaser), teaserBytes),
        writeFile(join(folder, 'sources.html'), renderSources(report, records)),
      ]);
      let receiptPath = null;
      if (publication && report.score !== null) {
        const receipt = { [publication.jobId]: {
          businessHost: report.business.host, teaserId: publication.teaserId,
          title: teaserTitle(report), score: report.score, artifactSha256: sha256(teaserBytes),
        } };
        await writeFile(join(folder, 'publication.json'), JSON.stringify(receipt, null, 2) + '\n');
        receiptPath = join(destination, slug, 'publication.json');
      }
      result.reports.push({ host: report.business.host, slug, score: report.score, full: join(destination, slug, full),
        teaser: join(destination, slug, teaser), sources: join(destination, slug, 'sources.html'), publication: receiptPath });
    }
    await writeFile(join(stage, 'index.html'), renderComparison(loaded.map(item => item.report), { track }));
    await rename(stage, destination);
    return result;
  } finally {
    await rm(stage, { recursive: true, force: true });
  }
}

const usage = 'node lib/scorecard/grow-builder/cli.mjs --out NEW_DIR --business EXPECTED_HOST PACK.json [--business EXPECTED_HOST PACK.json] [--track grow|both] [--job-id UUID --teaser-id UUID]';

function cliOptions(argv) {
  const { values, positionals } = parseArgs({ args: argv, strict: true, allowPositionals: true, options: {
    out: { type: 'string' }, business: { type: 'string', multiple: true }, track: { type: 'string' },
    'job-id': { type: 'string' }, 'teaser-id': { type: 'string' }, help: { type: 'boolean', short: 'h' },
  } });
  if (values.help) return null;
  if (!values.business || values.business.length !== positionals.length || !values.out) throw new Error(usage);
  const businesses = values.business.map((expectedHost, index) => ({ expectedHost, packetPath: positionals[index] }));
  const publication = values['job-id'] || values['teaser-id']
    ? { jobId: values['job-id'], teaserId: values['teaser-id'] } : undefined;
  return { outDir: values.out, businesses, track: values.track, publication };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const options = cliOptions(process.argv.slice(2));
    if (options) {
      const result = await buildBundle(options);
      console.log(result.index);
    } else console.log(usage);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
