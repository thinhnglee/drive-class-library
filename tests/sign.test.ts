import { test } from 'node:test';
import assert from 'node:assert/strict';
import { previewAllowed, samePin, signFolder, usablePin, usableSecret, verifyFolder } from '../lib/sign.ts';

const SECRET = 'test-only-secret-'.repeat(3);
const FOLDER = '1AbCdEfGhIjKlMnOpQrStUvWxYz';

test('signature is base64url HMAC-SHA256 (RFC 4231, test case 2)', () => {
  const hex = '5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843';
  assert.equal(signFolder('what do ya want for nothing?', 'Jefe'), Buffer.from(hex, 'hex').toString('base64url'));
  assert.match(signFolder(FOLDER, SECRET), /^[A-Za-z0-9_-]{43}$/);
});

test('only the exact signature for that folder and secret is accepted', () => {
  const sig = signFolder(FOLDER, SECRET);
  assert.ok(verifyFolder(FOLDER, sig, SECRET));
  assert.ok(!verifyFolder(`${FOLDER}a`, sig, SECRET));
  assert.ok(!verifyFolder(FOLDER, sig, `${SECRET}x`));
  const changed = (sig[0] === 'A' ? 'B' : 'A') + sig.slice(1);
  for (const bad of ['', sig.slice(0, -1), `${sig}=`, `${sig}A`, changed]) {
    assert.ok(!verifyFolder(FOLDER, bad, SECRET), bad);
  }
});

test('a missing or short secret is not usable', () => {
  assert.equal(usableSecret(undefined), undefined);
  assert.equal(usableSecret(''), undefined);
  assert.equal(usableSecret('x'.repeat(31)), undefined);
  assert.equal(usableSecret('x'.repeat(32)), 'x'.repeat(32));
});

test('a missing or short PIN is not usable', () => {
  assert.equal(usablePin(undefined), undefined);
  assert.equal(usablePin(''), undefined);
  assert.equal(usablePin('x'.repeat(11)), undefined);
  assert.equal(usablePin('x'.repeat(12)), 'x'.repeat(12));
});

test('PIN must match exactly, whatever its length', () => {
  assert.ok(samePin('test-pin', 'test-pin'));
  for (const bad of ['', 'test-pi', 'test-pin ', 'TEST-PIN']) assert.ok(!samePin(bad, 'test-pin'), bad);
});

test('the check pages open only in local development with DEBUG_PAGE=1', () => {
  assert.ok(previewAllowed({ NODE_ENV: 'development', DEBUG_PAGE: '1' }));
  assert.ok(!previewAllowed({ NODE_ENV: 'development' }));
  assert.ok(!previewAllowed({ NODE_ENV: 'production', DEBUG_PAGE: '1' })); // set on Vercel by mistake
  assert.ok(!previewAllowed({ DEBUG_PAGE: '1' }));
});
