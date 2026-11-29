'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function AdminSidebarClient({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      document.cookie = 'admin_session=; path=/; max-age=0; SameSite=Lax';
      window.location.href = '/admin/login';
    } catch (err) {
      console.error('Failed to log out:', err);
    }
  };

  const navItems = [
    { name: 'Overview', href: '/admin' },
    { name: 'Profile', href: '/admin/profile' },
    { name: 'Projects', href: '/admin/projects' },
    { name: 'Skills', href: '/admin/skills' },
    { name: 'Experience', href: '/admin/experiences' },
    { name: 'Education', href: '/admin/education' },
    { name: 'Storage', href: '/admin/storage' },
    { name: 'Messages', href: '/admin/messages' },
  ];

  return (
    <div className="min-h-screen bg-[#0a0b0d] text-[#f4f5f7] flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-[#111318] text-white shrink-0 border-b md:border-b-0 md:border-r border-white/10 flex flex-col">
        <div className="p-6 border-b border-white/10">
          <h2 className="font-semibold text-base tracking-tight text-white">
            Portfolio Admin
          </h2>
          <p className="text-xs font-mono text-slate-400 mt-1">Content manager</p>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`block px-3 py-2 rounded-md text-sm transition-colors ${
                  isActive
                    ? 'bg-white text-[#0a0b0d] font-medium'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <Link
            href="/"
            className="block text-center w-full py-2 bg-[#0a0b0d] hover:bg-white/5 text-slate-200 rounded-md text-sm transition-colors border border-white/10"
          >
            ← View site
          </Link>
          <button
            onClick={handleLogout}
            className="w-full py-2 bg-rose-950/50 hover:bg-rose-900/70 text-rose-300 rounded-md text-sm transition-colors border border-rose-500/30 cursor-pointer"
          >
            Log out
          </button>
        </div>
      </aside>

      {/* Main Admin Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#0a0b0d]">
        <header className="bg-[#0a0b0d] border-b border-white/10 px-6 py-4 flex items-center justify-between sticky top-0 z-20">
          <h1 className="font-semibold text-lg text-white">
            {navItems.find((i) => i.href === pathname)?.name || 'Admin'}
          </h1>
          <span className="text-xs font-mono text-slate-400">Signed in</span>
        </header>

        <main className="p-6 sm:p-8 flex-1">{children}</main>
      </div>
    </div>
  );
}
