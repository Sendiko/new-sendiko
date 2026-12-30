'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { CvRecord, CvVisibilityValue } from '@/lib/cv';
import { sanitizeSlug } from '@/lib/cv';

const VISIBILITY_BADGES: Record<
  CvVisibilityValue,
  { label: string; className: string }
> = {
  PUBLIC: {
    label: 'Public',
    className: 'bg-[#F3F0FC] text-[#4D2DB7] border border-[#4D2DB7]/30',
  },
  UNLISTED: {
    label: 'Unlisted',
    className: 'bg-[var(--bg-surface-muted)] text-[var(--ink-primary)] border border-[var(--border-hairline)]',
  },
  DRAFT: {
    label: 'Draft',
    className: 'bg-amber-50 text-amber-900 border border-amber-300',
  },
};

export default function AdminCvsPage() {
  const router = useRouter();
  const [cvs, setCvs] = useState<CvRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [visibility, setVisibility] = useState<CvVisibilityValue>('DRAFT');
  const [isDefault, setIsDefault] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchCvs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/cvs');
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to fetch CVs');
      }
      setCvs(json.data || []);
    } catch (err) {
      console.error('Failed to fetch CVs:', err);
      setError(err instanceof Error ? err.message : 'Failed to load CVs');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCvs();
  }, [fetchCvs]);

  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (!slugTouched) {
      setSlug(sanitizeSlug(value));
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setFormError(null);

    try {
      const res = await fetch('/api/cvs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          slug: sanitizeSlug(slug || title),
          visibility,
          isDefault,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to create CV');
      }
      router.push(`/admin/cvs/${json.data.id}`);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to create CV');
      setCreating(false);
    }
  };

  const handleSetDefault = async (cv: CvRecord) => {
    setBusyId(cv.id);
    try {
      const res = await fetch(`/api/cvs/${cv.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isDefault: true }),
      });
      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || 'Failed to set default CV');
      }
      await fetchCvs();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update default');
    } finally {
      setBusyId(null);
    }
  };

  const handleDuplicate = async (cv: CvRecord) => {
    setBusyId(cv.id);
    try {
      const res = await fetch(`/api/cvs/${cv.id}/duplicate`, {
        method: 'POST',
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to duplicate CV');
      }
      await fetchCvs();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to duplicate CV');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (cv: CvRecord) => {
    if (!confirm(`Delete "${cv.title}"? This action cannot be undone.`)) return;
    setBusyId(cv.id);
    try {
      const res = await fetch(`/api/cvs/${cv.id}`, { method: 'DELETE' });
      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || 'Failed to delete CV');
      }
      await fetchCvs();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete CV');
    } finally {
      setBusyId(null);
    }
  };

  const handleCopyUrl = async (cv: CvRecord) => {
    try {
      const url = `${window.location.origin}/cv/${cv.slug}`;
      await navigator.clipboard.writeText(url);
      setCopiedId(cv.id);
      setTimeout(() => setCopiedId((prev) => (prev === cv.id ? null : prev)), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const inputClass =
    'w-full px-4 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/70 type-body focus:border-[#4D2DB7] focus:bg-white focus:outline-none transition-colors duration-200';

  return (
    <div className="space-y-8 max-w-6xl hero-reveal">
      <div className="flex flex-wrap justify-between items-end gap-4 pb-6 border-b border-[var(--border-hairline)]">
        <div className="space-y-1.5">
          <h1 className="type-heading text-[var(--ink-primary)]">CV Maker</h1>
          <p className="type-body text-[var(--ink-muted)] max-w-[62ch]">
            Create standalone, ATS-friendly CVs tailored to specific roles. Publish
            one as your default <code className="text-[var(--ink-primary)]">/cv</code>{' '}
            or share direct links at{' '}
            <code className="text-[var(--ink-primary)]">/cv/[slug]</code>.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/cv"
            target="_blank"
            className="px-4 py-3 border border-[var(--border-hairline)] hover:border-[#4D2DB7] bg-white text-[var(--ink-primary)] hover:text-[#4D2DB7] font-medium type-sm transition-colors duration-200"
          >
            Open /cv ↗
          </Link>
          <button
            type="button"
            onClick={() => {
              setShowCreate((prev) => !prev);
              setFormError(null);
            }}
            className="px-6 py-3 bg-[#4D2DB7] hover:bg-[#3A2093] text-white font-semibold type-sm transition-colors duration-200 cursor-pointer"
          >
            {showCreate ? 'Close' : '+ New CV'}
          </button>
        </div>
      </div>

      {error ? (
        <div className="p-4 bg-rose-50 border-l-[3px] border-l-rose-700 text-rose-950 type-sm flex items-center justify-between gap-4">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="font-semibold text-rose-800 hover:text-rose-950 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {showCreate ? (
        <form
          onSubmit={handleCreate}
          className="bg-white border border-[var(--border-hairline)] border-t-[3px] border-t-[#4D2DB7] p-6 sm:p-8 space-y-6"
        >
          <div className="flex justify-between items-center border-b border-[var(--border-hairline)] pb-4">
            <h2 className="font-display font-bold type-body text-[var(--ink-primary)]">
              Create new CV
            </h2>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="type-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              Cancel
            </button>
          </div>

          {formError ? (
            <div className="p-4 bg-rose-50 border-l-[3px] border-l-rose-700 text-rose-950 type-sm">
              {formError}
            </div>
          ) : null}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label className="block type-sm font-medium text-[var(--ink-primary)]">
                CV Title (internal label)
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g. Senior Android Engineer (2026)"
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <label className="block type-sm font-medium text-[var(--ink-primary)]">
                URL Slug
              </label>
              <div className="flex items-stretch">
                <span className="px-3 py-2.5 bg-[var(--bg-surface-muted)] border border-r-0 border-[var(--border-hairline)] type-sm text-[var(--ink-muted)] flex items-center">
                  /cv/
                </span>
                <input
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(sanitizeSlug(e.target.value));
                  }}
                  placeholder="senior-android-engineer"
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center">
            <div className="space-y-2">
              <label className="block type-sm font-medium text-[var(--ink-primary)]">
                Visibility
              </label>
              <select
                value={visibility}
                onChange={(e) => setVisibility(e.target.value as CvVisibilityValue)}
                className={inputClass}
              >
                <option value="DRAFT">Draft (admin preview only)</option>
                <option value="UNLISTED">Unlisted (direct link only, noindex)</option>
                <option value="PUBLIC">Public (discoverable &amp; indexable)</option>
              </select>
            </div>

            <div className="flex items-center gap-3 pt-6">
              <input
                id="createDefaultCv"
                type="checkbox"
                checked={isDefault}
                onChange={(e) => setIsDefault(e.target.checked)}
                className="w-4 h-4 accent-[#4D2DB7]"
              />
              <label
                htmlFor="createDefaultCv"
                className="type-body text-[var(--ink-primary)] cursor-pointer"
              >
                Set as default <code className="type-sm">/cv</code>
              </label>
            </div>
          </div>

          <div className="flex items-center gap-5 pt-2">
            <button
              type="submit"
              disabled={creating}
              className="px-7 py-3 bg-[#4D2DB7] hover:bg-[#3A2093] text-white font-semibold type-sm disabled:opacity-50 transition-colors duration-200 cursor-pointer"
            >
              {creating ? 'Creating...' : 'Create & open editor →'}
            </button>
          </div>
        </form>
      ) : null}

      <div className="bg-white border border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]">
        {loading ? (
          <div className="p-8 type-sm text-[var(--ink-muted)]">Loading CVs...</div>
        ) : cvs.length === 0 ? (
          <div className="p-10 space-y-3">
            <p className="font-display font-bold type-body text-[var(--ink-primary)]">
              No CVs created yet
            </p>
            <p className="type-body text-[var(--ink-muted)] max-w-[54ch]">
              Click <strong>+ New CV</strong> to author your first ATS-friendly
              resume. You can also cherry-pick work experience and projects straight
              from your portfolio once inside the editor.
            </p>
          </div>
        ) : (
          cvs.map((cv) => {
            const badge = VISIBILITY_BADGES[cv.visibility];
            const expCount = cv.content?.experience?.length || 0;
            const projCount = cv.content?.projects?.length || 0;
            const isBusy = busyId === cv.id;

            return (
              <article
                key={cv.id}
                className="p-6 sm:p-7 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 hover:bg-[var(--bg-canvas)]/70 transition-colors duration-150"
              >
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      href={`/admin/cvs/${cv.id}`}
                      className="font-display font-bold type-body text-[var(--ink-primary)] hover:text-[#4D2DB7] transition-colors duration-200"
                    >
                      {cv.title}
                    </Link>

                    <span
                      className={`px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${badge.className}`}
                    >
                      {badge.label}
                    </span>

                    {cv.isDefault ? (
                      <span className="px-2 py-0.5 text-xs font-semibold uppercase tracking-wide bg-[#E8B50D] text-[#120F1D]">
                        Default /cv
                      </span>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 type-sm text-[var(--ink-muted)]">
                    <Link
                      href={`/cv/${cv.slug}`}
                      target="_blank"
                      className="font-medium text-[#4D2DB7] hover:text-[#24125E] underline underline-offset-4"
                    >
                      /cv/{cv.slug}
                    </Link>
                    <span className="tabular-nums">
                      {expCount} {expCount === 1 ? 'role' : 'roles'} · {projCount}{' '}
                      {projCount === 1 ? 'project' : 'projects'}
                    </span>
                    <span className="tabular-nums">
                      Updated {new Date(cv.updatedAt).toLocaleDateString()}
                    </span>
                  </div>

                  {cv.isDefault && cv.visibility === 'DRAFT' ? (
                    <p className="text-xs text-amber-800 bg-amber-50 border-l-2 border-l-amber-600 px-2.5 py-1 inline-block">
                      Marked as default, but Draft CVs are hidden on /cv until set to
                      Public or Unlisted.
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 type-sm shrink-0">
                  <Link
                    href={`/admin/cvs/${cv.id}`}
                    className="px-3.5 py-1.5 bg-[#4D2DB7] hover:bg-[#3A2093] text-white font-semibold transition-colors duration-200"
                  >
                    Edit
                  </Link>

                  <Link
                    href={`/cv/${cv.slug}`}
                    target="_blank"
                    className="font-medium text-[var(--ink-primary)] hover:text-[#4D2DB7] transition-colors duration-200"
                  >
                    Preview ↗
                  </Link>

                  <Link
                    href={`/admin/cover-letters?cvId=${cv.id}`}
                    className="font-medium text-[#4D2DB7] hover:text-[#24125E] transition-colors duration-200"
                  >
                    + Cover Letter
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleCopyUrl(cv)}
                    className="font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors duration-200 cursor-pointer"
                  >
                    {copiedId === cv.id ? 'Copied' : 'Copy URL'}
                  </button>

                  {!cv.isDefault ? (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleSetDefault(cv)}
                      className="font-medium text-[var(--ink-muted)] hover:text-[#4D2DB7] disabled:opacity-50 transition-colors duration-200 cursor-pointer"
                    >
                      Set default
                    </button>
                  ) : null}

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleDuplicate(cv)}
                    className="font-medium text-[var(--ink-muted)] hover:text-[#4D2DB7] disabled:opacity-50 transition-colors duration-200 cursor-pointer"
                  >
                    Duplicate
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleDelete(cv)}
                    className="font-medium text-rose-700 hover:text-rose-900 disabled:opacity-50 transition-colors duration-200 cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
