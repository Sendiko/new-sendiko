'use client';

import { useState, useEffect, useMemo } from 'react';
import type {
  CvSkillGroup,
  PortfolioEducationSource,
  PortfolioExperienceSource,
  PortfolioProjectSource,
  PortfolioSkillCategorySource,
} from '@/lib/cv';
import {
  formatPortfolioDate,
  mapPortfolioSkillCategoryToCv,
} from '@/lib/cv';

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

interface SkillsPickerProps {
  mode: 'skills';
  existingSourceIds: string[];
  onImport: (groups: CvSkillGroup[]) => void;
  onClose: () => void;
}

interface EducationPickerProps {
  mode: 'education';
  existingSourceIds: string[];
  onImport: (items: PortfolioEducationSource[]) => void;
  onClose: () => void;
}

type PortfolioCherryPickerProps =
  | ExperiencePickerProps
  | ProjectPickerProps
  | SkillsPickerProps
  | EducationPickerProps;

const MODAL_COPY: Record<
  PortfolioCherryPickerProps['mode'],
  { title: string; placeholder: string }
> = {
  experience: {
    title: 'Cherry-pick from Portfolio Experience',
    placeholder: 'Filter by company or role...',
  },
  projects: {
    title: 'Cherry-pick from Portfolio Projects',
    placeholder: 'Filter by title, description, or tech...',
  },
  skills: {
    title: 'Cherry-pick from Portfolio Skills',
    placeholder: 'Filter by category or skill name...',
  },
  education: {
    title: 'Cherry-pick from Portfolio Education',
    placeholder: 'Filter by institution, degree, or field...',
  },
};

export default function PortfolioCherryPicker(props: PortfolioCherryPickerProps) {
  const { mode, existingSourceIds, onClose } = props;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const [experiences, setExperiences] = useState<PortfolioExperienceSource[]>([]);
  const [projects, setProjects] = useState<PortfolioProjectSource[]>([]);
  const [skillCategories, setSkillCategories] = useState<
    PortfolioSkillCategorySource[]
  >([]);
  const [educationList, setEducationList] = useState<PortfolioEducationSource[]>(
    []
  );

  // Selected entity IDs (for experience / projects / education)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  // Selected individual skill IDs (for skills mode)
  const [selectedSkillIds, setSelectedSkillIds] = useState<Set<string>>(
    new Set()
  );

  const existingSet = useMemo(
    () => new Set(existingSourceIds),
    [existingSourceIds]
  );

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const endpointMap = {
          experience: '/api/experiences',
          projects: '/api/projects',
          skills: '/api/skills',
          education: '/api/education',
        } as const;

        const res = await fetch(endpointMap[mode]);
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.error || `Failed to load ${mode}`);
        }
        if (!active) return;

        if (mode === 'experience') setExperiences(json.data || []);
        else if (mode === 'projects') setProjects(json.data || []);
        else if (mode === 'skills') setSkillCategories(json.data || []);
        else setEducationList(json.data || []);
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
        (proj.challenge || '').toLowerCase().includes(q) ||
        (proj.solution || '').toLowerCase().includes(q) ||
        (proj.skills || []).some((s) => s.skill.name.toLowerCase().includes(q))
    );
  }, [projects, query]);

  const filteredSkillCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return skillCategories;
    return skillCategories
      .map((cat) => {
        const catMatches = cat.name.toLowerCase().includes(q);
        const matchingSkills = catMatches
          ? cat.skills
          : cat.skills.filter((s) => s.name.toLowerCase().includes(q));
        if (!catMatches && matchingSkills.length === 0) return null;
        return { ...cat, skills: matchingSkills };
      })
      .filter((cat): cat is PortfolioSkillCategorySource => cat !== null);
  }, [skillCategories, query]);

  const filteredEducation = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return educationList;
    return educationList.filter(
      (ed) =>
        ed.institution.toLowerCase().includes(q) ||
        ed.degree.toLowerCase().includes(q) ||
        ed.fieldOfStudy.toLowerCase().includes(q) ||
        (ed.description || '').toLowerCase().includes(q)
    );
  }, [educationList, query]);

  const toggleId = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSkillId = (skillId: string) => {
    setSelectedSkillIds((prev) => {
      const next = new Set(prev);
      if (next.has(skillId)) next.delete(skillId);
      else next.add(skillId);
      return next;
    });
  };

  const toggleCategorySkills = (cat: PortfolioSkillCategorySource) => {
    const catSkillIds = cat.skills.map((s) => s.id);
    if (catSkillIds.length === 0) return;
    setSelectedSkillIds((prev) => {
      const allSelected = catSkillIds.every((id) => prev.has(id));
      const next = new Set(prev);
      if (allSelected) {
        for (const id of catSkillIds) next.delete(id);
      } else {
        for (const id of catSkillIds) next.add(id);
      }
      return next;
    });
  };

  const handleSelectAllVisible = () => {
    if (mode === 'skills') {
      const allSkillIds = filteredSkillCategories.flatMap((c) =>
        c.skills.map((s) => s.id)
      );
      setSelectedSkillIds(new Set(allSkillIds));
      return;
    }

    const visibleIds =
      mode === 'experience'
        ? filteredExperiences.map((e) => e.id)
        : mode === 'projects'
          ? filteredProjects.map((p) => p.id)
          : filteredEducation.map((ed) => ed.id);
    setSelectedIds(new Set(visibleIds));
  };

  const handleClear = () => {
    setSelectedIds(new Set());
    setSelectedSkillIds(new Set());
  };

  const selectedCount =
    mode === 'skills' ? selectedSkillIds.size : selectedIds.size;

  const selectedSkillCategoryCount = useMemo(() => {
    if (mode !== 'skills') return 0;
    return skillCategories.filter((cat) =>
      cat.skills.some((s) => selectedSkillIds.has(s.id))
    ).length;
  }, [mode, skillCategories, selectedSkillIds]);

  const handleConfirm = () => {
    if (mode === 'experience') {
      const chosen = experiences.filter((e) => selectedIds.has(e.id));
      props.onImport(chosen);
    } else if (mode === 'projects') {
      const chosen = projects.filter((p) => selectedIds.has(p.id));
      props.onImport(chosen);
    } else if (mode === 'skills') {
      const groups = skillCategories
        .filter((cat) => cat.skills.some((s) => selectedSkillIds.has(s.id)))
        .map((cat) => mapPortfolioSkillCategoryToCv(cat, selectedSkillIds));
      props.onImport(groups);
    } else {
      const chosen = educationList.filter((ed) => selectedIds.has(ed.id));
      props.onImport(chosen);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#130B2E]/65 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={MODAL_COPY[mode].title}
    >
      <div className="bg-white border border-[var(--border-hairline)] border-t-[3px] border-t-[#4D2DB7] w-full max-w-2xl max-h-[85vh] flex flex-col">
        <div className="px-6 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between gap-4">
          <div className="space-y-0.5">
            <h2 className="font-display font-bold type-body text-[var(--ink-primary)]">
              {MODAL_COPY[mode].title}
            </h2>
            <p className="type-sm text-[var(--ink-muted)]">
              {mode === 'skills'
                ? 'Pick entire categories or cherry-pick individual skills. Imported groups can be freely edited per CV.'
                : 'Selected records are copied into this CV so you can tailor wording without changing your main portfolio.'}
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
            placeholder={MODAL_COPY[mode].placeholder}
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
              onClick={handleClear}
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
                      checked
                        ? 'bg-[#F3F0FC]/70'
                        : 'hover:bg-[var(--bg-canvas)]/70'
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
          ) : mode === 'projects' ? (
            filteredProjects.length === 0 ? (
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
                const hasChallenge = Boolean(proj.challenge?.trim());
                const hasSolution = Boolean(proj.solution?.trim());
                const featureCount = proj.features?.length || 0;
                const bulletSummary =
                  hasChallenge && hasSolution
                    ? 'Challenge & Solution bullets'
                    : hasChallenge
                      ? 'Challenge bullet'
                      : hasSolution
                        ? 'Solution bullet'
                        : featureCount > 0
                          ? `${featureCount} feature highlights`
                          : '';
                return (
                  <label
                    key={proj.id}
                    className={`flex items-start gap-4 px-6 py-4 cursor-pointer transition-colors duration-150 ${
                      checked
                        ? 'bg-[#F3F0FC]/70'
                        : 'hover:bg-[var(--bg-canvas)]/70'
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
                        {bulletSummary ? ` · ${bulletSummary}` : ''}
                      </p>
                    </div>
                  </label>
                );
              })
            )
          ) : mode === 'skills' ? (
            filteredSkillCategories.length === 0 ? (
              <div className="p-6 type-sm text-[var(--ink-muted)]">
                No skill categories found in your portfolio.
              </div>
            ) : (
              filteredSkillCategories.map((cat) => {
                const alreadyInCv = existingSet.has(cat.id);
                const catSkillIds = cat.skills.map((s) => s.id);
                const selectedInCat = catSkillIds.filter((id) =>
                  selectedSkillIds.has(id)
                ).length;
                const allSelected =
                  catSkillIds.length > 0 &&
                  selectedInCat === catSkillIds.length;

                return (
                  <div key={cat.id} className="px-6 py-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="inline-flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={allSelected}
                          onChange={() => toggleCategorySkills(cat)}
                          className="w-4 h-4 accent-[#4D2DB7]"
                        />
                        <span className="font-display font-bold type-sm text-[var(--ink-primary)]">
                          {cat.name}
                        </span>
                        <span className="text-xs text-[var(--ink-muted)] tabular-nums">
                          ({selectedInCat}/{cat.skills.length})
                        </span>
                      </label>

                      {alreadyInCv ? (
                        <span className="px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide bg-[#E8B50D]/25 text-[#120F1D] border border-[#E8B50D]">
                          Category in CV
                        </span>
                      ) : null}
                    </div>

                    {cat.skills.length === 0 ? (
                      <p className="text-xs text-[var(--ink-muted)] pl-7">
                        No skills in this category.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2 pl-7">
                        {cat.skills.map((skill) => {
                          const isChecked = selectedSkillIds.has(skill.id);
                          return (
                            <button
                              key={skill.id}
                              type="button"
                              onClick={() => toggleSkillId(skill.id)}
                              className={`px-2.5 py-1 text-xs font-medium border transition-colors duration-150 cursor-pointer ${
                                isChecked
                                  ? 'bg-[#4D2DB7] text-white border-[#4D2DB7]'
                                  : 'bg-[var(--bg-canvas)] text-[var(--ink-primary)] border-[var(--border-hairline)] hover:border-[#4D2DB7]'
                              }`}
                            >
                              {skill.name}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            )
          ) : filteredEducation.length === 0 ? (
            <div className="p-6 type-sm text-[var(--ink-muted)]">
              No education records found in your portfolio.
            </div>
          ) : (
            filteredEducation.map((ed) => {
              const checked = selectedIds.has(ed.id);
              const alreadyInCv = existingSet.has(ed.id);
              return (
                <label
                  key={ed.id}
                  className={`flex items-start gap-4 px-6 py-4 cursor-pointer transition-colors duration-150 ${
                    checked
                      ? 'bg-[#F3F0FC]/70'
                      : 'hover:bg-[var(--bg-canvas)]/70'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleId(ed.id)}
                    className="mt-1 w-4 h-4 accent-[#4D2DB7] shrink-0"
                  />
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display font-bold type-sm text-[var(--ink-primary)]">
                        {ed.institution}
                      </span>
                      {alreadyInCv ? (
                        <span className="px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide bg-[#E8B50D]/25 text-[#120F1D] border border-[#E8B50D]">
                          Already in CV
                        </span>
                      ) : null}
                    </div>
                    <p className="type-sm text-[#4D2DB7] font-medium">
                      {ed.degree} in {ed.fieldOfStudy}
                      {ed.grade ? ` · ${ed.grade}` : ''}
                    </p>
                    <p className="text-xs text-[var(--ink-muted)] tabular-nums">
                      {formatPortfolioDate(ed.startDate)} –{' '}
                      {ed.isCurrent
                        ? 'Present'
                        : formatPortfolioDate(ed.endDate) || 'N/A'}
                      {ed.location ? ` · ${ed.location}` : ''}
                    </p>
                    {ed.description ? (
                      <p className="type-sm text-[var(--ink-muted)] line-clamp-2">
                        {ed.description}
                      </p>
                    ) : null}
                  </div>
                </label>
              );
            })
          )}
        </div>

        <div className="px-6 py-4 border-t border-[var(--border-hairline)] bg-white flex items-center justify-between gap-4">
          <span className="type-sm text-[var(--ink-muted)] tabular-nums">
            {mode === 'skills'
              ? `${selectedCount} skills in ${selectedSkillCategoryCount} ${selectedSkillCategoryCount === 1 ? 'category' : 'categories'}`
              : `${selectedCount} selected`}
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
              disabled={selectedCount === 0}
              onClick={handleConfirm}
              className="px-5 py-2 bg-[#4D2DB7] hover:bg-[#3A2093] text-white type-sm font-semibold disabled:opacity-45 transition-colors duration-200 cursor-pointer"
            >
              {mode === 'skills'
                ? `Import ${selectedSkillCategoryCount} ${selectedSkillCategoryCount === 1 ? 'group' : 'groups'}`
                : `Import selected (${selectedCount})`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
