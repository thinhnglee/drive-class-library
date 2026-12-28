import { downloadUrl, viewUrl } from '../../../../lib/drive.ts';
import type { LibraryFile } from '../../../../lib/parse.ts';
import { text } from '../../../../lib/text.ts';
import { fileSize, fullDate, isIsoDate, previewPath, sessionName, sessionSections } from '../../../../lib/view.ts';
import { loadClass, resourceKeyFrom, type SearchParams } from '../../load.ts';
import Message from '../../Message.tsx';

type Params = Promise<{ folderId: string; date: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { date } = await params;
  return { title: isIsoDate(date) ? `${sessionName(date)} · ${text.appName}` : text.appName };
}

function FileRow({ file }: { file: LibraryFile }) {
  const open = file.kind === 'audio' ? text.listen : text.view;
  const download = downloadUrl(file);
  const size = fileSize(file.size);
  return (
    <li className="file">
      <p className="name">{file.name}</p>
      <p className="muted">{size ? `${text.kind[file.kind]} · ${size}` : text.kind[file.kind]}</p>
      <div className="actions">
        <a className="button primary" href={viewUrl(file)} target="_blank" rel="noopener noreferrer"
          aria-label={text.actionLabel(open, file.name)}>{open}</a>
        {download && (
          <a className="button" href={download} target="_blank" rel="noopener noreferrer"
            aria-label={text.actionLabel(text.download, file.name)}>{text.download}</a>
        )}
      </div>
    </li>
  );
}

export default async function SessionPage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const { folderId, date } = await params;
  const rk = await resourceKeyFrom(searchParams);
  const classHref = previewPath(folderId, undefined, rk);
  const data = await loadClass(folderId, rk);

  if (!data.ok) {
    return (
      <Message title={text.errorTitle} help={text.errorHelp[data.kind]}
        href={previewPath(folderId, date, rk)} action={text.retry} />
    );
  }
  const session = data.sessions.find((s) => s.date === date);
  if (!session) {
    return <Message title={text.noSessionTitle} help={text.noSessionHelp} href={classHref} action={text.backToClass} />;
  }

  return (
    <main>
      <nav><a className="back" href={classHref}><span aria-hidden="true">← </span>{text.backToClass}</a></nav>
      <h1>{sessionName(date)}</h1>
      <p className="muted">{fullDate(date)} · {data.name}</p>
      {sessionSections(session.files).map((s) => (
        <section key={s.key} aria-labelledby={`s-${s.key}`}>
          <h2 id={`s-${s.key}`}>{s.title}</h2>
          <ul className="cards">
            {s.files.map((f) => <FileRow key={f.id} file={f} />)}
          </ul>
        </section>
      ))}
    </main>
  );
}
