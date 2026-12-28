import type { ReactNode } from 'react';

export const metadata = {
  title: 'Thư viện lớp IELTS',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
