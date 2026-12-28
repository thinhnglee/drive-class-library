import type { ReactNode } from 'react';
import { requireSigned } from '../../../_student/gate.ts';
import Shell from '../../../_student/Shell.tsx';

export const dynamic = 'force-dynamic';

export default async function SignedLayout({ children, params }: {
  children: ReactNode;
  params: Promise<{ folderId: string; sig: string }>;
}) {
  const { folderId, sig } = await params;
  requireSigned(folderId, sig);
  return <Shell>{children}</Shell>;
}
