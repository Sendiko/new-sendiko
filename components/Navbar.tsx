'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_ITEMS = [
  { name: 'Home', href: '/' },
  { name: 'Projects', href: '/projects' },
  { name: 'Skills & experience', href: '/skills' },
  { name: 'CV', href: '/cv' },
  { name: 'Contact', href: '/contact' },
];

export default function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Pages with a full-bleed dark/chromatic hero bleeding behind the navbar at y = 0
  const hasChromaticHero =
    pathname === '/' || (pathname.startsWith('/projects/') && pathname !== '/projects');

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 28);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const overHero = hasChromaticHero && !scrolled && !mobileOpen;

  return (
    <header
      className={`${
        hasChromaticHero ? 'fixed top-0 left-0 right-0' : 'sticky top-0'
      } z-50 transition-[background-color,border-color,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        overHero
          ? 'bg-transparent border-b border-transparent text-white'
          : 'bg-white/95 backdrop-blur-md border-b border-[var(--border-hairline)] text-[var(--ink-primary)]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 h-18 flex items-center justify-between gap-6">
        <Link
          href="/"
          className="flex items-center gap-3 group shrink-0"
          aria-label="Rizky Sendiko home"
        >
          <span
            aria-hidden="true"
            className="w-3.5 h-3.5 bg-[#E8B50D] block shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110"
          />
          <span className="font-display font-bold tracking-[-0.03em] text-[1.25rem] leading-none">
            Rizky Sendiko
          </span>
        </Link>

        {/* Desktop single-line navigation */}
        <nav className="hidden md:flex items-center gap-8" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== '/' && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative py-2 type-sm font-medium whitespace-nowrap transition-colors duration-200 ${
                  overHero
                    ? isActive
                      ? 'text-white'
                      : 'text-white/80 hover:text-white'
                    : isActive
                      ? 'text-[#4D2DB7]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {item.name}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 bottom-0 h-[2px] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] origin-left ${
                    overHero ? 'bg-[#E8B50D]' : 'bg-[#4D2DB7]'
                  } ${isActive ? 'scale-x-100' : 'scale-x-0'}`}
                />
              </Link>
            );
          })}
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className={`md:hidden px-3 py-2 type-sm font-medium border transition-colors duration-200 cursor-pointer ${
            overHero
              ? 'border-white/30 text-white hover:border-white'
              : 'border-[var(--border-hairline)] text-[var(--ink-primary)] hover:border-[#4D2DB7]'
          }`}
        >
          {mobileOpen ? 'Close' : 'Menu'}
        </button>
      </div>

      {/* Sharp-edged mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden bg-white border-t border-[var(--border-hairline)] px-5 py-4"
        >
          <div className="flex flex-col divide-y divide-[var(--border-hairline)]">
            {NAV_ITEMS.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== '/' && pathname.startsWith(item.href));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`py-3.5 type-body font-medium flex items-center justify-between transition-colors duration-200 ${
                    isActive ? 'text-[#4D2DB7]' : 'text-[var(--ink-primary)]'
                  }`}
                >
                  <span>{item.name}</span>
                  {isActive && (
                    <span aria-hidden="true" className="w-2.5 h-2.5 bg-[#E8B50D]" />
                  )}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
