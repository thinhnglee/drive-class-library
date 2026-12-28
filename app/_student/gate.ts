// Who may open a student page. Call these in the layout, for a real 404 status
// before streaming starts, and again in each page: a layout alone does not stop
// its page from rendering.

import { notFound } from 'next/navigation';
import { usableSecret, verifyFolder } from '../../lib/sign.ts';

// Check routes: a 404 unless DEBUG_PAGE=1.
export function requirePreview(): void {
  if (process.env.DEBUG_PAGE !== '1') notFound();
}

export function requireSigned(folderId: string, sig: string): void {
  const secret = usableSecret(process.env.LINK_SECRET);
  if (!secret || !verifyFolder(folderId, sig, secret)) notFound();
}
