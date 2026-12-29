// Who may open a student page. Call these in the layout, for a real 404 status
// before streaming starts, and again in each page: a layout alone does not stop
// its page from rendering.

import { notFound } from 'next/navigation';
import { previewAllowed, usableSecret, verifyFolder } from '../../lib/sign.ts';

// Check pages: a 404 unless this is `npm run dev` with DEBUG_PAGE=1.
export function requirePreview(): void {
  if (!previewAllowed(process.env)) notFound();
}

export function requireSigned(folderId: string, sig: string): void {
  const secret = usableSecret(process.env.LINK_SECRET);
  if (!secret || !verifyFolder(folderId, sig, secret)) notFound();
}
