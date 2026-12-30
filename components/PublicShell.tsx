'use client';

import { usePathname } from 'next/navigation';
import Navbar from '@/components/Navbar';

interface PublicShellProps {
  children: React.ReactNode;
  footer: React.ReactNode;
}

export default function PublicShell({ children, footer }: PublicShellProps) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith('/admin');
  const isCvRoute = pathname === '/cv' || pathname.startsWith('/cv/');
  const isCoverLetterRoute =
    pathname === '/cover-letter' || pathname.startsWith('/cover-letter/');

  if (isAdmin || isCvRoute || isCoverLetterRoute) {
    return <main className="flex-1">{children}</main>;
  }

  return (
    <>
      <Navbar />
      <main className="flex-1">{children}</main>
      {footer}
    </>
  );
}
