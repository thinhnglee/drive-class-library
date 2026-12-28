import type { ReactNode } from 'react';
import { config } from '../lib/config.ts';
import { text } from '../lib/text.ts';

export const metadata = {
  title: text.appName,
  description: config.description || undefined,
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={config.language}>
      <body>{children}</body>
    </html>
  );
}
