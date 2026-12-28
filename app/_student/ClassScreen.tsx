import { config } from '../../lib/config.ts';
import { text } from '../../lib/text.ts';
import { fullDate, kindSummary, pagePath, sessionName } from '../../lib/view.ts';
import Header from './Header.tsx';
import { loadClass, resourceKeyFrom, type SearchParams } from './load.ts';
import Message from './Message.tsx';
import SessionBrowser from './SessionBrowser.tsx';

// `base` is this class page's own path. The caller checks access first.
export default async function ClassScreen({ base, folderId, searchParams }: {
  base: string;
  folderId: string;
  searchParams: SearchParams;
}) {
  const rk = await resourceKeyFrom(searchParams);
  const self = pagePath(base, undefined, rk);
  const data = await loadClass(folderId, rk);

  if (!data.ok) {
    return <Message title={text.errorTitle} help={text.errorHelp[data.kind]} href={self} action={text.retry} />;
  }
  const latest = data.sessions[0];
  if (!latest) {
    return (
      <Message name={data.name} title={text.emptyTitle} help={text.emptyHelp} href={self} action={text.retry} />
    );
  }

  // Only what the filter needs goes to the browser.
  const sessions = data.sessions.map((s) => ({
    date: s.date,
    title: s.title,
    href: pagePath(base, s.date, rk),
    files: s.files.map(({ id, name, kind, skill }) => ({ id, name, kind, skill })),
  }));

  return (
    <>
      <Header name={data.name} heading />
      <main>
        {config.features.latest && (
          <section className="latest" aria-labelledby="latest">
            <h2 id="latest">{text.latest}</h2>
            <p className="latest-name">{sessionName(latest.date)}</p>
            <p className="muted">{fullDate(latest.date)}</p>
            <p className="summary">{kindSummary(latest.files)}</p>
            {latest.title && <p className="name">{latest.title}</p>}
            <a className="button primary" href={sessions[0].href}>{text.openSession}</a>
          </section>
        )}
        <SessionBrowser sessions={sessions} />
      </main>
    </>
  );
}
