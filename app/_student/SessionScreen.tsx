import { config } from '../../lib/config.ts';
import { downloadUrl, viewUrl } from '../../lib/drive.ts';
import type { LibraryFile } from '../../lib/parse.ts';
import { text } from '../../lib/text.ts';
import { fileSize, fullDate, isIsoDate, kindSummary, pagePath, sessionName, sessionSections } from '../../lib/view.ts';
import Header from './Header.tsx';
import { loadClass, resourceKeyFrom, type SearchParams } from './load.ts';
import Message from './Message.tsx';

export function sessionTitle(date: string): string {
  return isIsoDate(date) ? `${sessionName(date)} · ${text.appName}` : text.appName;
}

function FileRow({ file }: { file: LibraryFile }) {
  const open = file.kind === 'audio' ? text.listen : text.view;
  const download = config.features.download && downloadUrl(file);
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

// `base` is the path of the class page. The caller checks access first.
export default async function SessionScreen({ base, folderId, date, searchParams }: {
  base: string;
  folderId: string;
  date: string;
  searchParams: SearchParams;
}) {
  const rk = await resourceKeyFrom(searchParams);
  const classHref = pagePath(base, undefined, rk);
  const data = await loadClass(folderId, rk);

  if (!data.ok) {
    return (
      <Message title={text.errorTitle} help={text.errorHelp[data.kind]}
        href={pagePath(base, date, rk)} action={text.retry} />
    );
  }
  const session = data.sessions.find((s) => s.date === date);
  if (!session) {
    return (
      <Message name={data.name} title={text.noSessionTitle} help={text.noSessionHelp}
        href={classHref} action={text.backToClass} />
    );
  }

  return (
    <>
      <Header name={data.name} />
      <main>
        <nav><a className="back" href={classHref}><span aria-hidden="true">← </span>{text.backToClass}</a></nav>
        <h1>{sessionName(date)}</h1>
        <p className="muted">{fullDate(date)}</p>
        <p className="summary">{kindSummary(session.files)}</p>
        {sessionSections(session.files).map((s) => (
          <section key={s.key} aria-labelledby={`s-${s.key}`}>
            <h2 id={`s-${s.key}`}>{s.title}</h2>
            <ul className="cards">
              {s.files.map((f) => <FileRow key={f.id} file={f} />)}
            </ul>
          </section>
        ))}
      </main>
    </>
  );
}
