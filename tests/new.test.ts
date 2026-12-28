import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeLink } from '../app/new/actions.ts';
import { signFolder } from '../lib/sign.ts';
import nextConfig from '../next.config.ts';

const PIN = 'made-up-pin1'; // 12 characters

// No GOOGLE_API_KEY or LINK_SECRET, so an accepted PIN stops at notConfigured, before any network call.
async function submit(pin: string, teacherPin: string) {
  process.env.TEACHER_PIN = teacherPin;
  delete process.env.GOOGLE_API_KEY;
  delete process.env.LINK_SECRET;
  const form = new FormData();
  form.set('pin', pin);
  const start = performance.now();
  const result = await makeLink(null, form);
  return { problem: result.problem, ms: performance.now() - start };
}

test('the link maker stays off when TEACHER_PIN is short, even with the matching PIN', async () => {
  const short = PIN.slice(0, 11);
  assert.equal((await submit(short, short)).problem, 'shortPin');
  assert.equal((await submit('', '')).problem, 'shortPin');
});

test('a wrong PIN is answered after about 1 second', async () => {
  const { problem, ms } = await submit('wrong', PIN);
  assert.equal(problem, 'wrongPin');
  assert.ok(ms >= 950, `${ms} ms`);
});

test('the right PIN is accepted without the wait', async () => {
  const { problem, ms } = await submit(PIN, PIN);
  assert.equal(problem, 'notConfigured');
  assert.ok(ms < 900, `${ms} ms`);
});

test('the link maker builds a /class link, signed for that folder', async (t) => {
  const folder = 'madeupfolder00000000000000001';
  const secret = 'test-only-secret-'.repeat(3);
  t.mock.method(globalThis, 'fetch', async (url: string | URL | Request) => {
    const isFolder = new URL(String(url)).pathname.endsWith(folder);
    return Response.json(isFolder
      ? { id: folder, name: 'Made-up class', mimeType: 'application/vnd.google-apps.folder' }
      : { files: [] });
  });
  Object.assign(process.env, { TEACHER_PIN: PIN, GOOGLE_API_KEY: 'dummy', LINK_SECRET: secret });
  const form = new FormData();
  form.set('pin', PIN);
  form.set('class', `https://drive.google.com/drive/folders/${folder}`);
  const result = await makeLink(null, form);
  assert.ok(!result.problem);
  assert.equal(result.path, `/class/${folder}/${signFolder(folder, secret)}`);
});

test('old /k links redirect to /class for good', async () => {
  assert.deepEqual(await nextConfig.redirects?.(), [
    { source: '/k/:path+', destination: '/class/:path+', permanent: true },
  ]);
});
