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
    platform: 'CROSS_PLATFORM' as 'IOS' | 'ANDROID' | 'CROSS_PLATFORM',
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
    'w-full px-3 py-2 rounded-md bg-[#0a0b0d] border border-white/15 text-white placeholder-slate-500 text-sm focus:border-sky-400 focus:outline-none transition-colors';

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-white">Projects</h2>
          <p className="text-sm text-slate-400">
            Create, edit, feature, or remove portfolio case studies.
          </p>
        </div>

        {!isEditing && (
          <button
            onClick={openCreateForm}
            className="px-4 py-2 bg-white hover:bg-slate-200 text-[#0a0b0d] font-medium text-sm rounded-md transition-colors cursor-pointer"
          >
            + New project
          </button>
        )}
      </div>

      {isEditing ? (
        <form
          onSubmit={handleSubmit}
          className="bg-[#111318] p-6 sm:p-8 rounded-lg border border-white/10 space-y-6"
        >
          <div className="flex justify-between items-center border-b border-white/10 pb-4">
            <h3 className="font-semibold text-lg text-white">
              {editingId ? 'Edit project' : 'New project'}
            </h3>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="text-sm text-slate-400 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
          </div>

          {formError && (
            <div className="p-4 bg-rose-950/50 border border-rose-500/30 text-rose-300 rounded-md text-sm flex items-center justify-between gap-4">
              <span>{formError}</span>
              <button
                type="button"
                onClick={() => setFormError(null)}
                className="text-rose-300 hover:text-white font-mono text-xs cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-300">Title</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-300">URL slug</label>
              <input
                type="text"
                required
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                placeholder="my-app"
                className={inputClass}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300">Tagline</label>
            <input
              type="text"
              required
              value={formData.tagline}
              onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
              className={inputClass}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300">Short description</label>
            <textarea
              rows={2}
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-rose-300">The problem</label>
              <textarea
                rows={3}
                value={formData.challenge}
                onChange={(e) => setFormData({ ...formData, challenge: e.target.value })}
                placeholder="Describe the bottleneck or problem..."
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-emerald-300">The solution</label>
              <textarea
                rows={3}
                value={formData.solution}
                onChange={(e) => setFormData({ ...formData, solution: e.target.value })}
                placeholder="Describe how you solved it..."
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-300">Platform</label>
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
                <option value="IOS">iOS</option>
                <option value="ANDROID">Android</option>
                <option value="CROSS_PLATFORM">Cross-Platform</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-300">Status</label>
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
              <label className="block text-sm font-medium text-slate-300">Architecture</label>
              <input
                type="text"
                value={formData.architecture}
                onChange={(e) => setFormData({ ...formData, architecture: e.target.value })}
                placeholder="Clean Architecture + MVVM"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-300">Downloads</label>
              <input
                type="number"
                min={0}
                value={formData.downloadsCount}
                onChange={(e) =>
                  setFormData({ ...formData, downloadsCount: parseInt(e.target.value) || 0 })
                }
                placeholder="e.g. 10000"
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-300">Rating (0.0 – 5.0)</label>
              <input
                type="number"
                step="0.1"
                min={0}
                max={5}
                value={formData.rating}
                onChange={(e) =>
                  setFormData({ ...formData, rating: parseFloat(e.target.value) || 0 })
                }
                placeholder="e.g. 4.8"
                className={inputClass}
              />
            </div>
          </div>

          <div className="p-4 bg-[#0a0b0d] rounded-md border border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <input
                id="featuredProject"
                type="checkbox"
                checked={formData.featured}
                onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                className="w-4 h-4 accent-sky-400 rounded"
              />
              <div>
                <label
                  htmlFor="featuredProject"
                  className="block text-sm font-medium text-white cursor-pointer"
                >
                  Feature on homepage
                </label>
                <p className="text-xs text-slate-400">
                  Show this project in the homepage selected projects section.
                </p>
              </div>
            </div>

            {formData.featured && (
              <div className="flex items-center gap-2">
                <label className="text-sm text-slate-300">Order:</label>
                <input
                  type="number"
                  min={0}
                  value={formData.featuredOrder}
                  onChange={(e) =>
                    setFormData({ ...formData, featuredOrder: parseInt(e.target.value) || 0 })
                  }
                  className="w-20 px-3 py-1 bg-[#111318] border border-white/15 rounded-md text-sm text-white font-mono"
                />
              </div>
            )}
          </div>

          <div className="space-y-4 pt-4 border-t border-white/10">
            <h4 className="text-sm font-semibold text-white">External links</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-300">GitHub URL</label>
                <input
                  type="url"
                  value={formData.githubUrl}
                  onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
                  placeholder="https://github.com/..."
                  className={inputClass}
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-300">App Store URL</label>
                <input
                  type="url"
                  value={formData.appStoreUrl}
                  onChange={(e) => setFormData({ ...formData, appStoreUrl: e.target.value })}
                  placeholder="https://apps.apple.com/..."
                  className={inputClass}
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-300">Google Play URL</label>
                <input
                  type="url"
                  value={formData.playStoreUrl}
                  onChange={(e) => setFormData({ ...formData, playStoreUrl: e.target.value })}
                  placeholder="https://play.google.com/..."
                  className={inputClass}
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-300">Demo URL</label>
                <input
                  type="url"
                  value={formData.demoUrl}
                  onChange={(e) => setFormData({ ...formData, demoUrl: e.target.value })}
                  placeholder="https://demo.example.com"
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10">
            <FileUpload
              label="Cover image"
              value={formData.coverImageUrl}
              onChange={(url) => setFormData({ ...formData, coverImageUrl: url })}
              folder="projects"
              placeholder="Upload to MinIO or paste image URL..."
            />
          </div>

          <div className="flex items-center gap-4">
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 bg-white hover:bg-slate-200 text-[#0a0b0d] rounded-md text-sm font-medium disabled:opacity-50 transition-colors cursor-pointer"
            >
              {submitting ? 'Saving...' : editingId ? 'Update project' : 'Save project'}
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => setIsEditing(false)}
              className="px-4 py-3 text-slate-300 hover:text-white rounded-md text-sm border border-white/15 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-[#111318] rounded-lg border border-white/10 overflow-x-auto">
          {loading ? (
            <div className="p-8 text-sm font-mono text-slate-400">Loading projects...</div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-[#0a0b0d] border-b border-white/10 text-slate-400 font-mono text-xs">
                <tr>
                  <th className="p-4 font-medium">Title</th>
                  <th className="p-4 font-medium">Platform</th>
                  <th className="p-4 font-medium">Downloads</th>
                  <th className="p-4 font-medium">Featured</th>
                  <th className="p-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {projects.map((proj) => (
                  <tr key={proj.id} className="hover:bg-white/[0.02]">
                    <td className="p-4">
                      <div className="font-medium text-white">{proj.title}</div>
                      <div className="text-slate-400 font-mono text-xs">{proj.slug}</div>
                    </td>
                    <td className="p-4 font-mono text-xs text-sky-400">{proj.platform}</td>
                    <td className="p-4 font-mono text-xs text-slate-300">
                      {proj.downloadsCount ? proj.downloadsCount.toLocaleString() : '—'}
                    </td>
                    <td className="p-4">
                      <button
                        type="button"
                        onClick={() => handleToggleFeatured(proj)}
                        className={`px-3 py-1 rounded text-xs font-mono border cursor-pointer transition-colors ${
                          proj.featured
                            ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/30'
                            : 'bg-[#0a0b0d] text-slate-400 border-white/10 hover:text-white'
                        }`}
                      >
                        {proj.featured ? `Featured (#${proj.featuredOrder})` : 'Not featured'}
                      </button>
                    </td>
                    <td className="p-4 text-right space-x-2 font-mono text-xs whitespace-nowrap">
                      <button
                        onClick={() => openEditForm(proj)}
                        className="px-3 py-1 bg-white/10 hover:bg-white/15 text-white rounded cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(proj.id)}
                        className="px-3 py-1 bg-rose-950/50 hover:bg-rose-900/70 text-rose-300 rounded cursor-pointer"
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
