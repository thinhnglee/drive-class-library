import { DriveError, getFolder, listFolder, type DriveErrorKind } from '../../lib/drive.ts';
import { groupSessions, type Session } from '../../lib/parse.ts';

export type SearchParams = Promise<{ rk?: string | string[] }>;

type Loaded =
  | { ok: true; name: string; sessions: Session[] }
  | { ok: false; kind: DriveErrorKind };

export async function resourceKeyFrom(searchParams: SearchParams): Promise<string | undefined> {
  const { rk } = await searchParams;
  return typeof rk === 'string' && /^[A-Za-z0-9_-]+$/.test(rk) ? rk : undefined;
}

export async function loadClass(folderId: string, resourceKey?: string): Promise<Loaded> {
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    console.error('GOOGLE_API_KEY is not set');
    return { ok: false, kind: 'forbidden' };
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
