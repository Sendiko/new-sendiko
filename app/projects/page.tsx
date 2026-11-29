'use client';

import { useState, useEffect } from 'react';
import ProjectCard from '@/components/ProjectCard';

interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  platform: 'IOS' | 'ANDROID' | 'CROSS_PLATFORM';
  status?: string | null;
  coverImageUrl?: string | null;
  architecture?: string | null;
  downloadsCount?: number;
  rating?: number;
  skills?: { skill: { id: string; name: string } }[];
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'IOS' | 'ANDROID' | 'CROSS_PLATFORM'>('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProjects() {
      setLoading(true);
      try {
        const url = activeFilter === 'ALL' ? '/api/projects' : `/api/projects?platform=${activeFilter}`;
        const res = await fetch(url);
        const json = await res.json();
        setProjects(json.data || []);
      } catch (err) {
        console.error('Failed to fetch projects:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchProjects();
  }, [activeFilter]);

  const filters = [
    { label: 'All', value: 'ALL' },
    { label: 'iOS', value: 'IOS' },
    { label: 'Android', value: 'ANDROID' },
    { label: 'Cross-Platform', value: 'CROSS_PLATFORM' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Header */}
      <div className="space-y-3 max-w-2xl">
        <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
          Mobile Apps & Case Studies
        </h1>
        <p className="text-slate-400 text-base leading-relaxed">
          Apps I&apos;ve built for iOS, Android, and cross-platform teams, with notes on architecture, features, and trade-offs.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
        {filters.map((f) => (
          <button
            key={f.value}
            onClick={() => setActiveFilter(f.value as typeof activeFilter)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer ${
              activeFilter === f.value
                ? 'bg-white text-[#0a0b0d]'
                : 'bg-[#111318] text-slate-300 border border-white/10 hover:text-white hover:border-white/25'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Projects Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="bg-[#111318] rounded-lg border border-white/10 p-6 h-80 space-y-4"
            >
              <div className="h-40 bg-white/5 rounded" />
              <div className="h-5 bg-white/5 rounded w-3/4" />
              <div className="h-4 bg-white/5 rounded w-full" />
            </div>
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="py-16 px-6 bg-[#111318] rounded-lg border border-white/10">
          <p className="text-slate-400 text-sm">
            No projects found for this platform filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
