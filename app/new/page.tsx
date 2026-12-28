import { notFound } from 'next/navigation';
import { usablePin } from '../../lib/sign.ts';
import { text } from '../../lib/text.ts';
import Header from '../_student/Header.tsx';
import Shell from '../_student/Shell.tsx';
import MakerForm from './MakerForm.tsx';

export const dynamic = 'force-dynamic';
export const metadata = { title: `${text.maker.title} · ${text.appName}` };

export default function NewLinkPage() {
  if (!process.env.TEACHER_PIN) notFound();
  return (
    <Shell>
      <Header />
      <main>
        <h1>{text.maker.title}</h1>
        {usablePin(process.env.TEACHER_PIN) ? (
          <>
            <p>{text.maker.help}</p>
            <MakerForm />
          </>
        ) : (
          <p className="notice warning">{text.maker.shortPin}</p>
        )}
      </main>
    </Shell>
  );
}
