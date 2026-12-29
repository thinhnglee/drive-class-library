// Reads a link-shared Google Drive folder with an API key (Drive API v3).
// Read-only. Never downloads file bytes; students open files in Drive's own viewer.
// Every request reads Drive fresh; nothing is cached.

import type { DriveFile } from './parse.ts';

const API = 'https://www.googleapis.com/drive/v3/files';
const FILE_FIELDS = 'id,name,mimeType,size,createdTime,webViewLink,webContentLink,resourceKey';
const MAX_PAGES = 50; // 50 x 1000 files; a guard against a token loop, not a real limit

// Drive ids are letters, digits, "-" and "_". Checking this also keeps the id
// from changing the search query it is put into.
const ID_RE = /^[A-Za-z0-9_-]{10,200}$/;

export type DriveErrorKind = 'not_found' | 'forbidden' | 'rate_limited' | 'bad_request' | 'other';

export class DriveError extends Error {
  kind: DriveErrorKind;
  status: number;
  constructor(kind: DriveErrorKind, status: number, message: string) {
    super(message);
    this.name = 'DriveError';
    this.kind = kind;
    this.status = status;
  }
}

export interface DriveOptions {
  apiKey: string;
  resourceKey?: string; // the folder's own key, from its share link, if it has one
  fetch?: typeof fetch;
}

export interface FolderInfo {
  id: string;
  name: string;
}

export function isDriveId(id: string): boolean {
  return ID_RE.test(id);
}

// Folder id and resource key from a share link such as
// https://drive.google.com/drive/folders/<id>?usp=sharing&resourcekey=<key>
// A bare id is accepted too.
export function folderFromLink(input: string): { id: string; resourceKey?: string } | null {
  const text = input.trim();
  if (isDriveId(text)) return { id: text };
  let url: URL;
  try {
    url = new URL(text);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' || url.hostname !== 'drive.google.com') return null;
  const m = /\/folders\/([A-Za-z0-9_-]+)/.exec(url.pathname);
  const id = m?.[1] ?? url.searchParams.get('id') ?? '';
  if (!isDriveId(id)) return null;
  const rk = url.searchParams.get('resourcekey') ?? undefined;
  return rk && /^[A-Za-z0-9_-]+$/.test(rk) ? { id, resourceKey: rk } : { id };
}

function headers(id: string, resourceKey?: string): Record<string, string> {
  return resourceKey ? { 'X-Goog-Drive-Resource-Keys': `${id}/${resourceKey}` } : {};
}

function errorKind(status: number, reason: string, badKey: boolean): DriveErrorKind {
  if (badKey) return 'forbidden'; // Google answers 400 for this, but the class link is fine
  if (status === 404) return 'not_found';
  if (status === 429 || reason === 'rateLimitExceeded' || reason === 'userRateLimitExceeded') return 'rate_limited';
  if (status === 403) return 'forbidden';
  if (status === 400) return 'bad_request';
  return 'other';
}

// Turns a failed response into a DriveError. The message never contains the
// request URL, so the API key cannot leak into logs or pages.
async function toError(res: Response): Promise<DriveError> {
  let reason = '';
  let message = '';
  let badKey = false;
  try {
    const body = await res.json();
    reason = body?.error?.errors?.[0]?.reason ?? body?.error?.status ?? '';
    message = body?.error?.message ?? '';
    badKey = body?.error?.details?.some?.((d: { reason?: string }) => d?.reason === 'API_KEY_INVALID') ?? false;
  } catch {
    // body was not JSON
  }
  const kind = errorKind(res.status, reason, badKey);
  return new DriveError(kind, res.status, `Drive API ${res.status} ${reason}: ${message}`.trim());
}

async function call(url: URL, opts: DriveOptions, id: string): Promise<Response> {
  const doFetch = opts.fetch ?? fetch;
  return doFetch(url, { headers: headers(id, opts.resourceKey), cache: 'no-store' });
}

function requireId(id: string): void {
  if (!isDriveId(id)) throw new DriveError('bad_request', 400, 'Not a Drive folder id');
}

export async function getFolder(id: string, opts: DriveOptions): Promise<FolderInfo> {
  requireId(id);
  const url = new URL(`${API}/${id}`);
  url.searchParams.set('fields', 'id,name,mimeType');
  url.searchParams.set('supportsAllDrives', 'true');
  url.searchParams.set('key', opts.apiKey);
  const res = await call(url, opts, id);
  if (!res.ok) throw await toError(res);
  const body = await res.json();
  if (body.mimeType !== 'application/vnd.google-apps.folder') {
    throw new DriveError('bad_request', 400, 'This link is not a folder');
  }
  return { id: body.id, name: body.name };
}

function listUrl(id: string, apiKey: string, pageToken?: string): URL {
  const url = new URL(API);
  url.searchParams.set('q', `'${id}' in parents and trashed = false`);
  url.searchParams.set('fields', `nextPageToken,files(${FILE_FIELDS})`);
  url.searchParams.set('pageSize', '1000');
  url.searchParams.set('supportsAllDrives', 'true');
  url.searchParams.set('includeItemsFromAllDrives', 'true');
  if (pageToken) url.searchParams.set('pageToken', pageToken);
  url.searchParams.set('key', apiKey);
  return url;
}

// All files directly inside the folder. Follows nextPageToken until it is gone;
// a page may hold fewer files than pageSize and still have a next page.
// If Drive rejects a page token (400), starts again from the first page once.
export async function listFolder(id: string, opts: DriveOptions): Promise<DriveFile[]> {
  requireId(id);
  for (let attempt = 0; attempt < 2; attempt++) {
    const files: DriveFile[] = [];
    let token: string | undefined;
    let restart = false;
    for (let page = 0; page < MAX_PAGES; page++) {
      const res = await call(listUrl(id, opts.apiKey, token), opts, id);
      if (!res.ok) {
        const err = await toError(res);
        if (token && err.kind === 'bad_request' && attempt === 0) {
          restart = true;
          break;
        }
        throw err;
      }
      const body = await res.json();
      files.push(...(body.files ?? []));
      token = body.nextPageToken || undefined;
      if (!token) return files;
    }
    if (!restart) throw new DriveError('other', 500, `Folder has more than ${MAX_PAGES} pages`);
  }
  throw new DriveError('other', 500, 'Drive rejected the page token twice');
}

// Where a student opens a file. Google Docs open in Docs; everything else in
// Drive's preview page, which plays audio and shows PDFs without a download.
export function viewUrl(file: DriveFile): string {
  if (file.mimeType.startsWith('application/vnd.google-apps.')) {
    return file.webViewLink ?? `https://drive.google.com/open?id=${file.id}`;
  }
  const url = new URL(`https://drive.google.com/file/d/${file.id}/preview`);
  if (file.resourceKey) url.searchParams.set('resourcekey', file.resourceKey);
  return url.toString();
}

// Download link, when Drive gives one (Google Docs have none).
export function downloadUrl(file: DriveFile): string | undefined {
  return file.webContentLink;
}
