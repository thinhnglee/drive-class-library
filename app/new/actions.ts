'use server';

import { setTimeout as wait } from 'node:timers/promises';
import { checkClass, checkRoot, type ClassCheck, type RootCheck } from '../../lib/check.ts';
import { samePin, signFolder, usablePin, usableSecret } from '../../lib/sign.ts';
import { pagePath } from '../../lib/view.ts';

export type MakerResult =
  | { problem: 'shortPin' | 'wrongPin' | 'notConfigured' }
  | { problem?: undefined; folder: ClassCheck; path?: string; root?: RootCheck };

// The PIN arrives in the POST body only. next.config.ts turns off the
// development log of server function arguments, which would print it.
export async function makeLink(_previous: MakerResult | null, form: FormData): Promise<MakerResult> {
  const field = (name: string) => {
    const value = form.get(name);
    return typeof value === 'string' ? value : '';
  };

  // Nothing else happens, and nothing else is revealed, without the PIN.
  const pin = usablePin(process.env.TEACHER_PIN);
  if (!pin) return { problem: 'shortPin' };
  if (!samePin(field('pin'), pin)) {
    await wait(1000); // slows down guessing
    return { problem: 'wrongPin' };
  }

  const secret = usableSecret(process.env.LINK_SECRET);
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!secret || !apiKey) return { problem: 'notConfigured' };

  const [folder, root] = await Promise.all([
    checkClass(field('class'), { apiKey }),
    checkRoot(field('root'), field('class'), { apiKey }),
  ]);
  const path = folder.status === 'ok'
    ? pagePath(`/class/${folder.id}/${signFolder(folder.id, secret)}`, undefined, folder.resourceKey)
    : undefined;
  return { folder, path, root };
}
