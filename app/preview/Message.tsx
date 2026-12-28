// Full-page message for empty and error states.
export default function Message({ title, help, href, action }: {
  title: string;
  help: string;
  href?: string;
  action?: string;
}) {
  return (
    <main className="message">
      <h1>{title}</h1>
      <p>{help}</p>
      {href && <a className="button primary" href={href}>{action}</a>}
    </main>
  );
}
