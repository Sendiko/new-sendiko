'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import type {
  CvVisibilityValue,
  PortfolioExperienceSource,
  PortfolioProjectSource,
} from '@/lib/cv';
import { normalizeCvContent } from '@/lib/cv';
import type {
  CoverLetterContent,
  CoverLetterRecord,
  LinkedCvSummary,
} from '@/lib/cover-letter';
import {
  countCoverLetterWords,
  createClientId,
  formatCoverLetterPlainText,
  formatTodayDate,
  mapCvBasicsToSender,
  mapProfileToSender,
  sanitizeSlug,
} from '@/lib/cover-letter';
import CoverLetterDocument from '@/components/cover-letter/CoverLetterDocument';

type EditorTab = 'letter' | 'recipient' | 'sender';
type ViewMode = 'split' | 'editor' | 'preview';

const TABS: { key: EditorTab; label: string }[] = [
  { key: 'letter', label: 'Letter' },
  { key: 'recipient', label: 'Recipient & Pairing' },
  { key: 'sender', label: 'Sender Header' },
];

function moveItem<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  const [item] = copy.splice(index, 1);
  copy.splice(target, 0, item);
  return copy;
}

interface CoverLetterEditorClientProps {
  initialLetter: CoverLetterRecord;
  availableCvs: LinkedCvSummary[];
}

export default function CoverLetterEditorClient({
  initialLetter,
  availableCvs,
}: CoverLetterEditorClientProps) {
  const [title, setTitle] = useState(initialLetter.title);
  const [slug, setSlug] = useState(initialLetter.slug);
  const [company, setCompany] = useState(initialLetter.company || '');
  const [role, setRole] = useState(initialLetter.role || '');
  const [visibility, setVisibility] = useState<CvVisibilityValue>(
    initialLetter.visibility
  );
  const [cvId, setCvId] = useState(initialLetter.cvId || '');
  const [content, setContent] = useState<CoverLetterContent>(
    initialLetter.content
  );

  const [activeTab, setActiveTab] = useState<EditorTab>('letter');
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedText, setCopiedText] = useState(false);
  const [syncing, setSyncing] = useState<'cv' | 'profile' | null>(null);

  // Proof-point picker modal state
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerLoading, setPickerLoading] = useState(false);
  const [pickerExperiences, setPickerExperiences] = useState<
    PortfolioExperienceSource[]
  >([]);
  const [pickerProjects, setPickerProjects] = useState<
    PortfolioProjectSource[]
  >([]);

  const wordCount = countCoverLetterWords(content);
  const wordCountStatus =
    wordCount === 0
      ? { label: '0 words', className: 'text-[var(--ink-muted)]' }
      : wordCount < 200
        ? {
            label: `${wordCount} words · Short`,
            className: 'text-amber-800 bg-amber-50 border border-amber-200',
          }
        : wordCount <= 420
          ? {
              label: `${wordCount} words · Ideal length`,
              className: 'text-[#4D2DB7] bg-[#F3F0FC] border border-[#4D2DB7]/25',
            }
          : {
              label: `${wordCount} words · Consider trimming`,
              className: 'text-amber-800 bg-amber-50 border border-amber-200',
            };

  const markDirty = () => {
    setDirty(true);
    setSaveMessage(null);
  };

  const updateContent = (
    updater: (prev: CoverLetterContent) => CoverLetterContent
  ) => {
    setContent((prev) => updater(prev));
    markDirty();
  };

  const handleSave = useCallback(async () => {
    setSaving(true);
    setError(null);
    setSaveMessage(null);

    try {
      const cleanSlug = sanitizeSlug(slug);
      if (!title.trim() || !cleanSlug) {
        throw new Error('Title and a valid URL slug are required.');
      }

      const res = await fetch(`/api/cover-letters/${initialLetter.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          slug: cleanSlug,
          company: company.trim() || content.recipient.company.trim() || null,
          role: role.trim() || content.meta.targetRole.trim() || null,
          visibility,
          cvId: cvId || null,
          content,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to save cover letter');
      }

      setSlug(json.data.slug);
      setTitle(json.data.title);
      setCompany(json.data.company || '');
      setRole(json.data.role || '');
      setVisibility(json.data.visibility);
      setCvId(json.data.cvId || '');
      setContent(json.data.content);
      setDirty(false);
      setSaveMessage('Saved');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to save cover letter'
      );
    } finally {
      setSaving(false);
    }
  }, [company, content, cvId, initialLetter.id, role, slug, title, visibility]);

  // Cmd/Ctrl + S shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (!saving) {
          void handleSave();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSave, saving]);

  const handleCopyPlainText = async () => {
    try {
      const text = formatCoverLetterPlainText(content);
      await navigator.clipboard.writeText(text);
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2000);
    } catch {
      setCopiedText(false);
    }
  };

  const handleSyncFromCv = async () => {
    if (!cvId) return;
    setSyncing('cv');
    setError(null);
    try {
      const res = await fetch(`/api/cvs/${cvId}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load linked CV');
      const cvContent = normalizeCvContent(json.data.content);
      const nextSender = mapCvBasicsToSender(cvContent.basics);
      updateContent((prev) => ({
        ...prev,
        sender: nextSender,
        letter: {
          ...prev.letter,
          signatureName:
            prev.letter.signatureName.trim() || nextSender.fullName,
        },
      }));
      setSaveMessage('Synced from CV (unsaved)');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to sync sender from CV'
      );
    } finally {
      setSyncing(null);
    }
  };

  const handleSyncFromProfile = async () => {
    setSyncing('profile');
    setError(null);
    try {
      const res = await fetch('/api/profile');
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load profile');
      const nextSender = mapProfileToSender(json.data, content.sender);
      updateContent((prev) => ({
        ...prev,
        sender: nextSender,
        letter: {
          ...prev.letter,
          signatureName:
            prev.letter.signatureName.trim() || nextSender.fullName,
        },
      }));
      setSaveMessage('Synced from Profile (unsaved)');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to sync sender from Profile'
      );
    } finally {
      setSyncing(null);
    }
  };

  const openProofPointPicker = async () => {
    setPickerOpen(true);
    setPickerLoading(true);
    setError(null);
    try {
      const [expRes, projRes] = await Promise.all([
        fetch('/api/experiences'),
        fetch('/api/projects'),
      ]);
      const [expJson, projJson] = await Promise.all([
        expRes.json(),
        projRes.json(),
      ]);
      if (expRes.ok) setPickerExperiences(expJson.data || []);
      if (projRes.ok) setPickerProjects(projJson.data || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load portfolio items'
      );
    } finally {
      setPickerLoading(false);
    }
  };

  const addHighlightText = (text: string) => {
    const cleaned = text.replace(/\s+/g, ' ').trim();
    if (!cleaned) return;
    updateContent((prev) => ({
      ...prev,
      options: { ...prev.options, showHighlights: true },
      letter: {
        ...prev.letter,
        highlights: [...prev.letter.highlights, cleaned],
      },
    }));
  };

  const parseAchievements = (raw?: string[] | string | null): string[] => {
    if (Array.isArray(raw)) {
      return raw.map((item) => String(item).trim()).filter(Boolean);
    }
    if (typeof raw === 'string' && raw.trim()) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.map((item) => String(item).trim()).filter(Boolean);
        }
      } catch {
        return raw
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean);
      }
    }
    return [];
  };

  const inputClass =
    'w-full px-3.5 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/65 type-sm focus:border-[#4D2DB7] focus:bg-white focus:outline-none transition-colors duration-200';

  const labelClass = 'block text-xs font-semibold text-[var(--ink-primary)]';

  return (
    <div className="space-y-6 hero-reveal">
      {/* Editor Action Header */}
      <div className="bg-white border border-[var(--border-hairline)] border-t-[3px] border-t-[#4D2DB7] px-5 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <Link
            href="/admin/cover-letters"
            className="type-sm font-medium text-[var(--ink-muted)] hover:text-[#4D2DB7] transition-colors duration-200"
          >
            ← All Cover Letters
          </Link>
          <span
            aria-hidden="true"
            className="h-4 w-px bg-[var(--border-hairline)]"
          />
          <h1 className="font-display font-bold type-body text-[var(--ink-primary)] truncate">
            {title || 'Untitled Cover Letter'}
          </h1>

          <span
            className={`px-2 py-0.5 text-xs font-semibold tabular-nums ${wordCountStatus.className}`}
          >
            {wordCountStatus.label}
          </span>

          {dirty ? (
            <span className="px-2 py-0.5 text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-300">
              Unsaved changes
            </span>
          ) : saveMessage ? (
            <span className="px-2 py-0.5 text-xs font-semibold bg-[#F3F0FC] text-[#4D2DB7] border border-[#4D2DB7]/30">
              {saveMessage}
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* View Mode Segmented Switcher */}
          <div className="inline-flex border border-[var(--border-hairline)] bg-white divide-x divide-[var(--border-hairline)]">
            {(
              [
                { key: 'split', label: 'Split' },
                { key: 'editor', label: 'Editor' },
                { key: 'preview', label: 'Preview' },
              ] as { key: ViewMode; label: string }[]
            ).map((mode) => (
              <button
                key={mode.key}
                type="button"
                onClick={() => setViewMode(mode.key)}
                className={`px-3 py-1.5 text-xs font-semibold transition-colors duration-150 cursor-pointer ${
                  viewMode === mode.key
                    ? 'bg-[#4D2DB7] text-white'
                    : 'text-[var(--ink-muted)] hover:bg-[var(--bg-surface-muted)]'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCopyPlainText}
            className="px-3.5 py-2 border border-[var(--border-hairline)] hover:border-[#4D2DB7] text-[var(--ink-primary)] hover:text-[#4D2DB7] type-sm font-medium transition-colors duration-200 cursor-pointer"
          >
            {copiedText ? 'Copied text' : 'Copy Plain Text'}
          </button>

          <Link
            href={`/cover-letter/${sanitizeSlug(slug) || initialLetter.slug}`}
            target="_blank"
            className="px-3.5 py-2 border border-[var(--border-hairline)] hover:border-[#4D2DB7] text-[var(--ink-primary)] hover:text-[#4D2DB7] type-sm font-medium transition-colors duration-200"
          >
            Open /cover-letter/{sanitizeSlug(slug) || initialLetter.slug} ↗
          </Link>

          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="px-5 py-2 bg-[#4D2DB7] hover:bg-[#3A2093] text-white type-sm font-semibold disabled:opacity-50 transition-colors duration-200 cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save'}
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

      {/* Main Split Workspace */}
      <div
        className={`grid grid-cols-1 gap-6 items-start ${
          viewMode === 'split' ? 'xl:grid-cols-12' : ''
        }`}
      >
        {/* LEFT PANE: Form Editor */}
        {viewMode !== 'preview' ? (
          <div
            className={`space-y-5 ${
              viewMode === 'split' ? 'xl:col-span-6' : 'max-w-4xl'
            }`}
          >
            {/* Section Tabs */}
            <div className="flex flex-wrap border border-[var(--border-hairline)] bg-white divide-x divide-y sm:divide-y-0 divide-[var(--border-hairline)]">
              {TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex-1 min-w-[120px] px-3 py-2.5 text-xs font-semibold transition-colors duration-150 cursor-pointer ${
                    activeTab === tab.key
                      ? 'bg-[#4D2DB7] text-white'
                      : 'text-[var(--ink-muted)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* TAB 1: LETTER CONTENT */}
            {activeTab === 'letter' ? (
              <div className="space-y-6">
                <section className="bg-white border border-[var(--border-hairline)] p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-3">
                    <h2 className="font-display font-bold type-body text-[var(--ink-primary)]">
                      Opening &amp; Salutation
                    </h2>
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--ink-muted)] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={content.options.showSubjectLine}
                        onChange={(e) =>
                          updateContent((prev) => ({
                            ...prev,
                            options: {
                              ...prev.options,
                              showSubjectLine: e.target.checked,
                            },
                          }))
                        }
                        className="w-3.5 h-3.5 accent-[#4D2DB7]"
                      />
                      Show subject line
                    </label>
                  </div>

                  {content.options.showSubjectLine ? (
                    <div className="space-y-1.5">
                      <label className={labelClass}>Subject Line (RE:)</label>
                      <input
                        type="text"
                        value={content.letter.subjectLine}
                        onChange={(e) =>
                          updateContent((prev) => ({
                            ...prev,
                            letter: {
                              ...prev.letter,
                              subjectLine: e.target.value,
                            },
                          }))
                        }
                        placeholder="Application for Senior Android Engineer"
                        className={inputClass}
                      />
                    </div>
                  ) : null}

                  <div className="space-y-1.5">
                    <label className={labelClass}>Salutation</label>
                    <input
                      type="text"
                      value={content.letter.salutation}
                      onChange={(e) =>
                        updateContent((prev) => ({
                          ...prev,
                          letter: {
                            ...prev.letter,
                            salutation: e.target.value,
                          },
                        }))
                      }
                      placeholder="Dear Hiring Team,"
                      className={inputClass}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className={labelClass}>Opening Paragraph</label>
                    <textarea
                      rows={4}
                      value={content.letter.opening}
                      onChange={(e) =>
                        updateContent((prev) => ({
                          ...prev,
                          letter: { ...prev.letter, opening: e.target.value },
                        }))
                      }
                      placeholder="Hook the reader with why you're excited about this role and company..."
                      className={inputClass}
                    />
                  </div>
                </section>

                {/* Body Paragraphs */}
                <section className="bg-white border border-[var(--border-hairline)] p-6 space-y-4">
                  <div className="flex items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-3">
                    <h2 className="font-display font-bold type-body text-[var(--ink-primary)]">
                      Body Paragraphs
                    </h2>
                    <button
                      type="button"
                      onClick={() =>
                        updateContent((prev) => ({
                          ...prev,
                          letter: {
                            ...prev.letter,
                            bodyParagraphs: [
                              ...prev.letter.bodyParagraphs,
                              { id: createClientId(), text: '' },
                            ],
                          },
                        }))
                      }
                      className="text-xs font-semibold text-[#4D2DB7] hover:text-[#24125E] cursor-pointer"
                    >
                      + Add paragraph
                    </button>
                  </div>

                  {content.letter.bodyParagraphs.length === 0 ? (
                    <p className="type-sm text-[var(--ink-muted)]">
                      No body paragraphs yet. Click <strong>+ Add paragraph</strong>{' '}
                      to expand your pitch.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {content.letter.bodyParagraphs.map((para, idx) => (
                        <div key={para.id} className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[var(--ink-muted)]">
                              Paragraph {idx + 1}
                            </span>
                            <div className="flex items-center gap-2 text-xs">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() =>
                                  updateContent((prev) => ({
                                    ...prev,
                                    letter: {
                                      ...prev.letter,
                                      bodyParagraphs: moveItem(
                                        prev.letter.bodyParagraphs,
                                        idx,
                                        -1
                                      ),
                                    },
                                  }))
                                }
                                className="text-[var(--ink-muted)] hover:text-[#4D2DB7] disabled:opacity-30 cursor-pointer"
                              >
                                ↑
                              </button>
                              <button
                                type="button"
                                disabled={
                                  idx ===
                                  content.letter.bodyParagraphs.length - 1
                                }
                                onClick={() =>
                                  updateContent((prev) => ({
                                    ...prev,
                                    letter: {
                                      ...prev.letter,
                                      bodyParagraphs: moveItem(
                                        prev.letter.bodyParagraphs,
                                        idx,
                                        1
                                      ),
                                    },
                                  }))
                                }
                                className="text-[var(--ink-muted)] hover:text-[#4D2DB7] disabled:opacity-30 cursor-pointer"
                              >
                                ↓
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateContent((prev) => ({
                                    ...prev,
                                    letter: {
                                      ...prev.letter,
                                      bodyParagraphs:
                                        prev.letter.bodyParagraphs.filter(
                                          (p) => p.id !== para.id
                                        ),
                                    },
                                  }))
                                }
                                className="text-rose-700 hover:text-rose-900 font-medium cursor-pointer"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                          <textarea
                            rows={4}
                            value={para.text}
                            onChange={(e) =>
                              updateContent((prev) => ({
                                ...prev,
                                letter: {
                                  ...prev.letter,
                                  bodyParagraphs:
                                    prev.letter.bodyParagraphs.map((p) =>
                                      p.id === para.id
                                        ? { ...p, text: e.target.value }
                                        : p
                                    ),
                                },
                              }))
                            }
                            placeholder="Connect your experience and impact directly to what the team needs..."
                            className={inputClass}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Optional Key Highlights */}
                <section className="bg-white border border-[var(--border-hairline)] p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-3">
                    <div className="flex items-center gap-3">
                      <h2 className="font-display font-bold type-body text-[var(--ink-primary)]">
                        Key Highlights
                      </h2>
                      <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--ink-muted)] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={content.options.showHighlights}
                          onChange={(e) =>
                            updateContent((prev) => ({
                              ...prev,
                              options: {
                                ...prev.options,
                                showHighlights: e.target.checked,
                              },
                            }))
                          }
                          className="w-3.5 h-3.5 accent-[#4D2DB7]"
                        />
                        Include in letter
                      </label>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => void openProofPointPicker()}
                        className="text-xs font-semibold text-[#4D2DB7] hover:text-[#24125E] cursor-pointer"
                      >
                        Insert from portfolio
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateContent((prev) => ({
                            ...prev,
                            options: { ...prev.options, showHighlights: true },
                            letter: {
                              ...prev.letter,
                              highlights: [...prev.letter.highlights, ''],
                            },
                          }))
                        }
                        className="text-xs font-semibold text-[var(--ink-primary)] hover:text-[#4D2DB7] cursor-pointer"
                      >
                        + Add bullet
                      </button>
                    </div>
                  </div>

                  {content.letter.highlights.length === 0 ? (
                    <p className="type-sm text-[var(--ink-muted)]">
                      Optionally include 2–3 quantified proof points from your
                      experience or projects.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {content.letter.highlights.map((bullet, idx) => (
                        <div key={idx} className="flex items-start gap-2">
                          <span className="pt-2 text-xs font-bold text-[#4D2DB7]">
                            •
                          </span>
                          <input
                            type="text"
                            value={bullet}
                            onChange={(e) =>
                              updateContent((prev) => ({
                                ...prev,
                                letter: {
                                  ...prev.letter,
                                  highlights: prev.letter.highlights.map(
                                    (h, i) => (i === idx ? e.target.value : h)
                                  ),
                                },
                              }))
                            }
                            placeholder="Reduced app startup time by 40% using Baseline Profiles..."
                            className={inputClass}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateContent((prev) => ({
                                ...prev,
                                letter: {
                                  ...prev.letter,
                                  highlights: prev.letter.highlights.filter(
                                    (_, i) => i !== idx
                                  ),
                                },
                              }))
                            }
                            className="pt-2 text-xs font-medium text-rose-700 hover:text-rose-900 shrink-0 cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Closing & Sign-Off */}
                <section className="bg-white border border-[var(--border-hairline)] p-6 space-y-5">
                  <h2 className="font-display font-bold type-body text-[var(--ink-primary)] border-b border-[var(--border-hairline)] pb-3">
                    Closing &amp; Sign-Off
                  </h2>

                  <div className="space-y-1.5">
                    <label className={labelClass}>Closing Paragraph</label>
                    <textarea
                      rows={3}
                      value={content.letter.closing}
                      onChange={(e) =>
                        updateContent((prev) => ({
                          ...prev,
                          letter: { ...prev.letter, closing: e.target.value },
                        }))
                      }
                      placeholder="Thank them for their time and express enthusiasm for a conversation..."
                      className={inputClass}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className={labelClass}>Sign-Off</label>
                      <input
                        type="text"
                        value={content.letter.signOff}
                        onChange={(e) =>
                          updateContent((prev) => ({
                            ...prev,
                            letter: { ...prev.letter, signOff: e.target.value },
                          }))
                        }
                        placeholder="Sincerely,"
                        className={inputClass}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className={labelClass}>Signature Name</label>
                      <input
                        type="text"
                        value={content.letter.signatureName}
                        onChange={(e) =>
                          updateContent((prev) => ({
                            ...prev,
                            letter: {
                              ...prev.letter,
                              signatureName: e.target.value,
                            },
                          }))
                        }
                        placeholder={content.sender.fullName || 'Rizky Sendiko'}
                        className={inputClass}
                      />
                    </div>
                  </div>
                </section>
              </div>
            ) : null}

            {/* TAB 2: RECIPIENT & PAIRING */}
            {activeTab === 'recipient' ? (
              <div className="space-y-6">
                <section className="bg-white border border-[var(--border-hairline)] p-6 space-y-5">
                  <h2 className="font-display font-bold type-body text-[var(--ink-primary)] border-b border-[var(--border-hairline)] pb-3">
                    Document Settings &amp; CV Pairing
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className={labelClass}>
                        Title (internal label)
                      </label>
                      <input
                        type="text"
                        value={title}
                        onChange={(e) => {
                          setTitle(e.target.value);
                          markDirty();
                        }}
                        className={inputClass}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className={labelClass}>
                        URL Slug (/cover-letter/[slug])
                      </label>
                      <input
                        type="text"
                        value={slug}
                        onChange={(e) => {
                          setSlug(sanitizeSlug(e.target.value));
                          markDirty();
                        }}
                        className={inputClass}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className={labelClass}>Visibility</label>
                      <select
                        value={visibility}
                        onChange={(e) => {
                          setVisibility(e.target.value as CvVisibilityValue);
                          markDirty();
                        }}
                        className={inputClass}
                      >
                        <option value="DRAFT">
                          Draft (admin preview only)
                        </option>
                        <option value="UNLISTED">
                          Unlisted (link-only, hidden from search engines)
                        </option>
                        <option value="PUBLIC">
                          Public (indexable &amp; open)
                        </option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className={labelClass}>Linked CV</label>
                      <select
                        value={cvId}
                        onChange={(e) => {
                          setCvId(e.target.value);
                          markDirty();
                        }}
                        className={inputClass}
                      >
                        <option value="">None (standalone)</option>
                        {availableCvs.map((cv) => (
                          <option key={cv.id} value={cv.id}>
                            {cv.title} (/cv/{cv.slug})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {cvId ? (
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        disabled={syncing === 'cv'}
                        onClick={() => void handleSyncFromCv()}
                        className="px-3.5 py-2 border border-[var(--border-hairline)] hover:border-[#4D2DB7] text-[var(--ink-primary)] hover:text-[#4D2DB7] text-xs font-semibold transition-colors duration-200 cursor-pointer disabled:opacity-50"
                      >
                        {syncing === 'cv'
                          ? 'Syncing...'
                          : 'Sync sender header from linked CV'}
                      </button>
                      <Link
                        href={`/admin/cvs/${cvId}`}
                        className="text-xs font-medium text-[#4D2DB7] hover:underline"
                      >
                        Open linked CV in editor ↗
                      </Link>
                    </div>
                  ) : null}
                </section>

                <section className="bg-white border border-[var(--border-hairline)] p-6 space-y-5">
                  <h2 className="font-display font-bold type-body text-[var(--ink-primary)] border-b border-[var(--border-hairline)] pb-3">
                    Recipient &amp; Role Metadata
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className={labelClass}>Company</label>
                      <input
                        type="text"
                        value={content.recipient.company}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCompany(val);
                          updateContent((prev) => ({
                            ...prev,
                            recipient: { ...prev.recipient, company: val },
                          }));
                        }}
                        placeholder="Acme Corp"
                        className={inputClass}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className={labelClass}>Target Role</label>
                      <input
                        type="text"
                        value={content.meta.targetRole}
                        onChange={(e) => {
                          const val = e.target.value;
                          setRole(val);
                          updateContent((prev) => ({
                            ...prev,
                            meta: { ...prev.meta, targetRole: val },
                          }));
                        }}
                        placeholder="Senior Android Engineer"
                        className={inputClass}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className={labelClass}>
                        Hiring Manager (optional)
                      </label>
                      <input
                        type="text"
                        value={content.recipient.hiringManager}
                        onChange={(e) =>
                          updateContent((prev) => ({
                            ...prev,
                            recipient: {
                              ...prev.recipient,
                              hiringManager: e.target.value,
                            },
                          }))
                        }
                        placeholder="Jane Doe"
                        className={inputClass}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className={labelClass}>
                        Recipient Title (optional)
                      </label>
                      <input
                        type="text"
                        value={content.recipient.recipientTitle}
                        onChange={(e) =>
                          updateContent((prev) => ({
                            ...prev,
                            recipient: {
                              ...prev.recipient,
                              recipientTitle: e.target.value,
                            },
                          }))
                        }
                        placeholder="VP of Engineering"
                        className={inputClass}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className={labelClass}>
                        Company Location (optional)
                      </label>
                      <input
                        type="text"
                        value={content.recipient.companyLocation}
                        onChange={(e) =>
                          updateContent((prev) => ({
                            ...prev,
                            recipient: {
                              ...prev.recipient,
                              companyLocation: e.target.value,
                            },
                          }))
                        }
                        placeholder="Singapore / Remote"
                        className={inputClass}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className={labelClass}>Date</label>
                        <button
                          type="button"
                          onClick={() =>
                            updateContent((prev) => ({
                              ...prev,
                              meta: { ...prev.meta, date: formatTodayDate() },
                            }))
                          }
                          className="text-xs font-semibold text-[#4D2DB7] hover:underline cursor-pointer"
                        >
                          Use today
                        </button>
                      </div>
                      <input
                        type="text"
                        value={content.meta.date}
                        onChange={(e) =>
                          updateContent((prev) => ({
                            ...prev,
                            meta: { ...prev.meta, date: e.target.value },
                          }))
                        }
                        placeholder="December 30, 2026"
                        className={inputClass}
                      />
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                      <label className={labelClass}>
                        Job Reference / Req ID (optional)
                      </label>
                      <input
                        type="text"
                        value={content.meta.referenceCode}
                        onChange={(e) =>
                          updateContent((prev) => ({
                            ...prev,
                            meta: {
                              ...prev.meta,
                              referenceCode: e.target.value,
                            },
                          }))
                        }
                        placeholder="e.g. REQ-2048"
                        className={inputClass}
                      />
                    </div>
                  </div>
                </section>
              </div>
            ) : null}

            {/* TAB 3: SENDER HEADER */}
            {activeTab === 'sender' ? (
              <section className="bg-white border border-[var(--border-hairline)] p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-3">
                  <h2 className="font-display font-bold type-body text-[var(--ink-primary)]">
                    Sender Stationery Header
                  </h2>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--ink-muted)] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={content.options.showHeader}
                        onChange={(e) =>
                          updateContent((prev) => ({
                            ...prev,
                            options: {
                              ...prev.options,
                              showHeader: e.target.checked,
                            },
                          }))
                        }
                        className="w-3.5 h-3.5 accent-[#4D2DB7]"
                      />
                      Show header
                    </label>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {cvId ? (
                    <button
                      type="button"
                      disabled={syncing === 'cv'}
                      onClick={() => void handleSyncFromCv()}
                      className="px-3.5 py-1.5 border border-[var(--border-hairline)] hover:border-[#4D2DB7] text-[var(--ink-primary)] hover:text-[#4D2DB7] text-xs font-semibold transition-colors duration-200 cursor-pointer disabled:opacity-50"
                    >
                      {syncing === 'cv' ? 'Syncing...' : 'Sync from Linked CV'}
                    </button>
                  ) : null}
                  <button
                    type="button"
                    disabled={syncing === 'profile'}
                    onClick={() => void handleSyncFromProfile()}
                    className="px-3.5 py-1.5 border border-[var(--border-hairline)] hover:border-[#4D2DB7] text-[var(--ink-primary)] hover:text-[#4D2DB7] text-xs font-semibold transition-colors duration-200 cursor-pointer disabled:opacity-50"
                  >
                    {syncing === 'profile' ? 'Syncing...' : 'Sync from Profile'}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className={labelClass}>Full Name</label>
                    <input
                      type="text"
                      value={content.sender.fullName}
                      onChange={(e) =>
                        updateContent((prev) => ({
                          ...prev,
                          sender: { ...prev.sender, fullName: e.target.value },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className={labelClass}>Headline</label>
                    <input
                      type="text"
                      value={content.sender.headline}
                      onChange={(e) =>
                        updateContent((prev) => ({
                          ...prev,
                          sender: { ...prev.sender, headline: e.target.value },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className={labelClass}>Email</label>
                    <input
                      type="email"
                      value={content.sender.email}
                      onChange={(e) =>
                        updateContent((prev) => ({
                          ...prev,
                          sender: { ...prev.sender, email: e.target.value },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className={labelClass}>Phone</label>
                    <input
                      type="text"
                      value={content.sender.phone}
                      onChange={(e) =>
                        updateContent((prev) => ({
                          ...prev,
                          sender: { ...prev.sender, phone: e.target.value },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className={labelClass}>Location</label>
                    <input
                      type="text"
                      value={content.sender.location}
                      onChange={(e) =>
                        updateContent((prev) => ({
                          ...prev,
                          sender: { ...prev.sender, location: e.target.value },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className={labelClass}>Website / Portfolio</label>
                    <input
                      type="text"
                      value={content.sender.website}
                      onChange={(e) =>
                        updateContent((prev) => ({
                          ...prev,
                          sender: { ...prev.sender, website: e.target.value },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className={labelClass}>LinkedIn</label>
                    <input
                      type="text"
                      value={content.sender.linkedin}
                      onChange={(e) =>
                        updateContent((prev) => ({
                          ...prev,
                          sender: { ...prev.sender, linkedin: e.target.value },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className={labelClass}>GitHub</label>
                    <input
                      type="text"
                      value={content.sender.github}
                      onChange={(e) =>
                        updateContent((prev) => ({
                          ...prev,
                          sender: { ...prev.sender, github: e.target.value },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              </section>
            ) : null}
          </div>
        ) : null}

        {/* RIGHT PANE: Live A4 Preview */}
        {viewMode !== 'editor' ? (
          <div
            className={`${
              viewMode === 'split'
                ? 'xl:col-span-6 xl:sticky xl:top-20'
                : 'max-w-[210mm] mx-auto w-full'
            }`}
          >
            <div className="overflow-x-auto pb-4">
              <CoverLetterDocument content={content} previewEmptyHint />
            </div>
          </div>
        ) : null}
      </div>

      {/* Portfolio Proof-Point Picker Modal */}
      {pickerOpen ? (
        <div className="fixed inset-0 z-50 bg-[#130B2E]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[var(--border-hairline)] border-t-[3px] border-t-[#4D2DB7] w-full max-w-2xl max-h-[80vh] flex flex-col">
            <div className="px-6 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between gap-4">
              <h3 className="font-display font-bold type-body text-[var(--ink-primary)]">
                Insert proof point from portfolio
              </h3>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="type-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              {pickerLoading ? (
                <p className="type-sm text-[var(--ink-muted)]">
                  Loading experiences and projects...
                </p>
              ) : (
                <>
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#4D2DB7]">
                      Experience Achievements
                    </h4>
                    {pickerExperiences.length === 0 ? (
                      <p className="type-sm text-[var(--ink-muted)]">
                        No work experiences found.
                      </p>
                    ) : (
                      pickerExperiences.map((exp) => {
                        const bullets = parseAchievements(exp.achievements);
                        if (bullets.length === 0) return null;
                        return (
                          <div
                            key={exp.id}
                            className="border border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]"
                          >
                            <div className="px-4 py-2 bg-[var(--bg-canvas)] text-xs font-semibold text-[var(--ink-primary)]">
                              {exp.role} — {exp.company}
                            </div>
                            {bullets.map((bullet, idx) => (
                              <div
                                key={`${exp.id}-${idx}`}
                                className="px-4 py-2.5 flex items-start justify-between gap-3"
                              >
                                <p className="type-sm text-[var(--ink-primary)]">
                                  {bullet}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => {
                                    addHighlightText(bullet);
                                  }}
                                  className="px-2.5 py-1 bg-[#4D2DB7] hover:bg-[#3A2093] text-white text-xs font-semibold shrink-0 cursor-pointer"
                                >
                                  + Add
                                </button>
                              </div>
                            ))}
                          </div>
                        );
                      })
                    )}
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#4D2DB7]">
                      Project Highlights
                    </h4>
                    {pickerProjects.length === 0 ? (
                      <p className="type-sm text-[var(--ink-muted)]">
                        No projects found.
                      </p>
                    ) : (
                      pickerProjects.map((proj) => {
                        const snippets: string[] = [];
                        if (proj.challenge?.trim()) {
                          snippets.push(
                            `${proj.title}: ${proj.challenge.trim()}`
                          );
                        }
                        if (proj.solution?.trim()) {
                          snippets.push(
                            `${proj.title}: ${proj.solution.trim()}`
                          );
                        }
                        if (snippets.length === 0 && proj.tagline?.trim()) {
                          snippets.push(`${proj.title} — ${proj.tagline.trim()}`);
                        }
                        if (snippets.length === 0) return null;
                        return (
                          <div
                            key={proj.id}
                            className="border border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]"
                          >
                            <div className="px-4 py-2 bg-[var(--bg-canvas)] text-xs font-semibold text-[var(--ink-primary)]">
                              {proj.title}
                            </div>
                            {snippets.map((snippet, idx) => (
                              <div
                                key={`${proj.id}-${idx}`}
                                className="px-4 py-2.5 flex items-start justify-between gap-3"
                              >
                                <p className="type-sm text-[var(--ink-primary)]">
                                  {snippet}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => addHighlightText(snippet)}
                                  className="px-2.5 py-1 bg-[#4D2DB7] hover:bg-[#3A2093] text-white text-xs font-semibold shrink-0 cursor-pointer"
                                >
                                  + Add
                                </button>
                              </div>
                            ))}
                          </div>
                        );
                      })
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
