import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Providers from './providers';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'Kanban Board - TheATeam',
  description:
    'A beautiful Kanban board with Google Sheets as the database. Manage tasks, people, and projects with ease.',
  icons: {
    icon: '/logo.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-[radial-gradient(ellipse_at_top,_#1e1b4b_0%,_#0f172a_40%,_#020617_100%)] text-white antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
