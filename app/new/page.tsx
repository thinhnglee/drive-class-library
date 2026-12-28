import { notFound } from 'next/navigation';
import { text } from '../../lib/text.ts';
import Shell from '../_student/Shell.tsx';
import MakerForm from './MakerForm.tsx';

export const dynamic = 'force-dynamic';
export const metadata = { title: `${text.maker.title} · ${text.appName}` };

export default function NewLinkPage() {
  if (!process.env.TEACHER_PIN) notFound();
  return (
    <Shell>
      <main>
        <h1>{text.maker.title}</h1>
        <p>{text.maker.help}</p>
        <MakerForm />
      </main>
    </Shell>
  );
}
