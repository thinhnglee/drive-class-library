// Who gets in: signed student links, the teacher PIN and the check pages. Server only.

import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

// Anyone with a link can guess at a short secret offline, so refuse one.
const MIN_SECRET_LENGTH = 32;

export function usableSecret(value: string | undefined): string | undefined {
  return value && value.length >= MIN_SECRET_LENGTH ? value : undefined;
}

// The link maker is open to the internet, so a short PIN keeps it off.
const MIN_PIN_LENGTH = 12;

export function usablePin(value: string | undefined): string | undefined {
  return value && value.length >= MIN_PIN_LENGTH ? value : undefined;
}

export function signFolder(folderId: string, secret: string): string {
  return createHmac('sha256', secret).update(folderId).digest('base64url');
}

// Hashing first gives equal lengths, so neither content nor length shows in the timing.
function sameText(a: string, b: string): boolean {
  const hash = (s: string) => createHash('sha256').update(s).digest();
  return timingSafeEqual(hash(a), hash(b));
}

export function verifyFolder(folderId: string, sig: string, secret: string): boolean {
  return sameText(sig, signFolder(folderId, secret));
}

export function samePin(input: string, pin: string): boolean {
  return sameText(input, pin);
}

// Check pages skip the signature. Production ignores DEBUG_PAGE, in case it is set there by mistake.
export function previewAllowed(env: Record<string, string | undefined>): boolean {
  return env.NODE_ENV === 'development' && env.DEBUG_PAGE === '1';
}
