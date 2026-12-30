'use client';

import { Suspense, useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import type { CvRecord, CvVisibilityValue } from '@/lib/cv';
import type { CoverLetterRecord } from '@/lib/cover-letter';
import { countCoverLetterWords, sanitizeSlug } from '@/lib/cover-letter';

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
    className:
      'bg-[var(--bg-surface-muted)] text-[var(--ink-primary)] border border-[var(--border-hairline)]',
  },
  DRAFT: {
    label: 'Draft',
    className: 'bg-amber-50 text-amber-900 border border-amber-300',
  },
};

function AdminCoverLettersContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedCvId = searchParams.get('cvId') || '';

  const [letters, setLetters] = useState<CoverLetterRecord[]>([]);
  const [cvs, setCvs] = useState<CvRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showCreate, setShowCreate] = useState(Boolean(preselectedCvId));
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [cvId, setCvId] = useState(preselectedCvId);
  const [visibility, setVisibility] = useState<CvVisibilityValue>('DRAFT');
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [lettersRes, cvsRes] = await Promise.all([
        fetch('/api/cover-letters'),
        fetch('/api/cvs'),
      ]);
      const [lettersJson, cvsJson] = await Promise.all([
        lettersRes.json(),
        cvsRes.json(),
      ]);
      if (!lettersRes.ok) {
        throw new Error(lettersJson.error || 'Failed to fetch cover letters');
      }
      setLetters(lettersJson.data || []);
      if (cvsRes.ok) {
        setCvs(cvsJson.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch cover letters:', err);
      setError(
        err instanceof Error ? err.message : 'Failed to load cover letters'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (preselectedCvId) {
      setCvId(preselectedCvId);
      setShowCreate(true);
    }
  }, [preselectedCvId]);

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
      const res = await fetch('/api/cover-letters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          slug: sanitizeSlug(slug || title),
          company: company.trim() || null,
          role: role.trim() || null,
          cvId: cvId || null,
          visibility,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to create cover letter');
      }
      router.push(`/admin/cover-letters/${json.data.id}`);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Failed to create cover letter'
      );
      setCreating(false);
    }
  };

  const handleDuplicate = async (letter: CoverLetterRecord) => {
    setBusyId(letter.id);
    try {
      const res = await fetch(`/api/cover-letters/${letter.id}/duplicate`, {
        method: 'POST',
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to duplicate cover letter');
      }
      await fetchData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to duplicate cover letter'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (letter: CoverLetterRecord) => {
    if (!confirm(`Delete "${letter.title}"? This action cannot be undone.`))
      return;
    setBusyId(letter.id);
    try {
      const res = await fetch(`/api/cover-letters/${letter.id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || 'Failed to delete cover letter');
      }
      await fetchData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to delete cover letter'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleCopyUrl = async (letter: CoverLetterRecord) => {
    try {
      const url = `${window.location.origin}/cover-letter/${letter.slug}`;
      await navigator.clipboard.writeText(url);
      setCopiedId(letter.id);
      setTimeout(
        () => setCopiedId((prev) => (prev === letter.id ? null : prev)),
        2000
      );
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
          <h1 className="type-heading text-[var(--ink-primary)]">
            Cover Letters
          </h1>
          <p className="type-body text-[var(--ink-muted)] max-w-[62ch]">
            Write tailored cover letters paired with your CVs. Share clean A4
            links at{' '}
            <code className="text-[var(--ink-primary)]">
              /cover-letter/[slug]
            </code>{' '}
            or copy plain text straight into job portals.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/cvs"
            className="px-4 py-3 border border-[var(--border-hairline)] hover:border-[#4D2DB7] bg-white text-[var(--ink-primary)] hover:text-[#4D2DB7] font-medium type-sm transition-colors duration-200"
          >
            CV Maker →
          </Link>
          <button
            type="button"
            onClick={() => {
              setShowCreate((prev) => !prev);
              setFormError(null);
            }}
            className="px-6 py-3 bg-[#4D2DB7] hover:bg-[#3A2093] text-white font-semibold type-sm transition-colors duration-200 cursor-pointer"
          >
            {showCreate ? 'Close' : '+ New Cover Letter'}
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
              Create new cover letter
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
                Title (internal label)
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g. Acme Corp — Senior Android Engineer"
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <label className="block type-sm font-medium text-[var(--ink-primary)]">
                URL Slug
              </label>
              <div className="flex items-stretch">
                <span className="px-3 py-2.5 bg-[var(--bg-surface-muted)] border border-r-0 border-[var(--border-hairline)] type-sm text-[var(--ink-muted)] flex items-center whitespace-nowrap">
                  /cover-letter/
                </span>
                <input
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(sanitizeSlug(e.target.value));
                  }}
                  placeholder="acme-senior-android"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block type-sm font-medium text-[var(--ink-primary)]">
                Target Company (optional)
              </label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. Acme Corp"
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <label className="block type-sm font-medium text-[var(--ink-primary)]">
                Target Role (optional)
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Senior Android Engineer"
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <label className="block type-sm font-medium text-[var(--ink-primary)]">
                Pair with CV (optional)
              </label>
              <select
                value={cvId}
                onChange={(e) => setCvId(e.target.value)}
                className={inputClass}
              >
                <option value="">None (seed sender from Profile)</option>
                {cvs.map((cv) => (
                  <option key={cv.id} value={cv.id}>
                    {cv.title} (/cv/{cv.slug})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="block type-sm font-medium text-[var(--ink-primary)]">
                Visibility
              </label>
              <select
                value={visibility}
                onChange={(e) =>
                  setVisibility(e.target.value as CvVisibilityValue)
                }
                className={inputClass}
              >
                <option value="DRAFT">Draft (admin preview only)</option>
                <option value="UNLISTED">
                  Unlisted (direct link only, noindex)
                </option>
                <option value="PUBLIC">
                  Public (discoverable &amp; indexable)
                </option>
              </select>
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
          <div className="p-8 type-sm text-[var(--ink-muted)]">
            Loading cover letters...
          </div>
        ) : letters.length === 0 ? (
          <div className="p-10 space-y-3">
            <p className="font-display font-bold type-body text-[var(--ink-primary)]">
              No cover letters created yet
            </p>
            <p className="type-body text-[var(--ink-muted)] max-w-[54ch]">
              Click <strong>+ New Cover Letter</strong> to draft a tailored
              letter. Pair it with an existing CV to auto-fill your sender
              header and link both documents together.
            </p>
          </div>
        ) : (
          letters.map((letter) => {
            const badge = VISIBILITY_BADGES[letter.visibility];
            const wordCount = countCoverLetterWords(letter.content);
            const isBusy = busyId === letter.id;

            return (
              <article
                key={letter.id}
                className="p-6 sm:p-7 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 hover:bg-[var(--bg-canvas)]/70 transition-colors duration-150"
              >
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      href={`/admin/cover-letters/${letter.id}`}
                      className="font-display font-bold type-body text-[var(--ink-primary)] hover:text-[#4D2DB7] transition-colors duration-200"
                    >
                      {letter.title}
                    </Link>

                    <span
                      className={`px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${badge.className}`}
                    >
                      {badge.label}
                    </span>

                    {letter.company ? (
                      <span className="px-2 py-0.5 text-xs font-medium bg-[var(--bg-surface-muted)] text-[var(--ink-primary)] border border-[var(--border-hairline)]">
                        {letter.company}
                      </span>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 type-sm text-[var(--ink-muted)]">
                    <Link
                      href={`/cover-letter/${letter.slug}`}
                      target="_blank"
                      className="font-medium text-[#4D2DB7] hover:text-[#24125E] underline underline-offset-4"
                    >
                      /cover-letter/{letter.slug}
                    </Link>

                    {letter.cv ? (
                      <Link
                        href={`/admin/cvs/${letter.cv.id}`}
                        className="hover:text-[#4D2DB7] transition-colors duration-200"
                      >
                        Paired CV: <strong>{letter.cv.title}</strong>
                      </Link>
                    ) : null}

                    <span className="tabular-nums">
                      {wordCount} {wordCount === 1 ? 'word' : 'words'}
                    </span>

                    <span className="tabular-nums">
                      Updated {new Date(letter.updatedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 type-sm shrink-0">
                  <Link
                    href={`/admin/cover-letters/${letter.id}`}
                    className="px-3.5 py-1.5 bg-[#4D2DB7] hover:bg-[#3A2093] text-white font-semibold transition-colors duration-200"
                  >
                    Edit
                  </Link>

                  <Link
                    href={`/cover-letter/${letter.slug}`}
                    target="_blank"
                    className="font-medium text-[var(--ink-primary)] hover:text-[#4D2DB7] transition-colors duration-200"
                  >
                    Preview ↗
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleCopyUrl(letter)}
                    className="font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors duration-200 cursor-pointer"
                  >
                    {copiedId === letter.id ? 'Copied' : 'Copy URL'}
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleDuplicate(letter)}
                    className="font-medium text-[var(--ink-muted)] hover:text-[#4D2DB7] disabled:opacity-50 transition-colors duration-200 cursor-pointer"
                  >
                    Duplicate
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleDelete(letter)}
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

export default function AdminCoverLettersPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 type-sm text-[var(--ink-muted)]">
          Loading cover letters...
        </div>
      }
    >
      <AdminCoverLettersContent />
    </Suspense>
  );
}
