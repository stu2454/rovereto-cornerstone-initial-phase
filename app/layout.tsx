import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Rovereto — Stage 1 Works Schedule',
  description: '38 Myrtle Street, Dorrigo — Cornerstone Construction Works Schedule',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
