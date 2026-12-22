import { createHash } from 'node:crypto';
import { mkdtemp, mkdir, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildBundle } from './cli.mjs';

const jobId = 'ac53f86d-63fa-4f21-9f7b-900704d92765';
const teaserId = '0df4107c-15e3-421e-99e5-f4bc3cc9b711';
const checksum = bytes => createHash('sha256').update(bytes).digest('hex');
let scratch;

async function makePacket({ host = 'cedar.example', name = "Cedar's & Co", observations = { tapToCall: false }, publicForPreview = false, empty = false, mode = 'offline' } = {}) {
  const folder = join(scratch, host);
  await mkdir(join(folder, 'sources'), { recursive: true });
  await mkdir(join(folder, 'captures'), { recursive: true });
  const raw = '<p>Controlled local capture for the test</p>';
  await writeFile(join(folder, 'captures', 'mobile.html'), raw);
  const capture = { businessHost: host, observedAt: '2024-12-01', kind: 'site', title: 'Mobile homepage',
    publicForPreview, extract: { notes: 'A private field <should never be interpreted as HTML>' }, observations,
    provenance: [{ file: 'captures/mobile.html', sha256: checksum(raw) }] };
  const content = JSON.stringify(capture);
  const sourcePath = join(folder, 'sources', 'site.json');
  await writeFile(sourcePath, content);
  const source = { id: 'mobile', host, kind: capture.kind, title: capture.title, observedAt: capture.observedAt,
    reference: 'sources/site.json', sha256: checksum(content), observations };
  const packet = { business: { host, name, market: 'Omaha, Nebraska', trade: 'Landscaping' },
    asOf: '2024-12-02', mode, jobId, sources: empty ? [] : [source] };
  const packetPath = join(folder, 'pack.json');
  await writeFile(packetPath, JSON.stringify(packet));
  return { input: { expectedHost: host, packetPath }, packet, sourcePath };
}

function options(input, extra = {}) {
  return { businesses: [input], outDir: join(scratch, 'output'), ...extra };
}

describe('offline Grow report artifacts', () => {
  beforeEach(async () => { scratch = await mkdtemp(join(tmpdir(), 'sg-grow-render-')); });
  afterEach(async () => { await rm(scratch, { recursive: true, force: true }); });

  it('binds the exact teaser bytes to a signed-job receipt and keeps private evidence in the owner view', async () => {
    const { input } = await makePacket();
    const options1 = options(input, { publication: { jobId, teaserId } });
    const [first, second] = await Promise.all([buildBundle(options1),
      buildBundle({ ...options1, outDir: join(scratch, 'again') })]);
    const built = first.reports[0];
    const html = await readFile(built.teaser, 'utf8');
    const receipt = JSON.parse(await readFile(built.publication, 'utf8'))[jobId];
    expect(await readFile(second.reports[0].teaser, 'utf8')).toBe(html);
    expect(receipt).toEqual({ businessHost: input.expectedHost, teaserId,
      title: "Cedar's & Co · Growth scorecard preview · jason.report", score: 0, artifactSha256: checksum(html) });
    expect(html).toContain(`<meta name="sg-grow-preview" content="cedar.example|${teaserId}|0/100">`);
    expect(html).toContain("<title>Cedar's &amp; Co · Growth scorecard preview · jason.report</title>");
    expect(html).not.toMatch(/first mobile screen|sources\.html|private field|-full\.html|<script|protect-demo/);
    const full = await readFile(built.full, 'utf8');
    expect(full).toContain('href="#record-mobile"');
    expect(full).toContain('id="record-mobile"');
    expect(full).not.toContain('sources.html');
    expect(full).not.toContain('private field');
    expect(await readFile(built.sources, 'utf8')).not.toContain('private field');
  });

  it('shows only opted-in findings on the teaser and keeps both businesses independent', async () => {
    const a = await makePacket({ publicForPreview: true });
    const b = await makePacket({ host: 'quarry.example', name: 'Quarry Glass', observations: { tapToCall: true } });
    const result = await buildBundle(options(a.input, { businesses: [a.input, b.input], track: 'both' }));
    const html = await readFile(result.index, 'utf8');
    expect(result.reports.map(r => r.score)).toEqual([0, 100]);
    expect(html).toContain('Compare the individual checks');
    expect(html).toContain('quarry-example/sources.html#record-mobile');
    expect(html).toContain('https://jason.report/contact/#protect-demo');
    expect(await readFile(result.reports[0].teaser, 'utf8')).toContain('first mobile screen');
    expect(await readFile(result.reports[0].sources, 'utf8')).toContain('&lt;should never be interpreted as HTML&gt;');
    expect(await readFile(result.reports[0].full, 'utf8')).not.toContain(b.packet.business.name);
    expect(await readFile(result.reports[1].full, 'utf8')).not.toContain('cedar.example');
  });

  it('keeps a zero-observation review unscored and issues no publication receipt', async () => {
    const { input } = await makePacket({ empty: true });
    const { reports: [r] } = await buildBundle(options(input, { publication: { jobId, teaserId } }));
    expect(r.score).toBe(null);
    expect(r.publication).toBe(null);
    const teaser = await readFile(r.teaser, 'utf8');
    expect(teaser).toContain('Unscored');
    expect(teaser).not.toMatch(/sg-grow-preview|>0\/100/);
  });

  it('rejects mismatched job IDs, unsigned archival runs and fictional publication', async () => {
    const { input, packet } = await makePacket();
    const opts = options(input, { publication: { jobId, teaserId } });
    for (const changed of [{ ...packet, jobId: teaserId }, { ...packet, jobId: undefined }, { ...packet, mode: 'fixture' }]) {
      await writeFile(input.packetPath, JSON.stringify(changed));
      await expect(buildBundle(opts)).rejects.toThrow(/job ID/);
    }
  });

  it('rejects edited observations, modified files, unbound hosts and escaping paths', async () => {
    const { input, packet, sourcePath } = await makePacket();
    const original = await readFile(sourcePath, 'utf8');
    const opts = options(input);
    await expect(buildBundle(options({ ...input, expectedHost: 'another.example' }))).rejects.toThrow(/mismatch/);
    await writeFile(sourcePath, original + '\n');
    await expect(buildBundle(opts)).rejects.toThrow(/digest/);
    await writeFile(sourcePath, original);
    const changed = structuredClone(packet);
    changed.sources[0].observations.tapToCall = true;
    await writeFile(input.packetPath, JSON.stringify(changed));
    await expect(buildBundle(opts)).rejects.toThrow(/mismatch/);
    for (const ref of ['../foreign.json', 'https://foreign.example/source.json', 'linked.json']) {
      if (ref === 'linked.json') await symlink(sourcePath, join(dirname(input.packetPath), ref));
      packet.sources[0].reference = ref;
      await writeFile(input.packetPath, JSON.stringify(packet));
      await expect(buildBundle(opts)).rejects.toThrow(/JSON paths|Linked evidence/);
    }
  });

  it('requires source records with separate capture evidence and usable provenance', async () => {
    const { input, packet, sourcePath } = await makePacket();
    const original = JSON.parse(await readFile(sourcePath, 'utf8'));
    for (const change of [{ extract: {} }, { extract: original.observations }, { extract: { empty: [] } },
      { provenance: [] }, { provenance: [{ file: '', sha256: 'bad' }] }]) {
      const bytes = JSON.stringify({ ...original, ...change });
      await writeFile(sourcePath, bytes);
      packet.sources[0].sha256 = checksum(bytes);
      await writeFile(input.packetPath, JSON.stringify(packet));
      await expect(buildBundle(options(input))).rejects.toThrow(/capture extract/);
    }
  });

  it('revalidates original capture bytes when a job requests a receipt', async () => {
    const { input } = await makePacket();
    await writeFile(join(dirname(input.packetPath), 'captures/mobile.html'), 'altered');
    await expect(buildBundle(options(input, { publication: { jobId, teaserId } }))).rejects.toThrow();
  });
});
