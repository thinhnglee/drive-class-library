import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkClass, checkRoot } from '../lib/check.ts';

const CLASS = '1ClassClassClassClassClass';
const ROOT = '1RootRootRootRootRootRoot';
const link = (id: string) => `https://drive.google.com/drive/folders/${id}?usp=sharing`;
const FOLDER = 'application/vnd.google-apps.folder';

// A fake Drive: folders in `shared` are readable, any other id gets `status`.
function drive(shared: Record<string, { name: string; files?: unknown[] }>, status = 404) {
  const calls: URL[] = [];
  const fn = async (input: URL | string) => {
    const url = new URL(String(input));
    calls.push(url);
    const id = /'(.+?)' in parents/.exec(url.searchParams.get('q') ?? '')?.[1] ?? url.pathname.split('/').pop()!;
    const folder = shared[id];
    if (!folder) return new Response(JSON.stringify({ error: { message: 'no' } }), { status });
    const body = url.searchParams.has('q')
      ? { files: folder.files ?? [] }
      : { id, name: folder.name, mimeType: FOLDER };
    return new Response(JSON.stringify(body));
  };
  return { access: { apiKey: 'TEST_KEY', fetch: fn as typeof fetch }, calls };
}

const item = (id: string, mimeType: string) =>
  ({ id, name: `${id}.x`, mimeType, createdTime: '2026-12-21T03:00:00Z' });

test('a shared class gives its name and file count, without subfolders', async () => {
  const { access } = drive({ [CLASS]: { name: 'Lớp mẫu', files: [item('a', 'audio/mpeg'), item('b', 'application/pdf'), item('c', FOLDER)] } });
  assert.deepEqual(await checkClass(link(CLASS), access), { status: 'ok', id: CLASS, name: 'Lớp mẫu', fileCount: 2 });
});

test('the resource key from the link is kept', async () => {
  const { access } = drive({ [CLASS]: { name: 'Lớp mẫu' } });
  const result = await checkClass(`${link(CLASS)}&resourcekey=0-abc`, access);
  assert.deepEqual(result, { status: 'ok', id: CLASS, resourceKey: '0-abc', name: 'Lớp mẫu', fileCount: 0 });
});

test('a class that is not shared, a bad link and a Drive failure read differently', async () => {
  assert.deepEqual(await checkClass(link(CLASS), drive({}).access), { status: 'not_shared' });
  assert.deepEqual(await checkClass(link(CLASS), drive({}, 429).access), { status: 'failed' });
  const { access, calls } = drive({});
  assert.deepEqual(await checkClass('https://example.com/folders/x', access), { status: 'bad_link' });
  assert.equal(calls.length, 0);
});

test('root: public when readable, locked only on not_found', async () => {
  assert.equal(await checkRoot(link(ROOT), link(CLASS), drive({ [ROOT]: { name: 'Thư mục mẫu' } }).access), 'public');
  assert.equal(await checkRoot(link(ROOT), link(CLASS), drive({}).access), 'locked');
  for (const status of [400, 403, 429, 500]) {
    assert.equal(await checkRoot(link(ROOT), link(CLASS), drive({}, status).access), 'failed', String(status));
  }
});

test('root: blank, bad and same-as-class links make no request', async () => {
  const { access, calls } = drive({ [CLASS]: { name: 'Lớp mẫu' } });
  assert.equal(await checkRoot('  ', link(CLASS), access), undefined);
  assert.equal(await checkRoot('hello', link(CLASS), access), 'bad_link');
  assert.equal(await checkRoot(CLASS, link(CLASS), access), 'same_as_class');
  assert.equal(calls.length, 0);
});
