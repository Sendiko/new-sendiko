'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import type {
  CvCertificationItem,
  CvContent,
  CvCustomSection,
  CvEducationItem,
  CvExperienceItem,
  CvLanguageItem,
  CvProjectItem,
  CvRecord,
  CvSectionKey,
  CvSkillGroup,
  CvStyleSettings,
  CvVisibilityValue,
  PortfolioEducationSource,
  PortfolioExperienceSource,
  PortfolioProjectSource,
  PortfolioSkillCategorySource,
} from '@/lib/cv';
import {
  CV_STYLE_PRESETS,
  DEFAULT_CV_STYLE,
  SECTION_LABELS,
  createClientId,
  mapPortfolioEducationToCv,
  mapPortfolioExperienceToCv,
  mapPortfolioProjectToCv,
  mapPortfolioSkillCategoryToCv,
  sanitizeSlug,
} from '@/lib/cv';
import CvDocument from '@/components/cv/CvDocument';
import PortfolioCherryPicker from '@/components/admin/PortfolioCherryPicker';

type EditorTab =
  | 'basics'
  | 'experience'
  | 'skills'
  | 'projects'
  | 'education'
  | 'extras'
  | 'style';

type ViewMode = 'split' | 'editor' | 'preview';

const TABS: { key: EditorTab; label: string }[] = [
  { key: 'basics', label: 'Basics' },
  { key: 'experience', label: 'Experience' },
  { key: 'skills', label: 'Skills' },
  { key: 'projects', label: 'Projects' },
  { key: 'education', label: 'Education' },
  { key: 'extras', label: 'Extras & Order' },
  { key: 'style', label: 'Layout & Style' },
];

function StyleSlider({
  label,
  value,
  min,
  max,
  step,
  unit,
  hint,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  hint?: string;
  onChange: (next: number) => void;
}) {
  const formatted =
    step < 0.01 ? value.toFixed(3) : step < 0.1 ? value.toFixed(2) : String(value);

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <label className="text-xs font-semibold text-[var(--ink-primary)]">
          {label}
        </label>
        <span className="text-xs font-semibold text-[#4D2DB7] tabular-nums">
          {formatted}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full accent-[#4D2DB7] cursor-pointer"
      />
      {hint ? (
        <p className="text-[11px] text-[var(--ink-muted)]">{hint}</p>
      ) : null}
    </div>
  );
}

function moveItem<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  const [item] = copy.splice(index, 1);
  copy.splice(target, 0, item);
  return copy;
}

function linesToHighlights(value: string): string[] {
  return value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

function LinesTextarea({
  items,
  onChange,
  rows = 3,
  placeholder,
  className,
}: {
  items: string[];
  onChange: (next: string[]) => void;
  rows?: number;
  placeholder?: string;
  className: string;
}) {
  const joined = items.join('\n');
  const [text, setText] = useState(joined);

  useEffect(() => {
    setText((prev) => (linesToHighlights(prev).join('\n') === joined ? prev : joined));
  }, [joined]);

  return (
    <textarea
      rows={rows}
      value={text}
      placeholder={placeholder}
      onChange={(e) => {
        const nextVal = e.target.value;
        setText(nextVal);
        onChange(linesToHighlights(nextVal));
      }}
      className={className}
    />
  );
}

function CommaListInput({
  items,
  onChange,
  placeholder,
  className,
}: {
  items: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  className: string;
}) {
  const joined = items.join(', ');
  const [text, setText] = useState(joined);

  useEffect(() => {
    setText((prev) => {
      const normalizedPrev = prev
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .join(', ');
      return normalizedPrev === joined ? prev : joined;
    });
  }, [joined]);

  return (
    <input
      type="text"
      value={text}
      placeholder={placeholder}
      onChange={(e) => {
        const nextVal = e.target.value;
        setText(nextVal);
        onChange(
          nextVal
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        );
      }}
      className={className}
    />
  );
}

interface CvEditorClientProps {
  initialCv: CvRecord;
}

export default function CvEditorClient({ initialCv }: CvEditorClientProps) {
  const [title, setTitle] = useState(initialCv.title);
  const [slug, setSlug] = useState(initialCv.slug);
  const [visibility, setVisibility] = useState<CvVisibilityValue>(
    initialCv.visibility
  );
  const [isDefault, setIsDefault] = useState(initialCv.isDefault);
  const [content, setContent] = useState<CvContent>(initialCv.content);

  const [activeTab, setActiveTab] = useState<EditorTab>('basics');
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [pickerMode, setPickerMode] = useState<
    'experience' | 'projects' | 'skills' | 'education' | null
  >(null);
  const [resyncingId, setResyncingId] = useState<string | null>(null);

  const markDirty = () => {
    setDirty(true);
    setSaveMessage(null);
  };

  const updateContent = (updater: (prev: CvContent) => CvContent) => {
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

      const res = await fetch(`/api/cvs/${initialCv.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          slug: cleanSlug,
          visibility,
          isDefault,
          content,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to save CV');
      }

      setSlug(json.data.slug);
      setTitle(json.data.title);
      setVisibility(json.data.visibility);
      setIsDefault(json.data.isDefault);
      setContent(json.data.content);
      setDirty(false);
      setSaveMessage('Saved');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save CV');
    } finally {
      setSaving(false);
    }
  }, [content, initialCv.id, isDefault, slug, title, visibility]);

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

  const handleImportExperiences = (items: PortfolioExperienceSource[]) => {
    const mapped = items.map((exp) => mapPortfolioExperienceToCv(exp));
    updateContent((prev) => ({
      ...prev,
      experience: [...prev.experience, ...mapped],
    }));
  };

  const handleImportProjects = (items: PortfolioProjectSource[]) => {
    const mapped = items.map((proj) => mapPortfolioProjectToCv(proj));
    updateContent((prev) => ({
      ...prev,
      projects: [...prev.projects, ...mapped],
    }));
  };

  const handleImportSkillGroups = (groups: CvSkillGroup[]) => {
    updateContent((prev) => ({
      ...prev,
      skillGroups: [...prev.skillGroups, ...groups],
    }));
  };

  const handleImportEducation = (items: PortfolioEducationSource[]) => {
    const mapped = items.map((ed) => mapPortfolioEducationToCv(ed));
    updateContent((prev) => ({
      ...prev,
      education: [...prev.education, ...mapped],
    }));
  };

  const handleResyncSkillGroup = async (group: CvSkillGroup) => {
    if (!group.sourceId) return;
    setResyncingId(group.id);
    setError(null);
    try {
      const res = await fetch('/api/skills');
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to fetch skills');
      const found = (json.data || []).find(
        (c: PortfolioSkillCategorySource) => c.id === group.sourceId
      );
      if (!found) {
        throw new Error('Original portfolio skill category was not found.');
      }
      const synced = mapPortfolioSkillCategoryToCv(found, undefined, group.id);
      updateContent((prev) => ({
        ...prev,
        skillGroups: prev.skillGroups.map((g) =>
          g.id === group.id ? synced : g
        ),
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Re-sync failed');
    } finally {
      setResyncingId(null);
    }
  };

  const handleResyncEducation = async (ed: CvEducationItem) => {
    if (!ed.sourceId) return;
    setResyncingId(ed.id);
    setError(null);
    try {
      const res = await fetch('/api/education');
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to fetch education');
      const found = (json.data || []).find(
        (item: PortfolioEducationSource) => item.id === ed.sourceId
      );
      if (!found) {
        throw new Error('Original portfolio education record was not found.');
      }
      const synced = mapPortfolioEducationToCv(found, ed.id);
      updateContent((prev) => ({
        ...prev,
        education: prev.education.map((item) =>
          item.id === ed.id ? synced : item
        ),
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Re-sync failed');
    } finally {
      setResyncingId(null);
    }
  };

  const handleResyncExperience = async (item: CvExperienceItem) => {
    if (!item.sourceId) return;
    setResyncingId(item.id);
    setError(null);
    try {
      const res = await fetch('/api/experiences');
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to fetch experiences');
      const found = (json.data || []).find(
        (e: PortfolioExperienceSource) => e.id === item.sourceId
      );
      if (!found) {
        throw new Error('Original portfolio experience was not found.');
      }
      const synced = mapPortfolioExperienceToCv(found, item.id);
      updateContent((prev) => ({
        ...prev,
        experience: prev.experience.map((e) => (e.id === item.id ? synced : e)),
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Re-sync failed');
    } finally {
      setResyncingId(null);
    }
  };

  const handleResyncProject = async (item: CvProjectItem) => {
    if (!item.sourceId) return;
    setResyncingId(item.id);
    setError(null);
    try {
      const res = await fetch(`/api/projects/${item.sourceId}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Original project not found');
      const synced = mapPortfolioProjectToCv(json.data, item.id);
      updateContent((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === item.id
            ? {
                ...synced,
                highlights:
                  item.highlights.length > 0
                    ? item.highlights
                    : synced.highlights,
              }
            : p
        ),
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Re-sync failed');
    } finally {
      setResyncingId(null);
    }
  };

  const toggleSectionVisibility = (section: CvSectionKey) => {
    updateContent((prev) => {
      const exists = prev.hiddenSections.includes(section);
      return {
        ...prev,
        hiddenSections: exists
          ? prev.hiddenSections.filter((s) => s !== section)
          : [...prev.hiddenSections, section],
      };
    });
  };

  const inputClass =
    'w-full px-3.5 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/65 type-sm focus:border-[#4D2DB7] focus:bg-white focus:outline-none transition-colors duration-200';

  const labelClass = 'block text-xs font-semibold text-[var(--ink-primary)]';

  return (
    <div className="space-y-6 hero-reveal">
      {/* Sticky Editor Action Header */}
      <div className="bg-white border border-[var(--border-hairline)] border-t-[3px] border-t-[#4D2DB7] px-5 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <Link
            href="/admin/cvs"
            className="type-sm font-medium text-[var(--ink-muted)] hover:text-[#4D2DB7] transition-colors duration-200"
          >
            ← All CVs
          </Link>
          <span
            aria-hidden="true"
            className="h-4 w-px bg-[var(--border-hairline)]"
          />
          <h1 className="font-display font-bold type-body text-[var(--ink-primary)] truncate">
            {title || 'Untitled CV'}
          </h1>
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

          <Link
            href={`/admin/cover-letters?cvId=${initialCv.id}`}
            className="px-3.5 py-2 border border-[var(--border-hairline)] hover:border-[#4D2DB7] text-[var(--ink-primary)] hover:text-[#4D2DB7] type-sm font-medium transition-colors duration-200"
          >
            + Cover Letter
          </Link>

          <Link
            href={`/cv/${sanitizeSlug(slug) || initialCv.slug}`}
            target="_blank"
            className="px-3.5 py-2 border border-[var(--border-hairline)] hover:border-[#4D2DB7] text-[var(--ink-primary)] hover:text-[#4D2DB7] type-sm font-medium transition-colors duration-200"
          >
            Open /cv/{sanitizeSlug(slug) || initialCv.slug} ↗
          </Link>

          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="px-5 py-2 bg-[#4D2DB7] hover:bg-[#3A2093] text-white type-sm font-semibold disabled:opacity-50 transition-colors duration-200 cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save CV'}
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
        {/* LEFT PANE: Structured Form Editor */}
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
                  className={`flex-1 min-w-[100px] px-3 py-2.5 text-xs font-semibold transition-colors duration-150 cursor-pointer ${
                    activeTab === tab.key
                      ? 'bg-[#4D2DB7] text-white'
                      : 'text-[var(--ink-muted)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* TAB 1: BASICS & SETTINGS */}
            {activeTab === 'basics' ? (
              <div className="space-y-6">
                <section className="bg-white border border-[var(--border-hairline)] p-6 space-y-5">
                  <h2 className="font-display font-bold type-body text-[var(--ink-primary)] border-b border-[var(--border-hairline)] pb-3">
                    CV Settings &amp; Visibility
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className={labelClass}>CV Title (internal label)</label>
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
                      <label className={labelClass}>URL Slug (/cv/[slug])</label>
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
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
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
                        <option value="DRAFT">Draft (admin preview only)</option>
                        <option value="UNLISTED">
                          Unlisted (link-only, hidden from search engines)
                        </option>
                        <option value="PUBLIC">Public (indexable &amp; open)</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-3 pt-5">
                      <input
                        id="editorDefaultCv"
                        type="checkbox"
                        checked={isDefault}
                        onChange={(e) => {
                          setIsDefault(e.target.checked);
                          markDirty();
                        }}
                        className="w-4 h-4 accent-[#4D2DB7]"
                      />
                      <label
                        htmlFor="editorDefaultCv"
                        className="type-sm font-medium text-[var(--ink-primary)] cursor-pointer"
                      >
                        Serve as default <code className="text-xs">/cv</code>
                      </label>
                    </div>
                  </div>

                  {isDefault && visibility === 'DRAFT' ? (
                    <p className="text-xs text-amber-900 bg-amber-50 border-l-[3px] border-l-amber-600 px-3 py-2">
                      Heads up: Draft CVs are not shown on <code>/cv</code>. Switch
                      visibility to <strong>Public</strong> or{' '}
                      <strong>Unlisted</strong> when you&apos;re ready to publish.
                    </p>
                  ) : null}
                </section>

                <section className="bg-white border border-[var(--border-hairline)] p-6 space-y-5">
                  <h2 className="font-display font-bold type-body text-[var(--ink-primary)] border-b border-[var(--border-hairline)] pb-3">
                    Header &amp; Contact Information
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className={labelClass}>Full Name</label>
                      <input
                        type="text"
                        value={content.basics.fullName}
                        onChange={(e) =>
                          updateContent((prev) => ({
                            ...prev,
                            basics: { ...prev.basics, fullName: e.target.value },
                          }))
                        }
                        placeholder="Rizky Sendiko"
                        className={inputClass}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className={labelClass}>Headline / Target Title</label>
                      <input
                        type="text"
                        value={content.basics.headline}
                        onChange={(e) =>
                          updateContent((prev) => ({
                            ...prev,
                            basics: { ...prev.basics, headline: e.target.value },
                          }))
                        }
                        placeholder="Senior Android & Kotlin Multiplatform Engineer"
                        className={inputClass}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className={labelClass}>Email</label>
                      <input
                        type="email"
                        value={content.basics.email}
                        onChange={(e) =>
                          updateContent((prev) => ({
                            ...prev,
                            basics: { ...prev.basics, email: e.target.value },
                          }))
                        }
                        placeholder="you@domain.com"
                        className={inputClass}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className={labelClass}>Phone</label>
                      <input
                        type="text"
                        value={content.basics.phone}
                        onChange={(e) =>
                          updateContent((prev) => ({
                            ...prev,
                            basics: { ...prev.basics, phone: e.target.value },
                          }))
                        }
                        placeholder="+62 812-3456-7890"
                        className={inputClass}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className={labelClass}>Location</label>
                      <input
                        type="text"
                        value={content.basics.location}
                        onChange={(e) =>
                          updateContent((prev) => ({
                            ...prev,
                            basics: { ...prev.basics, location: e.target.value },
                          }))
                        }
                        placeholder="Bandung, Indonesia"
                        className={inputClass}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className={labelClass}>Website / Portfolio</label>
                      <input
                        type="text"
                        value={content.basics.website}
                        onChange={(e) =>
                          updateContent((prev) => ({
                            ...prev,
                            basics: { ...prev.basics, website: e.target.value },
                          }))
                        }
                        placeholder="https://sendiko.dev"
                        className={inputClass}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className={labelClass}>LinkedIn</label>
                      <input
                        type="text"
                        value={content.basics.linkedin}
                        onChange={(e) =>
                          updateContent((prev) => ({
                            ...prev,
                            basics: { ...prev.basics, linkedin: e.target.value },
                          }))
                        }
                        placeholder="linkedin.com/in/your-handle"
                        className={inputClass}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className={labelClass}>GitHub</label>
                      <input
                        type="text"
                        value={content.basics.github}
                        onChange={(e) =>
                          updateContent((prev) => ({
                            ...prev,
                            basics: { ...prev.basics, github: e.target.value },
                          }))
                        }
                        placeholder="github.com/your-handle"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {/* Custom Links */}
                  <div className="space-y-2.5 pt-2 border-t border-[var(--border-hairline)]">
                    <div className="flex items-center justify-between">
                      <label className={labelClass}>Additional Links</label>
                      <button
                        type="button"
                        onClick={() =>
                          updateContent((prev) => ({
                            ...prev,
                            basics: {
                              ...prev.basics,
                              customLinks: [
                                ...prev.basics.customLinks,
                                { id: createClientId(), label: '', url: '' },
                              ],
                            },
                          }))
                        }
                        className="text-xs font-semibold text-[#4D2DB7] hover:text-[#24125E] cursor-pointer"
                      >
                        + Add link
                      </button>
                    </div>

                    {content.basics.customLinks.map((link) => (
                      <div
                        key={link.id}
                        className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                      >
                        <input
                          type="text"
                          value={link.label}
                          onChange={(e) =>
                            updateContent((prev) => ({
                              ...prev,
                              basics: {
                                ...prev.basics,
                                customLinks: prev.basics.customLinks.map((l) =>
                                  l.id === link.id
                                    ? { ...l, label: e.target.value }
                                    : l
                                ),
                              },
                            }))
                          }
                          placeholder="Label (optional)"
                          className={`${inputClass} sm:col-span-4`}
                        />
                        <input
                          type="text"
                          value={link.url}
                          onChange={(e) =>
                            updateContent((prev) => ({
                              ...prev,
                              basics: {
                                ...prev.basics,
                                customLinks: prev.basics.customLinks.map((l) =>
                                  l.id === link.id
                                    ? { ...l, url: e.target.value }
                                    : l
                                ),
                              },
                            }))
                          }
                          placeholder="https://..."
                          className={`${inputClass} sm:col-span-6`}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateContent((prev) => ({
                              ...prev,
                              basics: {
                                ...prev.basics,
                                customLinks: prev.basics.customLinks.filter(
                                  (l) => l.id !== link.id
                                ),
                              },
                            }))
                          }
                          className="sm:col-span-2 text-xs font-medium text-rose-700 hover:text-rose-900 text-left sm:text-right cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-[var(--border-hairline)]">
                    <label className={labelClass}>Professional Summary</label>
                    <textarea
                      rows={4}
                      value={content.basics.summary}
                      onChange={(e) =>
                        updateContent((prev) => ({
                          ...prev,
                          basics: { ...prev.basics, summary: e.target.value },
                        }))
                      }
                      placeholder="Concise 2–4 sentence summary tailored to this role..."
                      className={`${inputClass} resize-y`}
                    />
                  </div>
                </section>
              </div>
            ) : null}

            {/* TAB 2: WORK EXPERIENCE */}
            {activeTab === 'experience' ? (
              <div className="space-y-4">
                <div className="bg-white border border-[var(--border-hairline)] p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display font-bold type-body text-[var(--ink-primary)]">
                      Work Experience ({content.experience.length})
                    </h2>
                    <p className="text-xs text-[var(--ink-muted)]">
                      Cherry-pick existing portfolio roles or add custom CV-only entries.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPickerMode('experience')}
                      className="px-3.5 py-2 bg-[#E8B50D] hover:bg-[#F3C42B] text-[#120F1D] text-xs font-semibold transition-colors duration-200 cursor-pointer"
                    >
                      Cherry-pick from Portfolio
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateContent((prev) => ({
                          ...prev,
                          experience: [
                            ...prev.experience,
                            {
                              id: createClientId(),
                              company: '',
                              role: '',
                              location: '',
                              startDate: '',
                              endDate: '',
                              isCurrent: false,
                              summary: '',
                              highlights: [],
                            },
                          ],
                        }))
                      }
                      className="px-3.5 py-2 bg-[#4D2DB7] hover:bg-[#3A2093] text-white text-xs font-semibold transition-colors duration-200 cursor-pointer"
                    >
                      + Add Role
                    </button>
                  </div>
                </div>

                {content.experience.length === 0 ? (
                  <div className="bg-white border border-[var(--border-hairline)] p-8 text-center space-y-2">
                    <p className="type-sm text-[var(--ink-muted)]">
                      No work experience added yet. Use{' '}
                      <strong>Cherry-pick from Portfolio</strong> or{' '}
                      <strong>+ Add Role</strong>.
                    </p>
                  </div>
                ) : (
                  content.experience.map((exp, idx) => (
                    <div
                      key={exp.id}
                      className="bg-white border border-[var(--border-hairline)] p-5 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
                        <div className="flex items-center gap-2">
                          <span className="font-display font-bold type-sm text-[var(--ink-primary)]">
                            {exp.role || exp.company
                              ? `${exp.role || 'Role'}${exp.company ? ` — ${exp.company}` : ''}`
                              : `Experience #${idx + 1}`}
                          </span>
                          {exp.sourceId ? (
                            <span className="px-1.5 py-0.5 text-[11px] font-semibold bg-[#F3F0FC] text-[#4D2DB7] border border-[#4D2DB7]/25">
                              From Portfolio
                            </span>
                          ) : null}
                        </div>

                        <div className="flex items-center gap-2.5 text-xs">
                          {exp.sourceId ? (
                            <button
                              type="button"
                              disabled={resyncingId === exp.id}
                              onClick={() => void handleResyncExperience(exp)}
                              className="font-semibold text-[#4D2DB7] hover:text-[#24125E] disabled:opacity-50 cursor-pointer"
                            >
                              {resyncingId === exp.id ? 'Syncing...' : 'Re-sync'}
                            </button>
                          ) : null}
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() =>
                              updateContent((prev) => ({
                                ...prev,
                                experience: moveItem(prev.experience, idx, -1),
                              }))
                            }
                            className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)] disabled:opacity-35 cursor-pointer"
                          >
                            Up
                          </button>
                          <button
                            type="button"
                            disabled={idx === content.experience.length - 1}
                            onClick={() =>
                              updateContent((prev) => ({
                                ...prev,
                                experience: moveItem(prev.experience, idx, 1),
                              }))
                            }
                            className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)] disabled:opacity-35 cursor-pointer"
                          >
                            Down
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateContent((prev) => ({
                                ...prev,
                                experience: prev.experience.filter(
                                  (e) => e.id !== exp.id
                                ),
                              }))
                            }
                            className="font-medium text-rose-700 hover:text-rose-900 cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div className="space-y-1">
                          <label className={labelClass}>Role / Job Title</label>
                          <input
                            type="text"
                            value={exp.role}
                            onChange={(e) =>
                              updateContent((prev) => ({
                                ...prev,
                                experience: prev.experience.map((item) =>
                                  item.id === exp.id
                                    ? { ...item, role: e.target.value }
                                    : item
                                ),
                              }))
                            }
                            placeholder="Senior Android Engineer"
                            className={inputClass}
                          />
                        </div>

                        <div className="space-y-1">
                          <label className={labelClass}>Company</label>
                          <input
                            type="text"
                            value={exp.company}
                            onChange={(e) =>
                              updateContent((prev) => ({
                                ...prev,
                                experience: prev.experience.map((item) =>
                                  item.id === exp.id
                                    ? { ...item, company: e.target.value }
                                    : item
                                ),
                              }))
                            }
                            placeholder="Company name"
                            className={inputClass}
                          />
                        </div>

                        <div className="space-y-1">
                          <label className={labelClass}>Start Date</label>
                          <input
                            type="text"
                            value={exp.startDate}
                            onChange={(e) =>
                              updateContent((prev) => ({
                                ...prev,
                                experience: prev.experience.map((item) =>
                                  item.id === exp.id
                                    ? { ...item, startDate: e.target.value }
                                    : item
                                ),
                              }))
                            }
                            placeholder="Jan 2023"
                            className={inputClass}
                          />
                        </div>

                        <div className="space-y-1">
                          <label className={labelClass}>End Date</label>
                          <div className="flex items-center gap-3">
                            <input
                              type="text"
                              disabled={exp.isCurrent}
                              value={exp.isCurrent ? 'Present' : exp.endDate}
                              onChange={(e) =>
                                updateContent((prev) => ({
                                  ...prev,
                                  experience: prev.experience.map((item) =>
                                    item.id === exp.id
                                      ? { ...item, endDate: e.target.value }
                                      : item
                                  ),
                                }))
                              }
                              placeholder="Dec 2025"
                              className={`${inputClass} disabled:opacity-50`}
                            />
                            <label className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-primary)] shrink-0 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={exp.isCurrent}
                                onChange={(e) =>
                                  updateContent((prev) => ({
                                    ...prev,
                                    experience: prev.experience.map((item) =>
                                      item.id === exp.id
                                        ? {
                                            ...item,
                                            isCurrent: e.target.checked,
                                          }
                                        : item
                                    ),
                                  }))
                                }
                                className="w-4 h-4 accent-[#4D2DB7]"
                              />
                              Current
                            </label>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className={labelClass}>Location (optional)</label>
                        <input
                          type="text"
                          value={exp.location}
                          onChange={(e) =>
                            updateContent((prev) => ({
                              ...prev,
                              experience: prev.experience.map((item) =>
                                item.id === exp.id
                                  ? { ...item, location: e.target.value }
                                  : item
                              ),
                            }))
                          }
                          placeholder="Remote / Bandung, Indonesia"
                          className={inputClass}
                        />
                      </div>

                      <div className="space-y-1">
                        <label className={labelClass}>Summary (optional)</label>
                        <textarea
                          rows={2}
                          value={exp.summary}
                          onChange={(e) =>
                            updateContent((prev) => ({
                              ...prev,
                              experience: prev.experience.map((item) =>
                                item.id === exp.id
                                  ? { ...item, summary: e.target.value }
                                  : item
                              ),
                            }))
                          }
                          placeholder="Brief role scope..."
                          className={`${inputClass} resize-y`}
                        />
                      </div>

                      <div className="space-y-1">
                        <label className={labelClass}>
                          Impact Highlights (one bullet per line)
                        </label>
                        <LinesTextarea
                          rows={4}
                          items={exp.highlights}
                          onChange={(highlights) =>
                            updateContent((prev) => ({
                              ...prev,
                              experience: prev.experience.map((item) =>
                                item.id === exp.id
                                  ? { ...item, highlights }
                                  : item
                              ),
                            }))
                          }
                          placeholder="Reduced cold start time by 42% through baseline profiles&#10;Led migration of 35+ screens to Jetpack Compose..."
                          className={`${inputClass} resize-y`}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : null}

            {/* TAB 3: SKILLS */}
            {activeTab === 'skills' ? (
              <div className="space-y-4">
                <div className="bg-white border border-[var(--border-hairline)] p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display font-bold type-body text-[var(--ink-primary)]">
                      Technical Skills ({content.skillGroups.length})
                    </h2>
                    <p className="text-xs text-[var(--ink-muted)]">
                      Cherry-pick categories or individual skills from your
                      portfolio, or create custom groups.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPickerMode('skills')}
                      className="px-3.5 py-2 bg-[#E8B50D] hover:bg-[#F3C42B] text-[#120F1D] text-xs font-semibold transition-colors duration-200 cursor-pointer"
                    >
                      Cherry-pick from Portfolio
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateContent((prev) => ({
                          ...prev,
                          skillGroups: [
                            ...prev.skillGroups,
                            { id: createClientId(), category: '', items: [] },
                          ],
                        }))
                      }
                      className="px-3.5 py-2 bg-[#4D2DB7] hover:bg-[#3A2093] text-white text-xs font-semibold transition-colors duration-200 cursor-pointer"
                    >
                      + Add Skill Group
                    </button>
                  </div>
                </div>

                {content.skillGroups.length === 0 ? (
                  <div className="bg-white border border-[var(--border-hairline)] p-8 text-center">
                    <p className="type-sm text-[var(--ink-muted)]">
                      No skill groups yet. Use{' '}
                      <strong>Cherry-pick from Portfolio</strong> or{' '}
                      <strong>+ Add Skill Group</strong>.
                    </p>
                  </div>
                ) : (
                  content.skillGroups.map((group: CvSkillGroup, idx) => (
                    <div
                      key={group.id}
                      className="bg-white border border-[var(--border-hairline)] p-5 space-y-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2.5">
                        <div className="flex items-center gap-2">
                          <span className="font-display font-bold type-sm text-[var(--ink-primary)]">
                            {group.category || `Skill Group #${idx + 1}`}
                          </span>
                          {group.sourceId ? (
                            <span className="px-1.5 py-0.5 text-[11px] font-semibold bg-[#F3F0FC] text-[#4D2DB7] border border-[#4D2DB7]/25">
                              From Portfolio
                            </span>
                          ) : null}
                        </div>
                        <div className="flex items-center gap-2.5 text-xs">
                          {group.sourceId ? (
                            <button
                              type="button"
                              disabled={resyncingId === group.id}
                              onClick={() => void handleResyncSkillGroup(group)}
                              className="font-semibold text-[#4D2DB7] hover:text-[#24125E] disabled:opacity-50 cursor-pointer"
                            >
                              {resyncingId === group.id ? 'Syncing...' : 'Re-sync'}
                            </button>
                          ) : null}
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() =>
                              updateContent((prev) => ({
                                ...prev,
                                skillGroups: moveItem(prev.skillGroups, idx, -1),
                              }))
                            }
                            className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)] disabled:opacity-35 cursor-pointer"
                          >
                            Up
                          </button>
                          <button
                            type="button"
                            disabled={idx === content.skillGroups.length - 1}
                            onClick={() =>
                              updateContent((prev) => ({
                                ...prev,
                                skillGroups: moveItem(prev.skillGroups, idx, 1),
                              }))
                            }
                            className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)] disabled:opacity-35 cursor-pointer"
                          >
                            Down
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateContent((prev) => ({
                                ...prev,
                                skillGroups: prev.skillGroups.filter(
                                  (g) => g.id !== group.id
                                ),
                              }))
                            }
                            className="font-medium text-rose-700 hover:text-rose-900 cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className={labelClass}>Category Name</label>
                        <input
                          type="text"
                          value={group.category}
                          onChange={(e) =>
                            updateContent((prev) => ({
                              ...prev,
                              skillGroups: prev.skillGroups.map((g) =>
                                g.id === group.id
                                  ? { ...g, category: e.target.value }
                                  : g
                              ),
                            }))
                          }
                          placeholder="e.g. Languages & Frameworks"
                          className={inputClass}
                        />
                      </div>

                      <div className="space-y-1">
                        <label className={labelClass}>
                          Skills (comma-separated)
                        </label>
                        <CommaListInput
                          items={group.items}
                          onChange={(items) =>
                            updateContent((prev) => ({
                              ...prev,
                              skillGroups: prev.skillGroups.map((g) =>
                                g.id === group.id ? { ...g, items } : g
                              ),
                            }))
                          }
                          placeholder="Kotlin, Jetpack Compose, Coroutines, Flow, Hilt, KMP"
                          className={inputClass}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : null}

            {/* TAB 4: PROJECTS */}
            {activeTab === 'projects' ? (
              <div className="space-y-4">
                <div className="bg-white border border-[var(--border-hairline)] p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display font-bold type-body text-[var(--ink-primary)]">
                      Selected Projects ({content.projects.length})
                    </h2>
                    <p className="text-xs text-[var(--ink-muted)]">
                      Cherry-pick relevant portfolio projects or add custom ones.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPickerMode('projects')}
                      className="px-3.5 py-2 bg-[#E8B50D] hover:bg-[#F3C42B] text-[#120F1D] text-xs font-semibold transition-colors duration-200 cursor-pointer"
                    >
                      Cherry-pick from Portfolio
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateContent((prev) => ({
                          ...prev,
                          projects: [
                            ...prev.projects,
                            {
                              id: createClientId(),
                              name: '',
                              role: '',
                              date: '',
                              url: '',
                              techStack: '',
                              description: '',
                              challenge: '',
                              solution: '',
                              highlights: [],
                            },
                          ],
                        }))
                      }
                      className="px-3.5 py-2 bg-[#4D2DB7] hover:bg-[#3A2093] text-white text-xs font-semibold transition-colors duration-200 cursor-pointer"
                    >
                      + Add Project
                    </button>
                  </div>
                </div>

                {content.projects.length === 0 ? (
                  <div className="bg-white border border-[var(--border-hairline)] p-8 text-center">
                    <p className="type-sm text-[var(--ink-muted)]">
                      No projects added yet. Use{' '}
                      <strong>Cherry-pick from Portfolio</strong> or{' '}
                      <strong>+ Add Project</strong>.
                    </p>
                  </div>
                ) : (
                  content.projects.map((proj, idx) => (
                    <div
                      key={proj.id}
                      className="bg-white border border-[var(--border-hairline)] p-5 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
                        <div className="flex items-center gap-2">
                          <span className="font-display font-bold type-sm text-[var(--ink-primary)]">
                            {proj.name || `Project #${idx + 1}`}
                          </span>
                          {proj.sourceId ? (
                            <span className="px-1.5 py-0.5 text-[11px] font-semibold bg-[#F3F0FC] text-[#4D2DB7] border border-[#4D2DB7]/25">
                              From Portfolio
                            </span>
                          ) : null}
                        </div>
                        <div className="flex items-center gap-2.5 text-xs">
                          {proj.sourceId ? (
                            <button
                              type="button"
                              disabled={resyncingId === proj.id}
                              onClick={() => void handleResyncProject(proj)}
                              className="font-semibold text-[#4D2DB7] hover:text-[#24125E] disabled:opacity-50 cursor-pointer"
                            >
                              {resyncingId === proj.id ? 'Syncing...' : 'Re-sync'}
                            </button>
                          ) : null}
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() =>
                              updateContent((prev) => ({
                                ...prev,
                                projects: moveItem(prev.projects, idx, -1),
                              }))
                            }
                            className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)] disabled:opacity-35 cursor-pointer"
                          >
                            Up
                          </button>
                          <button
                            type="button"
                            disabled={idx === content.projects.length - 1}
                            onClick={() =>
                              updateContent((prev) => ({
                                ...prev,
                                projects: moveItem(prev.projects, idx, 1),
                              }))
                            }
                            className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)] disabled:opacity-35 cursor-pointer"
                          >
                            Down
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateContent((prev) => ({
                                ...prev,
                                projects: prev.projects.filter(
                                  (p) => p.id !== proj.id
                                ),
                              }))
                            }
                            className="font-medium text-rose-700 hover:text-rose-900 cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div className="space-y-1">
                          <label className={labelClass}>Project Name</label>
                          <input
                            type="text"
                            value={proj.name}
                            onChange={(e) =>
                              updateContent((prev) => ({
                                ...prev,
                                projects: prev.projects.map((p) =>
                                  p.id === proj.id
                                    ? { ...p, name: e.target.value }
                                    : p
                                ),
                              }))
                            }
                            className={inputClass}
                          />
                        </div>

                        <div className="space-y-1">
                          <label className={labelClass}>
                            Role / Subtitle (optional)
                          </label>
                          <input
                            type="text"
                            value={proj.role}
                            onChange={(e) =>
                              updateContent((prev) => ({
                                ...prev,
                                projects: prev.projects.map((p) =>
                                  p.id === proj.id
                                    ? { ...p, role: e.target.value }
                                    : p
                                ),
                              }))
                            }
                            placeholder="Lead Android Engineer / Clean Architecture"
                            className={inputClass}
                          />
                        </div>

                        <div className="space-y-1">
                          <label className={labelClass}>Date / Year</label>
                          <input
                            type="text"
                            value={proj.date}
                            onChange={(e) =>
                              updateContent((prev) => ({
                                ...prev,
                                projects: prev.projects.map((p) =>
                                  p.id === proj.id
                                    ? { ...p, date: e.target.value }
                                    : p
                                ),
                              }))
                            }
                            placeholder="2025"
                            className={inputClass}
                          />
                        </div>

                        <div className="space-y-1">
                          <label className={labelClass}>Project URL</label>
                          <input
                            type="text"
                            value={proj.url}
                            onChange={(e) =>
                              updateContent((prev) => ({
                                ...prev,
                                projects: prev.projects.map((p) =>
                                  p.id === proj.id
                                    ? { ...p, url: e.target.value }
                                    : p
                                ),
                              }))
                            }
                            placeholder="https://play.google.com/..."
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className={labelClass}>Tech Stack</label>
                        <input
                          type="text"
                          value={proj.techStack}
                          onChange={(e) =>
                            updateContent((prev) => ({
                              ...prev,
                              projects: prev.projects.map((p) =>
                                p.id === proj.id
                                  ? { ...p, techStack: e.target.value }
                                  : p
                              ),
                            }))
                          }
                          placeholder="Kotlin, Jetpack Compose, Room, Ktor"
                          className={inputClass}
                        />
                      </div>

                      <div className="space-y-1">
                        <label className={labelClass}>Description</label>
                        <textarea
                          rows={2}
                          value={proj.description}
                          onChange={(e) =>
                            updateContent((prev) => ({
                              ...prev,
                              projects: prev.projects.map((p) =>
                                p.id === proj.id
                                  ? { ...p, description: e.target.value }
                                  : p
                              ),
                            }))
                          }
                          className={`${inputClass} resize-y`}
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div className="space-y-1">
                          <label className={labelClass}>
                            Challenge / Problem (1 bullet, optional)
                          </label>
                          <textarea
                            rows={3}
                            value={proj.challenge}
                            onChange={(e) =>
                              updateContent((prev) => ({
                                ...prev,
                                projects: prev.projects.map((p) =>
                                  p.id === proj.id
                                    ? { ...p, challenge: e.target.value }
                                    : p
                                ),
                              }))
                            }
                            placeholder="Imported from 'The challenge'. Renders as one bullet point..."
                            className={`${inputClass} resize-y`}
                          />
                        </div>

                        <div className="space-y-1">
                          <label className={labelClass}>
                            Solution (1 bullet, optional)
                          </label>
                          <textarea
                            rows={3}
                            value={proj.solution}
                            onChange={(e) =>
                              updateContent((prev) => ({
                                ...prev,
                                projects: prev.projects.map((p) =>
                                  p.id === proj.id
                                    ? { ...p, solution: e.target.value }
                                    : p
                                ),
                              }))
                            }
                            placeholder="Imported from 'The solution'. Renders as one bullet point..."
                            className={`${inputClass} resize-y`}
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className={labelClass}>
                          Additional Details / Highlights (one bullet per line)
                        </label>
                        <LinesTextarea
                          rows={3}
                          items={proj.highlights}
                          onChange={(highlights) =>
                            updateContent((prev) => ({
                              ...prev,
                              projects: prev.projects.map((p) =>
                                p.id === proj.id ? { ...p, highlights } : p
                              ),
                            }))
                          }
                          placeholder="Add further details, impact metrics, or extra bullet points (one per line)..."
                          className={`${inputClass} resize-y`}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : null}

            {/* TAB 5: EDUCATION */}
            {activeTab === 'education' ? (
              <div className="space-y-4">
                <div className="bg-white border border-[var(--border-hairline)] p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display font-bold type-body text-[var(--ink-primary)]">
                      Education ({content.education.length})
                    </h2>
                    <p className="text-xs text-[var(--ink-muted)]">
                      Cherry-pick education records from your portfolio or add
                      custom entries.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPickerMode('education')}
                      className="px-3.5 py-2 bg-[#E8B50D] hover:bg-[#F3C42B] text-[#120F1D] text-xs font-semibold transition-colors duration-200 cursor-pointer"
                    >
                      Cherry-pick from Portfolio
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateContent((prev) => ({
                          ...prev,
                          education: [
                            ...prev.education,
                            {
                              id: createClientId(),
                              institution: '',
                              degree: '',
                              fieldOfStudy: '',
                              location: '',
                              startDate: '',
                              endDate: '',
                              isCurrent: false,
                              gpa: '',
                              highlights: [],
                            },
                          ],
                        }))
                      }
                      className="px-3.5 py-2 bg-[#4D2DB7] hover:bg-[#3A2093] text-white text-xs font-semibold transition-colors duration-200 cursor-pointer"
                    >
                      + Add Education
                    </button>
                  </div>
                </div>

                {content.education.length === 0 ? (
                  <div className="bg-white border border-[var(--border-hairline)] p-8 text-center">
                    <p className="type-sm text-[var(--ink-muted)]">
                      No education entries yet. Use{' '}
                      <strong>Cherry-pick from Portfolio</strong> or{' '}
                      <strong>+ Add Education</strong>.
                    </p>
                  </div>
                ) : (
                  content.education.map((ed: CvEducationItem, idx) => (
                    <div
                      key={ed.id}
                      className="bg-white border border-[var(--border-hairline)] p-5 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
                        <div className="flex items-center gap-2">
                          <span className="font-display font-bold type-sm text-[var(--ink-primary)]">
                            {ed.institution || `Education #${idx + 1}`}
                          </span>
                          {ed.sourceId ? (
                            <span className="px-1.5 py-0.5 text-[11px] font-semibold bg-[#F3F0FC] text-[#4D2DB7] border border-[#4D2DB7]/25">
                              From Portfolio
                            </span>
                          ) : null}
                        </div>
                        <div className="flex items-center gap-2.5 text-xs">
                          {ed.sourceId ? (
                            <button
                              type="button"
                              disabled={resyncingId === ed.id}
                              onClick={() => void handleResyncEducation(ed)}
                              className="font-semibold text-[#4D2DB7] hover:text-[#24125E] disabled:opacity-50 cursor-pointer"
                            >
                              {resyncingId === ed.id ? 'Syncing...' : 'Re-sync'}
                            </button>
                          ) : null}
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() =>
                              updateContent((prev) => ({
                                ...prev,
                                education: moveItem(prev.education, idx, -1),
                              }))
                            }
                            className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)] disabled:opacity-35 cursor-pointer"
                          >
                            Up
                          </button>
                          <button
                            type="button"
                            disabled={idx === content.education.length - 1}
                            onClick={() =>
                              updateContent((prev) => ({
                                ...prev,
                                education: moveItem(prev.education, idx, 1),
                              }))
                            }
                            className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)] disabled:opacity-35 cursor-pointer"
                          >
                            Down
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateContent((prev) => ({
                                ...prev,
                                education: prev.education.filter(
                                  (item) => item.id !== ed.id
                                ),
                              }))
                            }
                            className="font-medium text-rose-700 hover:text-rose-900 cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div className="space-y-1 sm:col-span-2">
                          <label className={labelClass}>Institution</label>
                          <input
                            type="text"
                            value={ed.institution}
                            onChange={(e) =>
                              updateContent((prev) => ({
                                ...prev,
                                education: prev.education.map((item) =>
                                  item.id === ed.id
                                    ? { ...item, institution: e.target.value }
                                    : item
                                ),
                              }))
                            }
                            className={inputClass}
                          />
                        </div>

                        <div className="space-y-1">
                          <label className={labelClass}>Degree</label>
                          <input
                            type="text"
                            value={ed.degree}
                            onChange={(e) =>
                              updateContent((prev) => ({
                                ...prev,
                                education: prev.education.map((item) =>
                                  item.id === ed.id
                                    ? { ...item, degree: e.target.value }
                                    : item
                                ),
                              }))
                            }
                            placeholder="Bachelor of Science"
                            className={inputClass}
                          />
                        </div>

                        <div className="space-y-1">
                          <label className={labelClass}>Field of Study</label>
                          <input
                            type="text"
                            value={ed.fieldOfStudy}
                            onChange={(e) =>
                              updateContent((prev) => ({
                                ...prev,
                                education: prev.education.map((item) =>
                                  item.id === ed.id
                                    ? { ...item, fieldOfStudy: e.target.value }
                                    : item
                                ),
                              }))
                            }
                            placeholder="Computer Science"
                            className={inputClass}
                          />
                        </div>

                        <div className="space-y-1">
                          <label className={labelClass}>Start Date</label>
                          <input
                            type="text"
                            value={ed.startDate}
                            onChange={(e) =>
                              updateContent((prev) => ({
                                ...prev,
                                education: prev.education.map((item) =>
                                  item.id === ed.id
                                    ? { ...item, startDate: e.target.value }
                                    : item
                                ),
                              }))
                            }
                            placeholder="2018"
                            className={inputClass}
                          />
                        </div>

                        <div className="space-y-1">
                          <label className={labelClass}>End Date</label>
                          <div className="flex items-center gap-3">
                            <input
                              type="text"
                              disabled={ed.isCurrent}
                              value={ed.isCurrent ? 'Present' : ed.endDate}
                              onChange={(e) =>
                                updateContent((prev) => ({
                                  ...prev,
                                  education: prev.education.map((item) =>
                                    item.id === ed.id
                                      ? { ...item, endDate: e.target.value }
                                      : item
                                  ),
                                }))
                              }
                              placeholder="2022"
                              className={`${inputClass} disabled:opacity-50`}
                            />
                            <label className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-primary)] shrink-0 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={ed.isCurrent}
                                onChange={(e) =>
                                  updateContent((prev) => ({
                                    ...prev,
                                    education: prev.education.map((item) =>
                                      item.id === ed.id
                                        ? {
                                            ...item,
                                            isCurrent: e.target.checked,
                                          }
                                        : item
                                    ),
                                  }))
                                }
                                className="w-4 h-4 accent-[#4D2DB7]"
                              />
                              Current
                            </label>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className={labelClass}>Location (optional)</label>
                          <input
                            type="text"
                            value={ed.location}
                            onChange={(e) =>
                              updateContent((prev) => ({
                                ...prev,
                                education: prev.education.map((item) =>
                                  item.id === ed.id
                                    ? { ...item, location: e.target.value }
                                    : item
                                ),
                              }))
                            }
                            className={inputClass}
                          />
                        </div>

                        <div className="space-y-1">
                          <label className={labelClass}>GPA / Grade (optional)</label>
                          <input
                            type="text"
                            value={ed.gpa}
                            onChange={(e) =>
                              updateContent((prev) => ({
                                ...prev,
                                education: prev.education.map((item) =>
                                  item.id === ed.id
                                    ? { ...item, gpa: e.target.value }
                                    : item
                                ),
                              }))
                            }
                            placeholder="GPA 3.85 / 4.00"
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className={labelClass}>
                          Highlights / Relevant Coursework (one per line)
                        </label>
                        <LinesTextarea
                          rows={2}
                          items={ed.highlights}
                          onChange={(highlights) =>
                            updateContent((prev) => ({
                              ...prev,
                              education: prev.education.map((item) =>
                                item.id === ed.id
                                  ? { ...item, highlights }
                                  : item
                              ),
                            }))
                          }
                          className={`${inputClass} resize-y`}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : null}

            {/* TAB 6: EXTRAS & SECTION ORDER */}
            {activeTab === 'extras' ? (
              <div className="space-y-6">
                {/* Section Ordering & Visibility */}
                <section className="bg-white border border-[var(--border-hairline)] p-5 space-y-3">
                  <div>
                    <h2 className="font-display font-bold type-body text-[var(--ink-primary)]">
                      Section Order &amp; Visibility
                    </h2>
                    <p className="text-xs text-[var(--ink-muted)]">
                      Control the vertical order of sections on your CV. Empty
                      sections are hidden automatically.
                    </p>
                  </div>

                  <div className="divide-y divide-[var(--border-hairline)] border border-[var(--border-hairline)]">
                    {content.sectionOrder.map((key, idx) => {
                      const isHidden = content.hiddenSections.includes(key);
                      return (
                        <div
                          key={key}
                          className="px-4 py-2.5 flex items-center justify-between gap-3 bg-white"
                        >
                          <label className="flex items-center gap-2.5 type-sm font-medium text-[var(--ink-primary)] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={!isHidden}
                              onChange={() => toggleSectionVisibility(key)}
                              className="w-4 h-4 accent-[#4D2DB7]"
                            />
                            <span className={isHidden ? 'line-through opacity-50' : ''}>
                              {SECTION_LABELS[key]}
                            </span>
                          </label>

                          <div className="flex items-center gap-2.5 text-xs">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() =>
                                updateContent((prev) => ({
                                  ...prev,
                                  sectionOrder: moveItem(
                                    prev.sectionOrder,
                                    idx,
                                    -1
                                  ),
                                }))
                              }
                              className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)] disabled:opacity-35 cursor-pointer"
                            >
                              Up
                            </button>
                            <button
                              type="button"
                              disabled={idx === content.sectionOrder.length - 1}
                              onClick={() =>
                                updateContent((prev) => ({
                                  ...prev,
                                  sectionOrder: moveItem(
                                    prev.sectionOrder,
                                    idx,
                                    1
                                  ),
                                }))
                              }
                              className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)] disabled:opacity-35 cursor-pointer"
                            >
                              Down
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Certifications */}
                <section className="bg-white border border-[var(--border-hairline)] p-5 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display font-bold type-body text-[var(--ink-primary)]">
                      Certifications ({content.certifications.length})
                    </h2>
                    <button
                      type="button"
                      onClick={() =>
                        updateContent((prev) => ({
                          ...prev,
                          certifications: [
                            ...prev.certifications,
                            {
                              id: createClientId(),
                              name: '',
                              issuer: '',
                              date: '',
                              url: '',
                            },
                          ],
                        }))
                      }
                      className="text-xs font-semibold text-[#4D2DB7] hover:text-[#24125E] cursor-pointer"
                    >
                      + Add Certification
                    </button>
                  </div>

                  {content.certifications.map((cert: CvCertificationItem) => (
                    <div
                      key={cert.id}
                      className="p-3.5 border border-[var(--border-hairline)] space-y-2.5"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          value={cert.name}
                          onChange={(e) =>
                            updateContent((prev) => ({
                              ...prev,
                              certifications: prev.certifications.map((c) =>
                                c.id === cert.id
                                  ? { ...c, name: e.target.value }
                                  : c
                              ),
                            }))
                          }
                          placeholder="Certification Name"
                          className={inputClass}
                        />
                        <input
                          type="text"
                          value={cert.issuer}
                          onChange={(e) =>
                            updateContent((prev) => ({
                              ...prev,
                              certifications: prev.certifications.map((c) =>
                                c.id === cert.id
                                  ? { ...c, issuer: e.target.value }
                                  : c
                              ),
                            }))
                          }
                          placeholder="Issuer (e.g. Google)"
                          className={inputClass}
                        />
                        <input
                          type="text"
                          value={cert.date}
                          onChange={(e) =>
                            updateContent((prev) => ({
                              ...prev,
                              certifications: prev.certifications.map((c) =>
                                c.id === cert.id
                                  ? { ...c, date: e.target.value }
                                  : c
                              ),
                            }))
                          }
                          placeholder="Date (e.g. 2024)"
                          className={inputClass}
                        />
                        <input
                          type="text"
                          value={cert.url}
                          onChange={(e) =>
                            updateContent((prev) => ({
                              ...prev,
                              certifications: prev.certifications.map((c) =>
                                c.id === cert.id
                                  ? { ...c, url: e.target.value }
                                  : c
                              ),
                            }))
                          }
                          placeholder="Credential URL (optional)"
                          className={inputClass}
                        />
                      </div>
                      <div className="text-right">
                        <button
                          type="button"
                          onClick={() =>
                            updateContent((prev) => ({
                              ...prev,
                              certifications: prev.certifications.filter(
                                (c) => c.id !== cert.id
                              ),
                            }))
                          }
                          className="text-xs font-medium text-rose-700 hover:text-rose-900 cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </section>

                {/* Languages */}
                <section className="bg-white border border-[var(--border-hairline)] p-5 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display font-bold type-body text-[var(--ink-primary)]">
                      Languages ({content.languages.length})
                    </h2>
                    <button
                      type="button"
                      onClick={() =>
                        updateContent((prev) => ({
                          ...prev,
                          languages: [
                            ...prev.languages,
                            {
                              id: createClientId(),
                              name: '',
                              proficiency: '',
                            },
                          ],
                        }))
                      }
                      className="text-xs font-semibold text-[#4D2DB7] hover:text-[#24125E] cursor-pointer"
                    >
                      + Add Language
                    </button>
                  </div>

                  {content.languages.map((lang: CvLanguageItem) => (
                    <div
                      key={lang.id}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                    >
                      <input
                        type="text"
                        value={lang.name}
                        onChange={(e) =>
                          updateContent((prev) => ({
                            ...prev,
                            languages: prev.languages.map((l) =>
                              l.id === lang.id
                                ? { ...l, name: e.target.value }
                                : l
                            ),
                          }))
                        }
                        placeholder="English"
                        className={`${inputClass} sm:col-span-5`}
                      />
                      <input
                        type="text"
                        value={lang.proficiency}
                        onChange={(e) =>
                          updateContent((prev) => ({
                            ...prev,
                            languages: prev.languages.map((l) =>
                              l.id === lang.id
                                ? { ...l, proficiency: e.target.value }
                                : l
                            ),
                          }))
                        }
                        placeholder="Professional Working Proficiency"
                        className={`${inputClass} sm:col-span-5`}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateContent((prev) => ({
                            ...prev,
                            languages: prev.languages.filter(
                              (l) => l.id !== lang.id
                            ),
                          }))
                        }
                        className="sm:col-span-2 text-xs font-medium text-rose-700 hover:text-rose-900 text-left sm:text-right cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </section>

                {/* Custom Sections */}
                <section className="bg-white border border-[var(--border-hairline)] p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-display font-bold type-body text-[var(--ink-primary)]">
                        Custom Sections ({content.customSections.length})
                      </h2>
                      <p className="text-xs text-[var(--ink-muted)]">
                        Awards, Publications, Speaking, or Open Source.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateContent((prev) => ({
                          ...prev,
                          customSections: [
                            ...prev.customSections,
                            {
                              id: createClientId(),
                              title: 'Awards & Recognition',
                              items: [
                                {
                                  id: createClientId(),
                                  title: '',
                                  subtitle: '',
                                  date: '',
                                  description: '',
                                  highlights: [],
                                },
                              ],
                            },
                          ],
                        }))
                      }
                      className="text-xs font-semibold text-[#4D2DB7] hover:text-[#24125E] cursor-pointer"
                    >
                      + Add Custom Section
                    </button>
                  </div>

                  {content.customSections.map((sec: CvCustomSection) => (
                    <div
                      key={sec.id}
                      className="p-4 border border-[var(--border-hairline)] space-y-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <input
                          type="text"
                          value={sec.title}
                          onChange={(e) =>
                            updateContent((prev) => ({
                              ...prev,
                              customSections: prev.customSections.map((s) =>
                                s.id === sec.id
                                  ? { ...s, title: e.target.value }
                                  : s
                              ),
                            }))
                          }
                          placeholder="Section Heading"
                          className={`${inputClass} font-semibold`}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateContent((prev) => ({
                              ...prev,
                              customSections: prev.customSections.filter(
                                (s) => s.id !== sec.id
                              ),
                            }))
                          }
                          className="text-xs font-medium text-rose-700 hover:text-rose-900 shrink-0 cursor-pointer"
                        >
                          Delete Section
                        </button>
                      </div>

                      {sec.items.map((item) => (
                        <div
                          key={item.id}
                          className="p-3 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] space-y-2"
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            <input
                              type="text"
                              value={item.title}
                              onChange={(e) =>
                                updateContent((prev) => ({
                                  ...prev,
                                  customSections: prev.customSections.map((s) =>
                                    s.id === sec.id
                                      ? {
                                          ...s,
                                          items: s.items.map((i) =>
                                            i.id === item.id
                                              ? { ...i, title: e.target.value }
                                              : i
                                          ),
                                        }
                                      : s
                                  ),
                                }))
                              }
                              placeholder="Title"
                              className={inputClass}
                            />
                            <input
                              type="text"
                              value={item.subtitle}
                              onChange={(e) =>
                                updateContent((prev) => ({
                                  ...prev,
                                  customSections: prev.customSections.map((s) =>
                                    s.id === sec.id
                                      ? {
                                          ...s,
                                          items: s.items.map((i) =>
                                            i.id === item.id
                                              ? {
                                                  ...i,
                                                  subtitle: e.target.value,
                                                }
                                              : i
                                          ),
                                        }
                                      : s
                                  ),
                                }))
                              }
                              placeholder="Subtitle / Org"
                              className={inputClass}
                            />
                            <input
                              type="text"
                              value={item.date}
                              onChange={(e) =>
                                updateContent((prev) => ({
                                  ...prev,
                                  customSections: prev.customSections.map((s) =>
                                    s.id === sec.id
                                      ? {
                                          ...s,
                                          items: s.items.map((i) =>
                                            i.id === item.id
                                              ? { ...i, date: e.target.value }
                                              : i
                                          ),
                                        }
                                      : s
                                  ),
                                }))
                              }
                              placeholder="Date"
                              className={inputClass}
                            />
                          </div>
                          <textarea
                            rows={2}
                            value={item.description}
                            onChange={(e) =>
                              updateContent((prev) => ({
                                ...prev,
                                customSections: prev.customSections.map((s) =>
                                  s.id === sec.id
                                    ? {
                                        ...s,
                                        items: s.items.map((i) =>
                                          i.id === item.id
                                            ? {
                                                ...i,
                                                description: e.target.value,
                                              }
                                            : i
                                        ),
                                      }
                                    : s
                                ),
                              }))
                            }
                            placeholder="Description (optional)"
                            className={`${inputClass} resize-y`}
                          />
                          <div className="text-right">
                            <button
                              type="button"
                              onClick={() =>
                                updateContent((prev) => ({
                                  ...prev,
                                  customSections: prev.customSections.map((s) =>
                                    s.id === sec.id
                                      ? {
                                          ...s,
                                          items: s.items.filter(
                                            (i) => i.id !== item.id
                                          ),
                                        }
                                      : s
                                  ),
                                }))
                              }
                              className="text-xs font-medium text-rose-700 hover:text-rose-900 cursor-pointer"
                            >
                              Remove item
                            </button>
                          </div>
                        </div>
                      ))}

                      <button
                        type="button"
                        onClick={() =>
                          updateContent((prev) => ({
                            ...prev,
                            customSections: prev.customSections.map((s) =>
                              s.id === sec.id
                                ? {
                                    ...s,
                                    items: [
                                      ...s.items,
                                      {
                                        id: createClientId(),
                                        title: '',
                                        subtitle: '',
                                        date: '',
                                        description: '',
                                        highlights: [],
                                      },
                                    ],
                                  }
                                : s
                            ),
                          }))
                        }
                        className="text-xs font-semibold text-[#4D2DB7] hover:text-[#24125E] cursor-pointer"
                      >
                        + Add item to {sec.title || 'section'}
                      </button>
                    </div>
                  ))}
                </section>
              </div>
            ) : null}

            {/* TAB 7: LAYOUT & STYLE */}
            {activeTab === 'style' ? (
              <div className="space-y-6">
                {(() => {
                  const style: CvStyleSettings =
                    content.style ?? DEFAULT_CV_STYLE;
                  const updateStyle = (patch: Partial<CvStyleSettings>) => {
                    updateContent((prev) => ({
                      ...prev,
                      style: { ...(prev.style ?? DEFAULT_CV_STYLE), ...patch },
                    }));
                  };
                  const isPresetActive = (
                    preset: CvStyleSettings
                  ): boolean =>
                    (Object.keys(preset) as (keyof CvStyleSettings)[]).every(
                      (k) => Math.abs((style[k] ?? DEFAULT_CV_STYLE[k]) - preset[k]) < 0.0001
                    );

                  return (
                    <>
                      <section className="bg-white border border-[var(--border-hairline)] p-6 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-3">
                          <div>
                            <h2 className="font-display font-bold type-body text-[var(--ink-primary)]">
                              Density Presets
                            </h2>
                            <p className="text-xs text-[var(--ink-muted)]">
                              Quick starting points — fine-tune any slider below.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => updateStyle({ ...DEFAULT_CV_STYLE })}
                            className="text-xs font-semibold text-[var(--ink-muted)] hover:text-[#4D2DB7] cursor-pointer"
                          >
                            Reset defaults
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-[var(--border-hairline)] border border-[var(--border-hairline)]">
                          {(
                            Object.keys(
                              CV_STYLE_PRESETS
                            ) as (keyof typeof CV_STYLE_PRESETS)[]
                          ).map((key) => {
                            const preset = CV_STYLE_PRESETS[key];
                            const active = isPresetActive(preset.style);
                            return (
                              <button
                                key={key}
                                type="button"
                                onClick={() =>
                                  updateStyle({ ...preset.style })
                                }
                                className={`p-3.5 text-left transition-colors duration-150 cursor-pointer space-y-1 ${
                                  active
                                    ? 'bg-[#4D2DB7] text-white'
                                    : 'bg-white text-[var(--ink-primary)] hover:bg-[var(--bg-surface-muted)]'
                                }`}
                              >
                                <p className="text-xs font-bold">
                                  {preset.label}
                                </p>
                                <p
                                  className={`text-[11px] leading-snug ${
                                    active
                                      ? 'text-white/80'
                                      : 'text-[var(--ink-muted)]'
                                  }`}
                                >
                                  {preset.description}
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      </section>

                      <section className="bg-white border border-[var(--border-hairline)] p-6 space-y-5">
                        <h2 className="font-display font-bold type-body text-[var(--ink-primary)] border-b border-[var(--border-hairline)] pb-3">
                          Page Margins &amp; Spacing
                        </h2>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                          <StyleSlider
                            label="Top & Bottom Margin"
                            value={style.marginY}
                            min={6}
                            max={24}
                            step={1}
                            unit="mm"
                            hint="Applied to screen preview and @page PDF print."
                            onChange={(v) => updateStyle({ marginY: v })}
                          />
                          <StyleSlider
                            label="Left & Right Margin"
                            value={style.marginX}
                            min={8}
                            max={26}
                            step={1}
                            unit="mm"
                            hint="Applied to screen preview and @page PDF print."
                            onChange={(v) => updateStyle({ marginX: v })}
                          />
                          <StyleSlider
                            label="Header Bottom Padding"
                            value={style.headerPaddingBottom}
                            min={6}
                            max={28}
                            step={1}
                            unit="px"
                            onChange={(v) =>
                              updateStyle({ headerPaddingBottom: v })
                            }
                          />
                          <StyleSlider
                            label="Section Gap"
                            value={style.sectionGap}
                            min={8}
                            max={32}
                            step={1}
                            unit="px"
                            onChange={(v) => updateStyle({ sectionGap: v })}
                          />
                          <StyleSlider
                            label="Entry Gap"
                            value={style.entryGap}
                            min={4}
                            max={24}
                            step={1}
                            unit="px"
                            onChange={(v) => updateStyle({ entryGap: v })}
                          />
                          <StyleSlider
                            label="Bullet Gap"
                            value={style.bulletGap}
                            min={0}
                            max={10}
                            step={1}
                            unit="px"
                            onChange={(v) => updateStyle({ bulletGap: v })}
                          />
                        </div>
                      </section>

                      <section className="bg-white border border-[var(--border-hairline)] p-6 space-y-5">
                        <h2 className="font-display font-bold type-body text-[var(--ink-primary)] border-b border-[var(--border-hairline)] pb-3">
                          Typography &amp; Letter Spacing
                        </h2>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                          <StyleSlider
                            label="Base Font Size"
                            value={style.fontSize}
                            min={8.5}
                            max={11.5}
                            step={0.25}
                            unit="pt"
                            hint="Headings and metadata scale proportionally."
                            onChange={(v) => updateStyle({ fontSize: v })}
                          />
                          <StyleSlider
                            label="Line Height"
                            value={style.lineHeight}
                            min={1.2}
                            max={1.8}
                            step={0.02}
                            unit=""
                            onChange={(v) => updateStyle({ lineHeight: v })}
                          />
                          <StyleSlider
                            label="Body Letter Spacing"
                            value={style.letterSpacing}
                            min={-0.02}
                            max={0.06}
                            step={0.005}
                            unit="em"
                            onChange={(v) => updateStyle({ letterSpacing: v })}
                          />
                          <StyleSlider
                            label="Heading Letter Spacing"
                            value={style.headingTracking}
                            min={0}
                            max={0.16}
                            step={0.01}
                            unit="em"
                            onChange={(v) =>
                              updateStyle({ headingTracking: v })
                            }
                          />
                        </div>
                      </section>
                    </>
                  );
                })()}
              </div>
            ) : null}
          </div>
        ) : null}

        {/* RIGHT PANE: Live ATS Preview */}
        {viewMode !== 'editor' ? (
          <div
            className={`${
              viewMode === 'split' ? 'xl:col-span-6 xl:sticky xl:top-20' : ''
            } space-y-3`}
          >
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Live ATS Preview (A4)
              </span>
              <span className="text-xs text-[var(--ink-muted)]">
                Save &amp; open <code>/cv/{sanitizeSlug(slug) || initialCv.slug}</code> to Print PDF
              </span>
            </div>

            <div className="overflow-x-auto pb-4">
              <CvDocument
                content={content}
                previewEmptyHint
                applyPrintPageMargins={false}
              />
            </div>
          </div>
        ) : null}
      </div>

      {/* Portfolio Cherry-Picker Modal */}
      {pickerMode === 'experience' ? (
        <PortfolioCherryPicker
          mode="experience"
          existingSourceIds={content.experience
            .map((e) => e.sourceId)
            .filter((id): id is string => Boolean(id))}
          onImport={handleImportExperiences}
          onClose={() => setPickerMode(null)}
        />
      ) : null}

      {pickerMode === 'projects' ? (
        <PortfolioCherryPicker
          mode="projects"
          existingSourceIds={content.projects
            .map((p) => p.sourceId)
            .filter((id): id is string => Boolean(id))}
          onImport={handleImportProjects}
          onClose={() => setPickerMode(null)}
        />
      ) : null}

      {pickerMode === 'skills' ? (
        <PortfolioCherryPicker
          mode="skills"
          existingSourceIds={content.skillGroups
            .map((g) => g.sourceId)
            .filter((id): id is string => Boolean(id))}
          onImport={handleImportSkillGroups}
          onClose={() => setPickerMode(null)}
        />
      ) : null}

      {pickerMode === 'education' ? (
        <PortfolioCherryPicker
          mode="education"
          existingSourceIds={content.education
            .map((ed) => ed.sourceId)
            .filter((id): id is string => Boolean(id))}
          onImport={handleImportEducation}
          onClose={() => setPickerMode(null)}
        />
      ) : null}
    </div>
  );
}
