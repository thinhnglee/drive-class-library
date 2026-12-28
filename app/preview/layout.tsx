import type { ReactNode } from 'react';
import { requirePreview } from './load.ts';
import './preview.css';

export const dynamic = 'force-dynamic';

export default function PreviewLayout({ children }: { children: ReactNode }) {
  // Here, above loading.tsx, so a switched-off route answers with a real 404 status.
  requirePreview();
  return <div className="library">{children}</div>;
}
