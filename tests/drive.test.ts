import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  DriveError, downloadUrl, folderFromLink, getFolder, listFolder, viewUrl,
} from '../lib/drive.ts';

const KEY = 'TEST_KEY_123';
const FOLDER = '1AbCdEfGhIjKlMnOpQrStUvWxYz';

interface Call { url: URL; headers: Record<string, string> }

// A fake fetch that answers from a list of responses, in order, and records each call.
function fakeFetch(answers: Array<{ status?: number; body: unknown }>) {
  const calls: Call[] = [];
  const fn = async (input: URL | string, init?: RequestInit) => {
    calls.push({ url: new URL(String(input)), headers: (init?.headers ?? {}) as Record<string, string> });
    const a = answers.shift();
    if (!a) throw new Error('unexpected extra request');
    return new Response(JSON.stringify(a.body), { status: a.status ?? 200 });
  };
  return { fetch: fn as typeof fetch, calls };
}

const file = (n: number) => ({
  id: `file${n}`, name: `${n}.mp3`, mimeType: 'audio/mpeg', createdTime: '2026-12-21T03:00:00Z',
});

test('follows nextPageToken, including after a short page', async () => {
  const { fetch, calls } = fakeFetch([
    { body: { files: [file(1), file(2)], nextPageToken: 't1' } },
    { body: { files: [file(3)], nextPageToken: 't2' } }, // short page, still more
    { body: { files: [file(4)] } },
  ]);
  const files = await listFolder(FOLDER, { apiKey: KEY, fetch });
  assert.deepEqual(files.map((f) => f.id), ['file1', 'file2', 'file3', 'file4']);
  assert.equal(calls.length, 3);
  assert.equal(calls[0].url.searchParams.get('pageToken'), null);
  assert.equal(calls[1].url.searchParams.get('pageToken'), 't1');
  assert.equal(calls[2].url.searchParams.get('pageToken'), 't2');
});

test('asks for the right query and fields', async () => {
  const { fetch, calls } = fakeFetch([{ body: { files: [] } }]);
  assert.deepEqual(await listFolder(FOLDER, { apiKey: KEY, fetch }), []);
  const p = calls[0].url.searchParams;
  assert.equal(p.get('q'), `'${FOLDER}' in parents and trashed = false`);
  assert.match(p.get('fields') ?? '', /^nextPageToken,files\(.*resourceKey.*\)$/);
  assert.equal(p.get('pageSize'), '1000');
  assert.equal(p.get('supportsAllDrives'), 'true');
  assert.equal(p.get('includeItemsFromAllDrives'), 'true');
  assert.equal(p.get('key'), KEY);
});

test('sends the resource key header only when the folder has one', async () => {
  const a = fakeFetch([{ body: { files: [] } }]);
  await listFolder(FOLDER, { apiKey: KEY, fetch: a.fetch, resourceKey: '0-abcDEF' });
  assert.equal(a.calls[0].headers['X-Goog-Drive-Resource-Keys'], `${FOLDER}/0-abcDEF`);

  const b = fakeFetch([{ body: { files: [] } }]);
  await listFolder(FOLDER, { apiKey: KEY, fetch: b.fetch });
  assert.equal(b.calls[0].headers['X-Goog-Drive-Resource-Keys'], undefined);
});

test('a rejected page token starts again from the first page, once', async () => {
  const { fetch, calls } = fakeFetch([
    { body: { files: [file(1)], nextPageToken: 'stale' } },
    { status: 400, body: { error: { message: 'Invalid Value', errors: [{ reason: 'invalid' }] } } },
    { body: { files: [file(1)], nextPageToken: 'fresh' } },
    { body: { files: [file(2)] } },
  ]);
  const files = await listFolder(FOLDER, { apiKey: KEY, fetch });
  assert.deepEqual(files.map((f) => f.id), ['file1', 'file2']); // no duplicates from the first try
  assert.equal(calls.length, 4);
  assert.equal(calls[2].url.searchParams.get('pageToken'), null);
});

test('a page token rejected twice is an error', async () => {
  const bad = { status: 400, body: { error: { message: 'Invalid Value' } } };
  const { fetch } = fakeFetch([
    { body: { files: [file(1)], nextPageToken: 'a' } }, bad,
    { body: { files: [file(1)], nextPageToken: 'b' } }, bad,
  ]);
  await assert.rejects(listFolder(FOLDER, { apiKey: KEY, fetch }), DriveError);
});

test('a folder that is not shared reads as not_found, and the key stays out of the message', async () => {
  const { fetch } = fakeFetch([
    { status: 404, body: { error: { message: `File not found: ${FOLDER}.`, errors: [{ reason: 'notFound' }] } } },
  ]);
  await assert.rejects(listFolder(FOLDER, { apiKey: KEY, fetch }), (e: unknown) => {
    assert.ok(e instanceof DriveError);
    assert.equal(e.kind, 'not_found');
    assert.ok(!e.message.includes(KEY));
    return true;
  });
});

test('error kinds for a blocked key and for too many requests', async () => {
  const a = fakeFetch([{ status: 403, body: { error: { errors: [{ reason: 'accessNotConfigured' }] } } }]);
  await assert.rejects(listFolder(FOLDER, { apiKey: KEY, fetch: a.fetch }), { kind: 'forbidden' });
  const b = fakeFetch([{ status: 403, body: { error: { errors: [{ reason: 'userRateLimitExceeded' }] } } }]);
  await assert.rejects(listFolder(FOLDER, { apiKey: KEY, fetch: b.fetch }), { kind: 'rate_limited' });
  const c = fakeFetch([{ status: 500, body: 'not json' }]);
  await assert.rejects(listFolder(FOLDER, { apiKey: KEY, fetch: c.fetch }), { kind: 'other' });
});

// Google answers 400, not 403, for a wrong, deleted or expired key.
test('a rejected API key is not reported as a bad class link', async () => {
  const { fetch } = fakeFetch([{ status: 400, body: { error: {
    message: 'API key not valid. Please pass a valid API key.', status: 'INVALID_ARGUMENT',
    errors: [{ reason: 'badRequest' }], details: [{ reason: 'API_KEY_INVALID' }],
  } } }]);
  await assert.rejects(getFolder(FOLDER, { apiKey: KEY, fetch }), { kind: 'forbidden' });
});

test('a bad folder id is refused before any request', async () => {
  const { fetch, calls } = fakeFetch([]);
  await assert.rejects(listFolder("x' or name contains '", { apiKey: KEY, fetch }), { kind: 'bad_request' });
  await assert.rejects(getFolder('short', { apiKey: KEY, fetch }), { kind: 'bad_request' });
  assert.equal(calls.length, 0);
});

test('getFolder returns the name and refuses a file', async () => {
  const a = fakeFetch([{ body: { id: FOLDER, name: 'Lớp mẫu 1.0 - Tối', mimeType: 'application/vnd.google-apps.folder' } }]);
  assert.deepEqual(await getFolder(FOLDER, { apiKey: KEY, fetch: a.fetch }), { id: FOLDER, name: 'Lớp mẫu 1.0 - Tối' });
  const b = fakeFetch([{ body: { id: FOLDER, name: 'a.pdf', mimeType: 'application/pdf' } }]);
  await assert.rejects(getFolder(FOLDER, { apiKey: KEY, fetch: b.fetch }), { kind: 'bad_request' });
});

test('folderFromLink reads share links and bare ids', () => {
  assert.deepEqual(folderFromLink(`https://drive.google.com/drive/folders/${FOLDER}?usp=sharing`), { id: FOLDER });
  assert.deepEqual(folderFromLink(`https://drive.google.com/drive/u/0/folders/${FOLDER}`), { id: FOLDER });
  assert.deepEqual(
    folderFromLink(`https://drive.google.com/drive/folders/${FOLDER}?resourcekey=0-abc_DEF`),
    { id: FOLDER, resourceKey: '0-abc_DEF' });
  assert.deepEqual(folderFromLink(`  ${FOLDER} `), { id: FOLDER });
  assert.equal(folderFromLink(`https://evil.example/drive/folders/${FOLDER}`), null);
  assert.equal(folderFromLink('http://drive.google.com/drive/folders/' + FOLDER), null);
  assert.equal(folderFromLink('hello'), null);
});

test('view and download links', () => {
  const mp3 = { ...file(1), webContentLink: 'https://drive.google.com/uc?id=file1&export=download' };
  assert.equal(viewUrl(mp3), 'https://drive.google.com/file/d/file1/preview');
  assert.equal(viewUrl({ ...mp3, resourceKey: '0-k' }), 'https://drive.google.com/file/d/file1/preview?resourcekey=0-k');
  assert.equal(downloadUrl(mp3), mp3.webContentLink);
  const doc = { id: 'doc1', name: 'Buổi 21', mimeType: 'application/vnd.google-apps.document',
    createdTime: '2026-12-21T03:00:00Z', webViewLink: 'https://docs.google.com/document/d/doc1/edit' };
  assert.equal(viewUrl(doc), doc.webViewLink);
  assert.equal(downloadUrl(doc), undefined);
});
