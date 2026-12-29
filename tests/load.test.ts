import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadClass } from '../app/_student/load.ts';

test('a missing API key is not blamed on the student network', async (t) => {
  t.mock.method(console, 'error', () => {});
  delete process.env.GOOGLE_API_KEY;
  assert.deepEqual(await loadClass('madeupfolder00000000000000001'), { ok: false, kind: 'forbidden' });
});
