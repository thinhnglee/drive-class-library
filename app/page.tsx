import { text } from '../lib/text.ts';

export default function Home() {
  return (
    <main>
      <h1>{text.appName}</h1>
      <p>{text.homeHelp}</p>
    </main>
  );
}
