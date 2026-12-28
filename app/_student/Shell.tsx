import type { ReactNode } from 'react';
import './student.css';

export default function Shell({ children }: { children: ReactNode }) {
  return <div className="library">{children}</div>;
}
