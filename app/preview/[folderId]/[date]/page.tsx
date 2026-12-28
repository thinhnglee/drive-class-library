import { requirePreview } from '../../../_student/gate.ts';
import type { SearchParams } from '../../../_student/load.ts';
import SessionScreen, { sessionTitle } from '../../../_student/SessionScreen.tsx';

type Params = Promise<{ folderId: string; date: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  return { title: sessionTitle((await params).date) };
}

export default async function PreviewSession({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  requirePreview();
  const { folderId, date } = await params;
  return <SessionScreen base={`/preview/${folderId}`} folderId={folderId} date={date} searchParams={searchParams} />;
}
