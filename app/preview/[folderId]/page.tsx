import ClassScreen from '../../_student/ClassScreen.tsx';
import { requirePreview } from '../../_student/gate.ts';
import type { SearchParams } from '../../_student/load.ts';

export default async function PreviewClass({ params, searchParams }: {
  params: Promise<{ folderId: string }>;
  searchParams: SearchParams;
}) {
  requirePreview();
  const { folderId } = await params;
  return <ClassScreen base={`/preview/${folderId}`} folderId={folderId} searchParams={searchParams} />;
}
