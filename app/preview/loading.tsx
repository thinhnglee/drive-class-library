import { text } from '../../lib/text.ts';

export default function Loading() {
  return (
    <main className="message">
      <p role="status">{text.loading}</p>
    </main>
  );
}
