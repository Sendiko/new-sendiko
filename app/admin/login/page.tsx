'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function AdminLoginPage() {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setStatusMsg('Checking passcode...');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      document.cookie =
        'admin_session=authenticated; path=/; max-age=604800; SameSite=Lax';
      setStatusMsg('Signed in. Redirecting...');

      setTimeout(() => {
        window.location.href = '/admin?auth=' + Date.now();
      }, 600);
    } catch (err: unknown) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'Login failed');
      setStatusMsg('');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative bg-gradient-to-br from-[#4D2DB7] via-[#341A8C] to-[#130B2E] flex items-center justify-center p-5 sm:p-8">
      <div
        aria-hidden="true"
        className="absolute inset-0 architectural-grid pointer-events-none"
      />

      <div className="relative w-full max-w-md bg-white border border-white/20 border-t-[4px] border-t-[#E8B50D] p-8 sm:p-10 space-y-7 hero-reveal">
        <div className="space-y-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-[var(--ink-primary)]"
          >
            <span aria-hidden="true" className="w-3 h-3 bg-[#E8B50D] block" />
            <span className="font-display font-bold tracking-[-0.03em] text-[1.125rem]">
              Rizky Sendiko
            </span>
          </Link>

          <div className="space-y-1.5">
            <h1 className="type-heading text-[var(--ink-primary)]">Studio sign in</h1>
            <p className="type-sm text-[var(--ink-muted)]">
              Enter your passcode to manage portfolio projects, profile, and media.
            </p>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-rose-50 border-l-[3px] border-l-rose-700 text-rose-950 type-sm">
            {error}
          </div>
        )}

        {statusMsg && !error && (
          <div className="p-4 bg-[#F3F0FC] border-l-[3px] border-l-[#4D2DB7] text-[var(--ink-primary)] type-sm">
            {statusMsg}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div className="space-y-2">
            <label
              htmlFor="adminPasscode"
              className="block type-sm font-medium text-[var(--ink-primary)]"
            >
              Passcode
            </label>
            <input
              id="adminPasscode"
              type="password"
              required
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter passcode"
              className="w-full px-4 py-3 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/70 focus:border-[#4D2DB7] focus:bg-white focus:outline-none type-body transition-colors duration-200"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-[#4D2DB7] hover:bg-[#3A2093] text-white font-semibold type-body transition-colors duration-200 disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <div className="pt-5 border-t border-[var(--border-hairline)]">
          <Link
            href="/"
            className="type-sm font-medium text-[var(--ink-muted)] hover:text-[#4D2DB7] transition-colors duration-200"
          >
            ← Back to portfolio
          </Link>
        </div>
      </div>
    </div>
  );
}
