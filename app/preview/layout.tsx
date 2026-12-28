import type { ReactNode } from 'react';
import { requirePreview } from '../_student/gate.ts';
import Shell from '../_student/Shell.tsx';

export const dynamic = 'force-dynamic';

export default function PreviewLayout({ children }: { children: ReactNode }) {
  requirePreview();
  return <Shell>{children}</Shell>;
}
