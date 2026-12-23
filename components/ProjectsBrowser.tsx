'use client';

import { useState } from 'react';
import ProjectCard, { type ProjectCardData } from '@/components/ProjectCard';
import Reveal from '@/components/Reveal';

const FILTERS = [
  { label: 'All', value: 'ALL' },
  { label: 'Android', value: 'ANDROID' },
  { label: 'iOS', value: 'IOS' },
  { label: 'Cross-Platform', value: 'CROSS_PLATFORM' },
] as const;

type FilterValue = (typeof FILTERS)[number]['value'];

interface ProjectsBrowserProps {
  projects: ProjectCardData[];
}

export default function ProjectsBrowser({ projects }: ProjectsBrowserProps) {
  const [activeFilter, setActiveFilter] = useState<FilterValue>('ALL');

  const filteredProjects =
    activeFilter === 'ALL'
      ? projects
      : projects.filter((project) => project.platform === activeFilter);

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-14 sm:py-20 space-y-12">
      {/* Direct content-first architectural header */}
      <div className="space-y-6 pb-8 border-b border-[var(--border-hairline)]">
        <div className="space-y-3 max-w-[62ch] hero-reveal">
          <h1 className="font-display font-bold tracking-[-0.04em] leading-[1.02] text-[clamp(2.25rem,4.6vw,3.75rem)] text-[var(--ink-primary)]">
            Selected works & apps
          </h1>
          <p className="type-body text-[var(--ink-muted)]">
            Production Android, Kotlin, iOS, and cross-platform software with architecture
            notes and visual showcases.
          </p>
        </div>

        {/* Connected sharp-edged segmented tab control */}
        <div
          role="tablist"
          aria-label="Filter projects by platform"
          className="inline-flex flex-wrap border border-[var(--border-hairline)] bg-white divide-x divide-[var(--border-hairline)] hero-reveal"
          style={{ animationDelay: '120ms' }}
        >
          {FILTERS.map((f) => {
            const isSelected = activeFilter === f.value;
            return (
              <button
                key={f.value}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => setActiveFilter(f.value)}
                className={`px-5 py-2.5 type-sm font-medium transition-colors duration-200 cursor-pointer ${
                  isSelected
                    ? 'bg-[#4D2DB7] text-white'
                    : 'bg-white text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-surface-muted)]'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Projects 2-column Dribbble showcase grid */}
      {filteredProjects.length === 0 ? (
        <div className="py-16 px-8 bg-white border border-[var(--border-hairline)] border-l-[3px] border-l-[#E8B50D]">
          <p className="type-body text-[var(--ink-muted)]">
            No projects published for this platform filter yet.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredProjects.map((project, idx) => (
            <Reveal key={project.id} delay={(idx % 2) * 120} className="h-full">
              <ProjectCard project={project} />
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
