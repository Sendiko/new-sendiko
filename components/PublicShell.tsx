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

  if (isAdmin) {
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
