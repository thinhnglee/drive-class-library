// Phase 2 check page: shows what the app reads from one Drive folder.
// Off unless DEBUG_PAGE=1, so it never shows in a real deployment by accident.
// Open /debug/<folderId> or /debug/<folderId>?rk=<resourceKey>.

import { notFound } from 'next/navigation';
import { DriveError, getFolder, listFolder, viewUrl, downloadUrl } from '../../../lib/drive.ts';
import { groupSessions } from '../../../lib/parse.ts';

export const dynamic = 'force-dynamic';

export default async function DebugPage({
  params,
  searchParams,
}: {
  params: Promise<{ folderId: string }>;
  searchParams: Promise<{ rk?: string }>;
}) {
  if (process.env.DEBUG_PAGE !== '1') notFound();
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) return <p>GOOGLE_API_KEY is not set.</p>;

  const { folderId } = await params;
  const { rk } = await searchParams;
  const opts = { apiKey, resourceKey: rk };

  try {
    const started = Date.now();
    const [folder, files] = await Promise.all([getFolder(folderId, opts), listFolder(folderId, opts)]);
    const sessions = groupSessions(files);
    const withKey = files.filter((f) => f.resourceKey).length;
    return (
      <main style={{ fontFamily: 'system-ui', padding: 16 }}>
        <h1>{folder.name}</h1>
        <p>
          {files.length} items, {sessions.length} sessions, {withKey} with a resource key,
          read in {Date.now() - started} ms.
        </p>
        {sessions.map((s) => (
          <section key={s.date}>
            <h2>{s.date}{s.title ? ` · ${s.title}` : ''}</h2>
            <table>
              <tbody>
                {s.files.map((f) => (
                  <tr key={f.id}>
                    <td>{f.name}</td>
                    <td>{f.kind}</td>
                    <td>{f.skill}</td>
                    <td>{f.dateSource}</td>
                    <td>{f.size ?? ''}</td>
                    <td><a href={viewUrl(f)}>view</a></td>
                    <td>{downloadUrl(f) ? <a href={downloadUrl(f)}>download</a> : ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ))}
      </main>
    );
  } catch (e) {
    if (e instanceof DriveError) {
      return <p>Drive error: {e.kind} ({e.status}). {e.message}</p>;
    }
    throw e;
  }
}
