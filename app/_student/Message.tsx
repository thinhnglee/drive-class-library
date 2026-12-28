import Header from './Header.tsx';

// Full-page message for empty and error states.
export default function Message({ name, title, help, href, action }: {
  name?: string;
  title: string;
  help: string;
  href?: string;
  action?: string;
}) {
  return (
    <>
      <Header name={name} />
      <main className="message">
        <h1>{title}</h1>
        <p>{help}</p>
        {href && <a className="button primary" href={href}>{action}</a>}
      </main>
    </>
  );
}
