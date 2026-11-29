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

      document.cookie = 'admin_session=authenticated; path=/; max-age=604800; SameSite=Lax';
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
    <div className="min-h-screen bg-[#0a0b0d] text-white flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#111318] p-8 rounded-lg border border-white/10 space-y-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Admin sign in
          </h1>
          <p className="text-sm text-slate-400">
            Enter your admin passcode to manage portfolio content.
          </p>
        </div>

        {error && (
          <div className="p-4 rounded-md bg-rose-950/50 border border-rose-500/30 text-rose-300 text-sm">
            {error}
          </div>
        )}

        {statusMsg && !error && (
          <div className="p-4 rounded-md bg-emerald-950/50 border border-emerald-500/30 text-emerald-300 text-sm">
            {statusMsg}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="adminPasscode" className="block text-sm font-medium text-slate-300">
              Passcode
            </label>
            <input
              id="adminPasscode"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-3 rounded-md bg-[#0a0b0d] border border-white/15 text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none text-sm font-mono transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-white hover:bg-slate-200 text-[#0a0b0d] font-medium text-sm rounded-md transition-colors disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <div className="pt-4 border-t border-white/10">
          <Link href="/" className="text-sm font-mono text-slate-400 hover:text-white transition-colors">
            ← Back to portfolio
          </Link>
        </div>
      </div>
    </div>
  );
}
