import { createHash } from 'node:crypto';
import { constants } from 'node:fs';
import { lstat, open, realpath } from 'node:fs/promises';
import { join } from 'node:path';

export const MAX_GROW_CAPTURE_BYTES = 32 * 1024 * 1024;

/** Verify a packet-local original without interpreting or returning its contents. */
export async function verifyOriginalCapture(root, locator, sha256) {
  if (typeof locator !== 'string' || !locator.startsWith('captures/') ||
      /[\\:\u0000-\u001f\u007f]|%[a-f\d]{2}/i.test(locator) ||
      locator.split('/').some(part => !part || part === '.' || part === '..')) {
    throw new Error('Original capture must be a local path beneath captures/');
  }
  if (typeof sha256 !== 'string' || !/^[a-f\d]{64}$/.test(sha256)) {
    throw new Error('Original capture must have a lowercase SHA-256 digest');
  }
  if (!(await lstat(root)).isDirectory()) throw new Error('Expected a packet directory');
  const path = join(await realpath(root), locator);
  if (await realpath(path) !== path) throw new Error('Linked original captures are not accepted');
  const before = await lstat(path);
  if (!before.isFile() || before.size > MAX_GROW_CAPTURE_BYTES) {
    throw new Error('Expected a regular original capture no larger than 32 MiB');
  }

  const handle = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  try {
    const info = await handle.stat();
    if (!info.isFile() || info.ino !== before.ino || info.dev !== before.dev) {
      throw new Error('Original capture changed while opening it');
    }
    const hash = createHash('sha256');
    const buffer = Buffer.allocUnsafe(64 * 1024);
    let total = 0;
    for (;;) {
      const { bytesRead } = await handle.read(buffer, 0, buffer.length, null);
      if (!bytesRead) break;
      total += bytesRead;
      if (total > MAX_GROW_CAPTURE_BYTES) throw new Error('Original capture exceeds 32 MiB');
      hash.update(buffer.subarray(0, bytesRead));
    }
    if (hash.digest('hex') !== sha256) throw new Error('Original capture SHA-256 mismatch');
    const after = await lstat(path);
    if (await realpath(path) !== path || after.ino !== info.ino || after.dev !== info.dev ||
        after.size !== total || after.mtimeMs !== info.mtimeMs) {
      throw new Error('Original capture changed while verifying its contents');
    }
  } finally {
    await handle.close();
  }
}
