import { text } from '../../lib/text.ts';
import Header from '../_student/Header.tsx';

export default function Loading() {
  return (
    <>
      <Header />
      <main className="message">
        <p role="status">{text.loading}</p>
      </main>
    </>
  );
}
