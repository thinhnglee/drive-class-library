import { config } from '../../lib/config.ts';
import { text } from '../../lib/text.ts';

// Product name, and the class name where it is known. The class name is the page heading
// on the class page only.
export default function Header({ name, heading = false }: { name?: string; heading?: boolean }) {
  const Name = heading ? 'h1' : 'p';
  return (
    <header className="top">
      <div className="top-inner">
        {config.logo ? (
          <img className="logo" src={config.logo} alt="" width="40" height="40" referrerPolicy="no-referrer" />
        ) : (
          <svg className="logo" viewBox="0 0 40 40" width="40" height="40" aria-hidden="true" focusable="false">
            <rect width="40" height="40" rx="10" fill="currentColor" />
            <path d="M20 14c-3-2-6-3-10-3v15c4 0 7 1 10 3 3-2 6-3 10-3V11c-4 0-7 1-10 3zm0 0v15"
              fill="none" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
          </svg>
        )}
        <div>
          <p className={name ? 'product' : 'class-name'}>{text.appName}</p>
          {name && <Name className="class-name">{name}</Name>}
        </div>
      </div>
    </header>
  );
}
