import ClassScreen from '../../../_student/ClassScreen.tsx';
import { requireSigned } from '../../../_student/gate.ts';
import type { SearchParams } from '../../../_student/load.ts';

export default async function SignedClass({ params, searchParams }: {
  params: Promise<{ folderId: string; sig: string }>;
  searchParams: SearchParams;
}) {
  const { folderId, sig } = await params;
  requireSigned(folderId, sig);
  return <ClassScreen base={`/class/${folderId}/${sig}`} folderId={folderId} searchParams={searchParams} />;
}
