import { requireSigned } from '../../../../_student/gate.ts';
import type { SearchParams } from '../../../../_student/load.ts';
import SessionScreen, { sessionTitle } from '../../../../_student/SessionScreen.tsx';

type Params = Promise<{ folderId: string; sig: string; date: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  return { title: sessionTitle((await params).date) };
}

export default async function SignedSession({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const { folderId, sig, date } = await params;
  requireSigned(folderId, sig);
  return <SessionScreen base={`/class/${folderId}/${sig}`} folderId={folderId} date={date} searchParams={searchParams} />;
}
