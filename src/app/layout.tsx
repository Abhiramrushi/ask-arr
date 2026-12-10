import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = { title: 'Ask ARR — Portfolio Intelligence', description: 'A conversational interface for verified portfolio facts and open exploration.' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
