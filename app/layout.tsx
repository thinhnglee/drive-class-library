import type { ReactNode } from 'react';
import { text } from '../lib/text.ts';

export const metadata = {
  title: text.appName,
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
