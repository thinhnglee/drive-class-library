import { notFound } from 'next/navigation';
import { DriveError, getFolder, listFolder, type DriveErrorKind } from '../../lib/drive.ts';
import { groupSessions, type Session } from '../../lib/parse.ts';

export type SearchParams = Promise<{ rk?: string | string[] }>;

type Loaded =
  | { ok: true; name: string; sessions: Session[] }
  | { ok: false; kind: DriveErrorKind };

// Temporary route: a 404 unless DEBUG_PAGE=1, like /debug.
export function requirePreview(): void {
  if (process.env.DEBUG_PAGE !== '1') notFound();
}

export async function resourceKeyFrom(searchParams: SearchParams): Promise<string | undefined> {
  const { rk } = await searchParams;
  return typeof rk === 'string' && /^[A-Za-z0-9_-]+$/.test(rk) ? rk : undefined;
}

export async function loadClass(folderId: string, resourceKey?: string): Promise<Loaded> {
  // Checked here too: a layout alone does not stop its page from rendering.
  requirePreview();
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    console.error('GOOGLE_API_KEY is not set');
    return { ok: false, kind: 'other' };
  }
  const opts = { apiKey, resourceKey };
  try {
    const [folder, files] = await Promise.all([getFolder(folderId, opts), listFolder(folderId, opts)]);
    return { ok: true, name: folder.name, sessions: groupSessions(files) };
  } catch (e) {
    // Log the kind only; students get a plain message.
    const kind = e instanceof DriveError ? e.kind : 'other';
    console.error(`Class page: ${e instanceof DriveError ? `Drive ${e.status} ${kind}` : (e as Error)?.name}`);
    return { ok: false, kind };
  }
}
