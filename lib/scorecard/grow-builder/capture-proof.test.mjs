import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, rm, symlink, truncate, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { MAX_GROW_CAPTURE_BYTES, verifyOriginalCapture } from './capture-proof.mjs';

const digest = data => createHash('sha256').update(data).digest('hex');

describe('verifyOriginalCapture', () => {
  let root;
  beforeEach(async () => {
    root = await mkdtemp(join(tmpdir(), 'grow-original-'));
    await mkdir(join(root, 'captures', 'website'), { recursive: true });
  });
  afterEach(async () => { await rm(root, { recursive: true, force: true }); });

  it.each([
    ['photo.bin', Buffer.from([0, 255, 128, 10])],
    ['landing.html', '<html><body>Business homepage</body></html>'],
    ['response.json', '{"reply":"recorded"}\n'],
  ])('verifies the bytes of %s, including repeated uses of the same capture', async (name, bytes) => {
    const locator = 'captures/website/' + name;
    await writeFile(join(root, locator), bytes);
    await expect(verifyOriginalCapture(root, locator, digest(bytes))).resolves.toBeUndefined();
    await expect(verifyOriginalCapture(root, locator, digest(bytes))).resolves.toBeUndefined();
  });

  it.each(['../foo', '/captures/file', 'captures/', 'captures//file', 'captures/./file',
    'captures/folder/../../outside', 'captures/..\\outside', 'captures/%2e%2e/file',
    'https://example.org/capture', 'captures/file\u0000.png', 'captures/file:alt'])(
    'rejects ambiguous or external locator %s', async locator => {
      await expect(verifyOriginalCapture(root, locator, digest(''))).rejects.toThrow(/local path/);
    });

  it('rejects missing originals, malformed digests and altered bytes', async () => {
    const file = 'captures/one.json';
    await expect(verifyOriginalCapture(root, file, digest('one'))).rejects.toMatchObject({ code: 'ENOENT' });
    await writeFile(join(root, file), 'one');
    await expect(verifyOriginalCapture(root, file, 'invalid')).rejects.toThrow(/lowercase SHA-256/);
    await writeFile(join(root, file), 'two');
    await expect(verifyOriginalCapture(root, file, digest('one'))).rejects.toThrow(/mismatch/);
  });

  it('rejects both leaf and ancestor links, even when they point inside the packet', async () => {
    const nested = join(root, 'captures', 'website');
    await writeFile(join(nested, 'file'), 'captured');
    await symlink(join(nested, 'file'), join(root, 'captures', 'linked'));
    await symlink(nested, join(root, 'captures', 'linked-dir'), 'dir');
    for (const locator of ['captures/linked', 'captures/linked-dir/file']) {
      await expect(verifyOriginalCapture(root, locator, digest('captured'))).rejects.toThrow(/Linked/);
    }
  });

  it('rejects a directory or an oversized file before reading it', async () => {
    const large = join(root, 'captures', 'large');
    await writeFile(large, '');
    await truncate(large, MAX_GROW_CAPTURE_BYTES + 1);
    for (const locator of ['captures/website', 'captures/large']) {
      await expect(verifyOriginalCapture(root, locator, digest(''))).rejects.toThrow(/regular original capture/);
    }
  });
});
