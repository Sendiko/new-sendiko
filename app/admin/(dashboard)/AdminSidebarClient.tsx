'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_ITEMS = [
  { name: 'Overview', href: '/admin' },
  { name: 'Profile', href: '/admin/profile' },
  { name: 'Projects', href: '/admin/projects' },
  { name: 'Skills', href: '/admin/skills' },
  { name: 'Experience', href: '/admin/experiences' },
  { name: 'Education', href: '/admin/education' },
  { name: 'CV Maker', href: '/admin/cvs' },
  { name: 'Cover Letters', href: '/admin/cover-letters' },
  { name: 'Storage', href: '/admin/storage' },
  { name: 'Messages', href: '/admin/messages' },
];

export default function AdminSidebarClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      document.cookie = 'admin_session=; path=/; max-age=0; SameSite=Lax';
      window.location.href = '/admin/login';
    } catch (err) {
      console.error('Failed to log out:', err);
    }
  };

  const currentSection =
    NAV_ITEMS.find(
      (item) =>
        pathname === item.href ||
        (item.href !== '/admin' && pathname.startsWith(`${item.href}/`))
    )?.name || 'Studio Admin';

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)] flex flex-col md:flex-row">
      {/* Architectural Obsidian-Violet Sidebar */}
      <aside className="w-full md:w-64 bg-[#130B2E] text-white shrink-0 border-b md:border-b-0 md:border-r border-white/10 flex flex-col">
        {/* Sharp chromatic top structural rule */}
        <div className="grid grid-cols-12 h-1 shrink-0" aria-hidden="true">
          <div className="col-span-8 bg-[#4D2DB7]" />
          <div className="col-span-4 bg-[#E8B50D]" />
        </div>

        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between gap-4">
          <Link href="/admin" className="space-y-1 block">
            <div className="flex items-center gap-2.5">
              <span aria-hidden="true" className="w-3 h-3 bg-[#E8B50D] block shrink-0" />
              <span className="font-display font-bold tracking-[-0.03em] text-[1.125rem] text-white leading-none">
                Rizky Sendiko
              </span>
            </div>
            <p className="type-sm text-white/60 pl-[22px]">Studio CMS</p>
          </Link>

          <button
            type="button"
            onClick={() => setMobileNavOpen((prev) => !prev)}
            className="md:hidden px-3 py-1.5 border border-white/25 text-white type-sm font-medium cursor-pointer"
          >
            {mobileNavOpen ? 'Close' : 'Menu'}
          </button>
        </div>

        <div
          className={`${
            mobileNavOpen ? 'flex' : 'hidden'
          } md:flex flex-col flex-1 justify-between`}
        >
          <nav
            className="flex-1 py-4 px-3 space-y-1 overflow-y-auto"
            aria-label="Admin navigation"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== '/admin' && pathname.startsWith(`${item.href}/`));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileNavOpen(false)}
                  className={`flex items-center justify-between px-4 py-2.5 type-sm font-medium border-l-[3px] transition-[background-color,color,border-color] duration-200 ${
                    isActive
                      ? 'bg-[#4D2DB7] text-white border-l-[#E8B50D]'
                      : 'border-l-transparent text-white/75 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-white/10 space-y-2.5">
            <Link
              href="/"
              className="block text-center w-full py-2.5 bg-white/5 hover:bg-white/10 text-white type-sm font-medium border border-white/15 transition-colors duration-200"
            >
              ← View public site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full py-2.5 text-rose-200 hover:bg-rose-950/60 hover:text-white type-sm font-medium border border-rose-400/25 transition-colors duration-200 cursor-pointer"
            >
              Log out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-[var(--border-hairline)] px-6 sm:px-8 h-16 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <span
              aria-hidden="true"
              className="w-1.5 h-5 bg-[#4D2DB7] shrink-0 block"
            />
            <span className="font-display font-bold type-body text-[var(--ink-primary)] truncate">
              {currentSection}
            </span>
          </div>

          <Link
            href="/"
            className="type-sm font-medium text-[#4D2DB7] hover:text-[#24125E] transition-colors duration-200 whitespace-nowrap"
          >
            Live site →
          </Link>
        </header>

        <main className="p-6 sm:p-8 lg:p-10 flex-1">{children}</main>
      </div>
    </div>
  );
}
