import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeLink } from '../app/new/actions.ts';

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
