'use client';

import { useActionState, useRef, useState } from 'react';
import { text } from '../../lib/text.ts';
import { makeLink } from './actions.ts';

const t = text.maker;

function LinkBox({ path }: { path: string }) {
  const box = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');
  const url = typeof window === 'undefined' ? path : window.location.origin + path;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setMessage(t.copied);
    } catch {
      box.current?.select();
      setMessage(t.copyFailed);
    }
  }

  return (
    <div className="panel">
      <label htmlFor="link">{t.linkLabel}</label>
      <input id="link" ref={box} readOnly value={url} onFocus={(e) => e.target.select()} />
      <button type="button" className="button primary" onClick={copy}>{t.copy}</button>
      <p role="status">{message}</p>
      <div className="info">
        <p className="strong">{t.keepLinkTitle}</p>
        {t.keepLink.map((line) => <p key={line}>{line}</p>)}
      </div>
    </div>
  );
}

export default function MakerForm() {
  const [result, action, pending] = useActionState(makeLink, null);
  // Kept here so the fields survive the reset after each submit. The PIN stays in memory only.
  const [folder, setFolder] = useState('');
  const [root, setRoot] = useState('');
  const [pin, setPin] = useState('');

  return (
    <>
      <form className="panel" action={action}>
        <label htmlFor="class">{t.classLabel}</label>
        <input id="class" name="class" required autoComplete="off" value={folder}
          onChange={(e) => setFolder(e.target.value)} />

        <label htmlFor="root">{t.rootLabel}</label>
        <input id="root" name="root" autoComplete="off" aria-describedby="root-help" value={root}
          onChange={(e) => setRoot(e.target.value)} />
        <p className="muted" id="root-help">{t.rootHelp}</p>

        <label htmlFor="pin">{t.pinLabel}</label>
        <input id="pin" name="pin" type="password" required autoComplete="off" value={pin}
          onChange={(e) => setPin(e.target.value)} />

        <button type="submit" className="button primary" disabled={pending}>
          {pending ? t.checking : t.submit}
        </button>
      </form>

      <div role="status">
        {!pending && result?.problem && <p className="notice warning">{t[result.problem]}</p>}
        {!pending && result && !result.problem && (
          <>
            {result.root && (
              <p className={result.root === 'locked' ? 'notice' : 'notice warning'}>{t.root[result.root]}</p>
            )}
            {result.folder.status === 'ok' ? (
              <p className="notice">
                <span className="strong name">{result.folder.name}</span> · {text.fileCount(result.folder.fileCount)}
              </p>
            ) : (
              <p className="notice warning">{t.classProblem[result.folder.status]}</p>
            )}
          </>
        )}
      </div>
      {!pending && result && !result.problem && result.path && <LinkBox key={result.path} path={result.path} />}
    </>
  );
}
