'use client';

import { useState, useEffect, useMemo } from 'react';
import type {
  PortfolioExperienceSource,
  PortfolioProjectSource,
} from '@/lib/cv';
import { formatPortfolioDate } from '@/lib/cv';

interface ExperiencePickerProps {
  mode: 'experience';
  existingSourceIds: string[];
  onImport: (items: PortfolioExperienceSource[]) => void;
  onClose: () => void;
}

interface ProjectPickerProps {
  mode: 'projects';
  existingSourceIds: string[];
  onImport: (items: PortfolioProjectSource[]) => void;
  onClose: () => void;
}

type PortfolioCherryPickerProps = ExperiencePickerProps | ProjectPickerProps;

export default function PortfolioCherryPicker(props: PortfolioCherryPickerProps) {
  const { mode, existingSourceIds, onClose } = props;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [experiences, setExperiences] = useState<PortfolioExperienceSource[]>([]);
  const [projects, setProjects] = useState<PortfolioProjectSource[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const existingSet = useMemo(() => new Set(existingSourceIds), [existingSourceIds]);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const endpoint =
          mode === 'experience' ? '/api/experiences' : '/api/projects';
        const res = await fetch(endpoint);
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.error || `Failed to load ${mode}`);
        }
        if (!active) return;
        if (mode === 'experience') {
          setExperiences(json.data || []);
        } else {
          setProjects(json.data || []);
        }
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : 'Failed to load portfolio items'
        );
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [mode]);

  const filteredExperiences = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return experiences;
    return experiences.filter(
      (exp) =>
        exp.company.toLowerCase().includes(q) ||
        exp.role.toLowerCase().includes(q) ||
        (exp.description || '').toLowerCase().includes(q)
    );
  }, [experiences, query]);

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (proj) =>
        proj.title.toLowerCase().includes(q) ||
        proj.tagline.toLowerCase().includes(q) ||
        proj.description.toLowerCase().includes(q) ||
        (proj.skills || []).some((s) =>
          s.skill.name.toLowerCase().includes(q)
        )
    );
  }, [projects, query]);

  const toggleId = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAllVisible = () => {
    const visibleIds =
      mode === 'experience'
        ? filteredExperiences.map((e) => e.id)
        : filteredProjects.map((p) => p.id);
    setSelectedIds(new Set(visibleIds));
  };

  const handleConfirm = () => {
    if (mode === 'experience') {
      const chosen = experiences.filter((e) => selectedIds.has(e.id));
      props.onImport(chosen);
    } else {
      const chosen = projects.filter((p) => selectedIds.has(p.id));
      props.onImport(chosen);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#130B2E]/65 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={
        mode === 'experience'
          ? 'Cherry-pick work experience from portfolio'
          : 'Cherry-pick projects from portfolio'
      }
    >
      <div className="bg-white border border-[var(--border-hairline)] border-t-[3px] border-t-[#4D2DB7] w-full max-w-2xl max-h-[85vh] flex flex-col">
        <div className="px-6 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between gap-4">
          <div className="space-y-0.5">
            <h2 className="font-display font-bold type-body text-[var(--ink-primary)]">
              {mode === 'experience'
                ? 'Cherry-pick from Portfolio Experience'
                : 'Cherry-pick from Portfolio Projects'}
            </h2>
            <p className="type-sm text-[var(--ink-muted)]">
              Selected records are copied into this CV so you can tailor wording
              without changing your main portfolio.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="type-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer shrink-0"
          >
            Close
          </button>
        </div>

        <div className="px-6 py-3.5 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] flex flex-wrap items-center justify-between gap-3">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              mode === 'experience'
                ? 'Filter by company or role...'
                : 'Filter by title, description, or tech...'
            }
            className="flex-1 min-w-[200px] px-3.5 py-2 bg-white border border-[var(--border-hairline)] type-sm text-[var(--ink-primary)] focus:border-[#4D2DB7] focus:outline-none"
          />

          <div className="flex items-center gap-3 type-sm">
            <button
              type="button"
              onClick={handleSelectAllVisible}
              className="font-medium text-[#4D2DB7] hover:text-[#24125E] cursor-pointer"
            >
              Select all
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds(new Set())}
              className="font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              Clear
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[var(--border-hairline)]">
          {loading ? (
            <div className="p-6 type-sm text-[var(--ink-muted)]">
              Loading portfolio records...
            </div>
          ) : error ? (
            <div className="p-6 text-rose-800 type-sm">{error}</div>
          ) : mode === 'experience' ? (
            filteredExperiences.length === 0 ? (
              <div className="p-6 type-sm text-[var(--ink-muted)]">
                No work experience records found in your portfolio.
              </div>
            ) : (
              filteredExperiences.map((exp) => {
                const checked = selectedIds.has(exp.id);
                const alreadyInCv = existingSet.has(exp.id);
                const achCount = Array.isArray(exp.achievements)
                  ? exp.achievements.length
                  : 0;
                return (
                  <label
                    key={exp.id}
                    className={`flex items-start gap-4 px-6 py-4 cursor-pointer transition-colors duration-150 ${
                      checked ? 'bg-[#F3F0FC]/70' : 'hover:bg-[var(--bg-canvas)]/70'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleId(exp.id)}
                      className="mt-1 w-4 h-4 accent-[#4D2DB7] shrink-0"
                    />
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display font-bold type-sm text-[var(--ink-primary)]">
                          {exp.role}
                        </span>
                        <span className="type-sm font-semibold text-[#4D2DB7]">
                          {exp.company}
                        </span>
                        {alreadyInCv ? (
                          <span className="px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide bg-[#E8B50D]/25 text-[#120F1D] border border-[#E8B50D]">
                            Already in CV
                          </span>
                        ) : null}
                      </div>
                      <p className="text-xs text-[var(--ink-muted)] tabular-nums">
                        {formatPortfolioDate(exp.startDate)} –{' '}
                        {exp.isCurrent
                          ? 'Present'
                          : formatPortfolioDate(exp.endDate) || 'N/A'}
                        {exp.location ? ` · ${exp.location}` : ''}
                        {achCount > 0 ? ` · ${achCount} highlights` : ''}
                      </p>
                      <p className="type-sm text-[var(--ink-muted)] line-clamp-2">
                        {exp.description}
                      </p>
                    </div>
                  </label>
                );
              })
            )
          ) : filteredProjects.length === 0 ? (
            <div className="p-6 type-sm text-[var(--ink-muted)]">
              No projects found in your portfolio.
            </div>
          ) : (
            filteredProjects.map((proj) => {
              const checked = selectedIds.has(proj.id);
              const alreadyInCv = existingSet.has(proj.id);
              const tech = (proj.skills || [])
                .map((s) => s.skill.name)
                .join(', ');
              const featureCount = proj.features?.length || 0;
              return (
                <label
                  key={proj.id}
                  className={`flex items-start gap-4 px-6 py-4 cursor-pointer transition-colors duration-150 ${
                    checked ? 'bg-[#F3F0FC]/70' : 'hover:bg-[var(--bg-canvas)]/70'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleId(proj.id)}
                    className="mt-1 w-4 h-4 accent-[#4D2DB7] shrink-0"
                  />
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display font-bold type-sm text-[var(--ink-primary)]">
                        {proj.title}
                      </span>
                      {alreadyInCv ? (
                        <span className="px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide bg-[#E8B50D]/25 text-[#120F1D] border border-[#E8B50D]">
                          Already in CV
                        </span>
                      ) : null}
                    </div>
                    <p className="type-sm text-[var(--ink-muted)] line-clamp-2">
                      {proj.tagline || proj.description}
                    </p>
                    <p className="text-xs text-[var(--ink-muted)]">
                      {tech || 'No linked skills'}
                      {featureCount > 0
                        ? ` · ${featureCount} feature highlights`
                        : ''}
                    </p>
                  </div>
                </label>
              );
            })
          )}
        </div>

        <div className="px-6 py-4 border-t border-[var(--border-hairline)] bg-white flex items-center justify-between gap-4">
          <span className="type-sm text-[var(--ink-muted)] tabular-nums">
            {selectedIds.size} selected
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-[var(--border-hairline)] type-sm font-medium text-[var(--ink-primary)] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={selectedIds.size === 0}
              onClick={handleConfirm}
              className="px-5 py-2 bg-[#4D2DB7] hover:bg-[#3A2093] text-white type-sm font-semibold disabled:opacity-45 transition-colors duration-200 cursor-pointer"
            >
              Import selected ({selectedIds.size})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
