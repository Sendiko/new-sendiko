'use client';

import { useState, useEffect } from 'react';
import FileUpload from '@/components/ui/FileUpload';

interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  longDescription?: string | null;
  challenge?: string | null;
  solution?: string | null;
  platform: 'IOS' | 'ANDROID' | 'CROSS_PLATFORM';
  status: string;
  featured: boolean;
  featuredOrder: number;
  coverImageUrl?: string | null;
  architecture?: string | null;
  appStoreUrl?: string | null;
  playStoreUrl?: string | null;
  githubUrl?: string | null;
  demoUrl?: string | null;
  downloadsCount: number;
  rating: number;
  testCoverage?: number | null;
}

const PLATFORM_LABELS: Record<ProjectItem['platform'], string> = {
  ANDROID: 'Android',
  IOS: 'iOS',
  CROSS_PLATFORM: 'Cross-Platform',
};

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const initialForm = {
    slug: '',
    title: '',
    tagline: '',
    description: '',
    longDescription: '',
    challenge: '',
    solution: '',
    platform: 'ANDROID' as 'IOS' | 'ANDROID' | 'CROSS_PLATFORM',
    status: 'COMPLETED',
    featured: false,
    featuredOrder: 0,
    coverImageUrl: '',
    architecture: '',
    appStoreUrl: '',
    playStoreUrl: '',
    githubUrl: '',
    demoUrl: '',
    downloadsCount: 0,
    rating: 5.0,
    testCoverage: 90.0,
  };

  const [formData, setFormData] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/projects');
      const json = await res.json();
      setProjects(json.data || []);
    } catch (err) {
      console.error('Failed to fetch projects:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const openCreateForm = () => {
    setFormData(initialForm);
    setEditingId(null);
    setFormError(null);
    setSubmitting(false);
    setIsEditing(true);
  };

  const openEditForm = (proj: ProjectItem) => {
    setFormData({
      slug: proj.slug,
      title: proj.title,
      tagline: proj.tagline,
      description: proj.description,
      longDescription: proj.longDescription || '',
      challenge: proj.challenge || '',
      solution: proj.solution || '',
      platform: proj.platform,
      status: proj.status,
      featured: proj.featured,
      featuredOrder: proj.featuredOrder,
      coverImageUrl: proj.coverImageUrl || '',
      architecture: proj.architecture || '',
      appStoreUrl: proj.appStoreUrl || '',
      playStoreUrl: proj.playStoreUrl || '',
      githubUrl: proj.githubUrl || '',
      demoUrl: proj.demoUrl || '',
      downloadsCount: proj.downloadsCount || 0,
      rating: proj.rating || 5.0,
      testCoverage: proj.testCoverage || 90.0,
    });
    setEditingId(proj.id);
    setFormError(null);
    setSubmitting(false);
    setIsEditing(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this project?')) return;
    try {
      await fetch(`/api/projects/${id}`, { method: 'DELETE' });
      fetchProjects();
    } catch (err) {
      console.error('Failed to delete project:', err);
    }
  };

  const handleToggleFeatured = async (proj: ProjectItem) => {
    const updatedFeatured = !proj.featured;
    setProjects((prev) =>
      prev.map((p) => (p.id === proj.id ? { ...p, featured: updatedFeatured } : p))
    );
    try {
      await fetch(`/api/projects/${proj.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ featured: updatedFeatured }),
      });
    } catch (err) {
      console.error('Failed to toggle featured status:', err);
      fetchProjects();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);

    let finalSlug = formData.slug.trim();
    if (!finalSlug && formData.title) {
      finalSlug = formData.title
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '');
    }

    const payload = { ...formData, slug: finalSlug };

    try {
      const res = editingId
        ? await fetch(`/api/projects/${editingId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          })
        : await fetch('/api/projects', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error || json.message || 'Failed to save project.');
      }

      setIsEditing(false);
      fetchProjects();
    } catch (err) {
      console.error('Failed to save project:', err);
      setFormError(err instanceof Error ? err.message : 'Failed to save project.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full px-4 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/70 type-body focus:border-[#4D2DB7] focus:bg-white focus:outline-none transition-colors duration-200';

  return (
    <div className="space-y-8 max-w-6xl hero-reveal">
      <div className="flex flex-wrap justify-between items-end gap-4 pb-6 border-b border-[var(--border-hairline)]">
        <div className="space-y-1.5">
          <h1 className="type-heading text-[var(--ink-primary)]">Projects</h1>
          <p className="type-body text-[var(--ink-muted)]">
            Create, edit, feature, or remove portfolio apps and Dribbble showcases.
          </p>
        </div>

        {!isEditing && (
          <button
            type="button"
            onClick={openCreateForm}
            className="px-6 py-3 bg-[#4D2DB7] hover:bg-[#3A2093] text-white font-semibold type-sm transition-colors duration-200 cursor-pointer"
          >
            + New project
          </button>
        )}
      </div>

      {isEditing ? (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[var(--border-hairline)] border-t-[3px] border-t-[#4D2DB7] p-6 sm:p-9 space-y-7"
        >
          <div className="flex justify-between items-center border-b border-[var(--border-hairline)] pb-4">
            <h2 className="font-display font-bold type-body text-[var(--ink-primary)]">
              {editingId ? 'Edit project' : 'New project'}
            </h2>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="type-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer transition-colors duration-200"
            >
              Cancel
            </button>
          </div>

          {formError && (
            <div className="p-4 bg-rose-50 border-l-[3px] border-l-rose-700 text-rose-950 type-sm flex items-center justify-between gap-4">
              <span>{formError}</span>
              <button
                type="button"
                onClick={() => setFormError(null)}
                className="font-semibold text-rose-800 hover:text-rose-950 cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label className="block type-sm font-medium text-[var(--ink-primary)]">
                Title
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <label className="block type-sm font-medium text-[var(--ink-primary)]">
                URL slug
              </label>
              <input
                type="text"
                required
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                placeholder="my-kotlin-app"
                className={inputClass}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block type-sm font-medium text-[var(--ink-primary)]">
              Tagline
            </label>
            <input
              type="text"
              required
              value={formData.tagline}
              onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
              className={inputClass}
            />
          </div>

          <div className="space-y-2">
            <label className="block type-sm font-medium text-[var(--ink-primary)]">
              Short description
            </label>
            <textarea
              rows={2}
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label className="block type-sm font-medium text-[#4D2DB7]">
                The challenge
              </label>
              <textarea
                rows={3}
                value={formData.challenge}
                onChange={(e) => setFormData({ ...formData, challenge: e.target.value })}
                placeholder="Describe the engineering problem..."
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <label className="block type-sm font-medium text-[var(--ink-primary)]">
                The solution
              </label>
              <textarea
                rows={3}
                value={formData.solution}
                onChange={(e) => setFormData({ ...formData, solution: e.target.value })}
                placeholder="Describe how you architected the solution..."
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="space-y-2">
              <label className="block type-sm font-medium text-[var(--ink-primary)]">
                Platform
              </label>
              <select
                value={formData.platform}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    platform: e.target.value as typeof formData.platform,
                  })
                }
                className={inputClass}
              >
                <option value="ANDROID">Android</option>
                <option value="IOS">iOS</option>
                <option value="CROSS_PLATFORM">Cross-Platform</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="block type-sm font-medium text-[var(--ink-primary)]">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className={inputClass}
              >
                <option value="COMPLETED">Shipped</option>
                <option value="IN_DEVELOPMENT">In development</option>
                <option value="MAINTENANCE">Maintained</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="block type-sm font-medium text-[var(--ink-primary)]">
                Architecture
              </label>
              <input
                type="text"
                value={formData.architecture}
                onChange={(e) =>
                  setFormData({ ...formData, architecture: e.target.value })
                }
                placeholder="Clean Architecture + MVI + Coroutines"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label className="block type-sm font-medium text-[var(--ink-primary)]">
                Downloads
              </label>
              <input
                type="number"
                min={0}
                value={formData.downloadsCount}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    downloadsCount: parseInt(e.target.value) || 0,
                  })
                }
                placeholder="e.g. 50000"
                className={`${inputClass} tabular-nums`}
              />
            </div>

            <div className="space-y-2">
              <label className="block type-sm font-medium text-[var(--ink-primary)]">
                Rating (0.0 to 5.0)
              </label>
              <input
                type="number"
                step="0.1"
                min={0}
                max={5}
                value={formData.rating}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    rating: parseFloat(e.target.value) || 0,
                  })
                }
                placeholder="e.g. 4.8"
                className={`${inputClass} tabular-nums`}
              />
            </div>
          </div>

          <div className="p-5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] border-l-[3px] border-l-[#E8B50D] flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <input
                id="featuredProject"
                type="checkbox"
                checked={formData.featured}
                onChange={(e) =>
                  setFormData({ ...formData, featured: e.target.checked })
                }
                className="w-4 h-4 accent-[#4D2DB7]"
              />
              <div>
                <label
                  htmlFor="featuredProject"
                  className="block type-body font-semibold text-[var(--ink-primary)] cursor-pointer"
                >
                  Feature on homepage
                </label>
                <p className="type-sm text-[var(--ink-muted)]">
                  Display this work in the Selected works showcase.
                </p>
              </div>
            </div>

            {formData.featured && (
              <div className="flex items-center gap-3">
                <label className="type-sm font-medium text-[var(--ink-primary)]">
                  Order
                </label>
                <input
                  type="number"
                  min={0}
                  value={formData.featuredOrder}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      featuredOrder: parseInt(e.target.value) || 0,
                    })
                  }
                  className="w-20 px-3 py-2 bg-white border border-[var(--border-hairline)] type-sm text-[var(--ink-primary)] tabular-nums focus:border-[#4D2DB7] focus:outline-none"
                />
              </div>
            )}
          </div>

          <div className="space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h3 className="font-display font-bold type-body text-[var(--ink-primary)]">
              External links
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="block type-sm font-medium text-[var(--ink-primary)]">
                  GitHub URL
                </label>
                <input
                  type="url"
                  value={formData.githubUrl}
                  onChange={(e) =>
                    setFormData({ ...formData, githubUrl: e.target.value })
                  }
                  placeholder="https://github.com/..."
                  className={inputClass}
                />
              </div>

              <div className="space-y-2">
                <label className="block type-sm font-medium text-[var(--ink-primary)]">
                  Google Play URL
                </label>
                <input
                  type="url"
                  value={formData.playStoreUrl}
                  onChange={(e) =>
                    setFormData({ ...formData, playStoreUrl: e.target.value })
                  }
                  placeholder="https://play.google.com/..."
                  className={inputClass}
                />
              </div>

              <div className="space-y-2">
                <label className="block type-sm font-medium text-[var(--ink-primary)]">
                  App Store URL
                </label>
                <input
                  type="url"
                  value={formData.appStoreUrl}
                  onChange={(e) =>
                    setFormData({ ...formData, appStoreUrl: e.target.value })
                  }
                  placeholder="https://apps.apple.com/..."
                  className={inputClass}
                />
              </div>

              <div className="space-y-2">
                <label className="block type-sm font-medium text-[var(--ink-primary)]">
                  Demo URL
                </label>
                <input
                  type="url"
                  value={formData.demoUrl}
                  onChange={(e) =>
                    setFormData({ ...formData, demoUrl: e.target.value })
                  }
                  placeholder="https://demo.example.com"
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[var(--border-hairline)]">
            <FileUpload
              label="Dribbble showcase cover image (4:3 recommended)"
              value={formData.coverImageUrl}
              onChange={(url) => setFormData({ ...formData, coverImageUrl: url })}
              folder="projects"
              placeholder="Upload to MinIO or paste image URL..."
            />
          </div>

          <div className="flex items-center gap-6 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="px-7 py-3.5 bg-[#4D2DB7] hover:bg-[#3A2093] text-white font-semibold type-body disabled:opacity-50 transition-colors duration-200 cursor-pointer"
            >
              {submitting
                ? 'Saving...'
                : editingId
                  ? 'Update project'
                  : 'Save project'}
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => setIsEditing(false)}
              className="type-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors duration-200 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-white border border-[var(--border-hairline)] overflow-x-auto">
          {loading ? (
            <div className="p-8 type-sm text-[var(--ink-muted)]">
              Loading projects...
            </div>
          ) : projects.length === 0 ? (
            <div className="p-8 type-body text-[var(--ink-muted)]">
              No projects added yet. Use New project to create your first case study.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead className="bg-[var(--bg-canvas)] border-b border-[var(--border-hairline)] type-sm text-[var(--ink-muted)]">
                <tr>
                  <th className="px-6 py-3.5 font-medium">Title</th>
                  <th className="px-6 py-3.5 font-medium">Platform</th>
                  <th className="px-6 py-3.5 font-medium">Downloads</th>
                  <th className="px-6 py-3.5 font-medium">Featured</th>
                  <th className="px-6 py-3.5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)] type-sm">
                {projects.map((proj) => (
                  <tr
                    key={proj.id}
                    className="hover:bg-[var(--bg-canvas)]/70 transition-colors duration-150"
                  >
                    <td className="px-6 py-4">
                      <div className="font-semibold type-body text-[var(--ink-primary)]">
                        {proj.title}
                      </div>
                      <div className="text-[var(--ink-muted)]">{proj.slug}</div>
                    </td>
                    <td className="px-6 py-4 font-medium text-[#4D2DB7]">
                      {PLATFORM_LABELS[proj.platform]}
                    </td>
                    <td className="px-6 py-4 text-[var(--ink-primary)] tabular-nums">
                      {proj.downloadsCount
                        ? proj.downloadsCount.toLocaleString()
                        : '-'}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        type="button"
                        onClick={() => handleToggleFeatured(proj)}
                        className={`px-3 py-1.5 border type-sm font-medium cursor-pointer transition-colors duration-200 tabular-nums ${
                          proj.featured
                            ? 'bg-[#FFF9E3] text-[#120F1D] border-[#E8B50D]'
                            : 'bg-white text-[var(--ink-muted)] border-[var(--border-hairline)] hover:border-[#4D2DB7] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {proj.featured
                          ? `Featured (#${proj.featuredOrder})`
                          : 'Standard'}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap space-x-4">
                      <button
                        type="button"
                        onClick={() => openEditForm(proj)}
                        className="font-semibold text-[#4D2DB7] hover:text-[#24125E] transition-colors duration-200 cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(proj.id)}
                        className="font-medium text-rose-700 hover:text-rose-900 transition-colors duration-200 cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
