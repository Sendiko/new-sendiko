'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const SIDEBAR_STORAGE_KEY = 'admin_sidebar_collapsed';

type NavIconName =
  | 'overview'
  | 'profile'
  | 'projects'
  | 'skills'
  | 'experience'
  | 'education'
  | 'cvs'
  | 'cover-letters'
  | 'storage'
  | 'messages';

const NAV_ITEMS: { name: string; href: string; icon: NavIconName }[] = [
  { name: 'Overview', href: '/admin', icon: 'overview' },
  { name: 'Profile', href: '/admin/profile', icon: 'profile' },
  { name: 'Projects', href: '/admin/projects', icon: 'projects' },
  { name: 'Skills', href: '/admin/skills', icon: 'skills' },
  { name: 'Experience', href: '/admin/experiences', icon: 'experience' },
  { name: 'Education', href: '/admin/education', icon: 'education' },
  { name: 'CV Maker', href: '/admin/cvs', icon: 'cvs' },
  { name: 'Cover Letters', href: '/admin/cover-letters', icon: 'cover-letters' },
  { name: 'Storage', href: '/admin/storage', icon: 'storage' },
  { name: 'Messages', href: '/admin/messages', icon: 'messages' },
];

function NavIcon({ name }: { name: NavIconName }) {
  const props = {
    className: 'w-[18px] h-[18px] shrink-0',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'square' as const,
    strokeLinejoin: 'miter' as const,
    'aria-hidden': true,
  };

  switch (name) {
    case 'overview':
      return (
        <svg {...props}>
          <rect x="3" y="3" width="7" height="7" />
          <rect x="14" y="3" width="7" height="7" />
          <rect x="3" y="14" width="7" height="7" />
          <rect x="14" y="14" width="7" height="7" />
        </svg>
      );
    case 'profile':
      return (
        <svg {...props}>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20c0-4 3.6-6 8-6s8 2 8 6" />
        </svg>
      );
    case 'projects':
      return (
        <svg {...props}>
          <path d="M3 7h7l2 2h9v10H3V7z" />
        </svg>
      );
    case 'skills':
      return (
        <svg {...props}>
          <path d="M12 3l9 5-9 5-9-5 9-5z" />
          <path d="M3 13l9 5 9-5" />
        </svg>
      );
    case 'experience':
      return (
        <svg {...props}>
          <rect x="3" y="7" width="18" height="13" />
          <path d="M9 7V4h6v3" />
          <path d="M3 12h18" />
        </svg>
      );
    case 'education':
      return (
        <svg {...props}>
          <path d="M2 10l10-5 10 5-10 5-10-5z" />
          <path d="M6 12v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5" />
        </svg>
      );
    case 'cvs':
      return (
        <svg {...props}>
          <path d="M6 3h9l4 4v14H6V3z" />
          <path d="M14 3v5h5" />
          <path d="M9 13h7M9 17h5" />
        </svg>
      );
    case 'cover-letters':
      return (
        <svg {...props}>
          <rect x="3" y="5" width="18" height="14" />
          <path d="M3 7l9 6 9-6" />
        </svg>
      );
    case 'storage':
      return (
        <svg {...props}>
          <rect x="3" y="4" width="18" height="6" />
          <rect x="3" y="14" width="18" height="6" />
          <path d="M7 7h2M7 17h2" />
        </svg>
      );
    case 'messages':
      return (
        <svg {...props}>
          <path d="M4 5h16v11H9l-5 4V5z" />
        </svg>
      );
  }
}

export default function AdminSidebarClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
      if (saved === 'true') {
        setCollapsed(true);
      }
    } catch {
      // Ignore storage access errors (e.g. privacy mode)
    }
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage access errors
      }
      return next;
    });
  };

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
      <aside
        className={`w-full ${
          collapsed ? 'md:w-16' : 'md:w-64'
        } bg-[#130B2E] text-white shrink-0 border-b md:border-b-0 md:border-r border-white/10 flex flex-col md:sticky md:top-0 md:h-screen transition-[width] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]`}
      >
        {/* Sharp chromatic top structural rule */}
        <div className="grid grid-cols-12 h-1 shrink-0" aria-hidden="true">
          <div className="col-span-8 bg-[#4D2DB7]" />
          <div className="col-span-4 bg-[#E8B50D]" />
        </div>

        <div
          className={`${
            collapsed ? 'md:px-0 md:justify-center' : 'px-6 justify-between'
          } px-6 py-5 border-b border-white/10 flex items-center gap-4`}
        >
          <Link
            href="/admin"
            title={collapsed ? 'Rizky Sendiko — Studio CMS' : undefined}
            className={`space-y-1 block ${collapsed ? 'md:space-y-0' : ''}`}
          >
            <div className="flex items-center gap-2.5">
              <span aria-hidden="true" className="w-3 h-3 bg-[#E8B50D] block shrink-0" />
              <span
                className={`font-display font-bold tracking-[-0.03em] text-[1.125rem] text-white leading-none whitespace-nowrap ${
                  collapsed ? 'md:hidden' : ''
                }`}
              >
                Rizky Sendiko
              </span>
            </div>
            <p
              className={`type-sm text-white/60 pl-[22px] whitespace-nowrap ${
                collapsed ? 'md:hidden' : ''
              }`}
            >
              Studio CMS
            </p>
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
          } md:flex flex-col flex-1 min-h-0 justify-between`}
        >
          <nav
            className={`flex-1 py-4 ${
              collapsed ? 'px-3 md:px-0' : 'px-3'
            } space-y-1 overflow-y-auto`}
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
                  title={collapsed ? item.name : undefined}
                  aria-label={collapsed ? item.name : undefined}
                  className={`flex items-center ${
                    collapsed ? 'gap-3 md:justify-center md:px-0 px-4' : 'gap-3 px-4'
                  } py-2.5 type-sm font-medium border-l-[3px] transition-[background-color,color,border-color] duration-200 ${
                    isActive
                      ? 'bg-[#4D2DB7] text-white border-l-[#E8B50D]'
                      : 'border-l-transparent text-white/75 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <NavIcon name={item.icon} />
                  <span className={`whitespace-nowrap ${collapsed ? 'md:hidden' : ''}`}>
                    {item.name}
                  </span>
                </Link>
              );
            })}
          </nav>

          <div
            className={`${
              collapsed ? 'p-4 md:p-2' : 'p-4'
            } border-t border-white/10 space-y-2.5`}
          >
            <Link
              href="/"
              title={collapsed ? 'View public site' : undefined}
              aria-label={collapsed ? 'View public site' : undefined}
              className={`flex items-center justify-center gap-2 w-full py-2.5 bg-white/5 hover:bg-white/10 text-white type-sm font-medium border border-white/15 transition-colors duration-200 whitespace-nowrap ${
                collapsed ? 'md:px-0' : 'px-3'
              }`}
            >
              <svg
                className="w-4 h-4 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="square"
                strokeLinejoin="miter"
                aria-hidden="true"
              >
                <path d="M19 12H5M11 6l-6 6 6 6" />
              </svg>
              <span className={collapsed ? 'md:hidden' : ''}>View public site</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              title={collapsed ? 'Log out' : undefined}
              aria-label={collapsed ? 'Log out' : undefined}
              className={`flex items-center justify-center gap-2 w-full py-2.5 text-rose-200 hover:bg-rose-950/60 hover:text-white type-sm font-medium border border-rose-400/25 transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                collapsed ? 'md:px-0' : 'px-3'
              }`}
            >
              <svg
                className="w-4 h-4 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="square"
                strokeLinejoin="miter"
                aria-hidden="true"
              >
                <path d="M15 4h4v16h-4" />
                <path d="M10 8l-4 4 4 4" />
                <path d="M6 12h10" />
              </svg>
              <span className={collapsed ? 'md:hidden' : ''}>Log out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-[var(--border-hairline)] px-4 sm:px-8 h-16 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!collapsed}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden md:inline-flex items-center justify-center w-9 h-9 border border-[var(--border-hairline)] text-[var(--ink-muted)] hover:text-[#4D2DB7] hover:border-[#4D2DB7] hover:bg-[#F3F0FC] transition-colors duration-200 cursor-pointer shrink-0"
            >
              <svg
                className="w-[18px] h-[18px]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="square"
                strokeLinejoin="miter"
                aria-hidden="true"
              >
                <rect x="3" y="4" width="18" height="16" />
                <path d="M9 4v16" />
                {collapsed ? (
                  <path d="M13 9l3 3-3 3" />
                ) : (
                  <path d="M16 9l-3 3 3 3" />
                )}
              </svg>
            </button>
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
