'use client';

import { useState, useEffect } from 'react';

interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  employmentType: string;
  location?: string | null;
  startDate: string;
  endDate?: string | null;
  isCurrent: boolean;
  description: string;
  achievements: string[];
  order: number;
}

export default function AdminExperiencesPage() {
  const [experiences, setExperiences] = useState<ExperienceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const initialForm = {
    company: '',
    role: '',
    employmentType: 'FULL_TIME',
    location: 'Bandung, Indonesia',
    startDate: '',
    endDate: '',
    isCurrent: false,
    description: '',
    achievementsText: '',
  };

  const [formData, setFormData] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchExperiences = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/experiences');
      const json = await res.json();
      setExperiences(json.data || []);
    } catch (err) {
      console.error('Failed to fetch experiences:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExperiences();
  }, []);

  const openCreateForm = () => {
    setFormData(initialForm);
    setEditingId(null);
    setFormError(null);
    setSubmitting(false);
    setIsEditing(true);
  };

  const openEditForm = (exp: ExperienceItem) => {
    setFormData({
      company: exp.company,
      role: exp.role,
      employmentType: exp.employmentType,
      location: exp.location || '',
      startDate: exp.startDate ? new Date(exp.startDate).toISOString().split('T')[0] : '',
      endDate: exp.endDate ? new Date(exp.endDate).toISOString().split('T')[0] : '',
      isCurrent: exp.isCurrent,
      description: exp.description,
      achievementsText: Array.isArray(exp.achievements) ? exp.achievements.join('\n') : '',
    });
    setEditingId(exp.id);
    setFormError(null);
    setSubmitting(false);
    setIsEditing(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this experience record?')) return;
    try {
      await fetch(`/api/experiences/${id}`, { method: 'DELETE' });
      fetchExperiences();
    } catch (err) {
      console.error('Failed to delete experience:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);

    const achievements = formData.achievementsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const payload = {
      ...formData,
      achievements,
    };

    try {
      const res = editingId
        ? await fetch(`/api/experiences/${editingId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          })
        : await fetch('/api/experiences', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error || json.message || 'Failed to save experience record.');
      }

      setIsEditing(false);
      fetchExperiences();
    } catch (err) {
      console.error('Failed to save experience:', err);
      setFormError(err instanceof Error ? err.message : 'Failed to save experience record.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full px-3 py-2 rounded-md bg-[#0a0b0d] border border-white/15 text-white placeholder-slate-500 text-sm focus:border-sky-400 focus:outline-none transition-colors';

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-white">Work experience</h2>
          <p className="text-sm text-slate-400">
            Manage past roles, dates, and accomplishments.
          </p>
        </div>

        {!isEditing && (
          <button
            onClick={openCreateForm}
            className="px-4 py-2 bg-white hover:bg-slate-200 text-[#0a0b0d] font-medium text-sm rounded-md transition-colors cursor-pointer"
          >
            + Add experience
          </button>
        )}
      </div>

      {isEditing ? (
        <form
          onSubmit={handleSubmit}
          className="bg-[#111318] p-6 sm:p-8 rounded-lg border border-white/10 space-y-6"
        >
          <h3 className="font-semibold text-lg text-white border-b border-white/10 pb-3">
            {editingId ? 'Edit experience' : 'Add experience'}
          </h3>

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
              <label className="block text-sm font-medium text-slate-300">Company</label>
              <input
                type="text"
                required
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-300">Role</label>
              <input
                type="text"
                required
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-300">Start date</label>
              <input
                type="date"
                required
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-300">End date</label>
              <input
                type="date"
                disabled={formData.isCurrent}
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className={`${inputClass} disabled:opacity-40`}
              />
            </div>

            <div className="flex items-center gap-2 pt-6">
              <input
                id="currentJob"
                type="checkbox"
                checked={formData.isCurrent}
                onChange={(e) => setFormData({ ...formData, isCurrent: e.target.checked })}
                className="w-4 h-4 accent-sky-400 rounded"
              />
              <label htmlFor="currentJob" className="text-sm text-slate-200">
                Current role
              </label>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300">Description</label>
            <textarea
              rows={3}
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className={inputClass}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300">
              Highlights (one per line)
            </label>
            <textarea
              rows={4}
              value={formData.achievementsText}
              onChange={(e) => setFormData({ ...formData, achievementsText: e.target.value })}
              placeholder="Reduced app launch latency by 45%&#10;Built shared SwiftUI component library..."
              className={inputClass}
            />
          </div>

          <div className="flex items-center gap-4">
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 bg-white hover:bg-slate-200 text-[#0a0b0d] rounded-md text-sm font-medium disabled:opacity-50 transition-colors cursor-pointer"
            >
              {submitting ? 'Saving...' : editingId ? 'Update' : 'Save'}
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
        <div className="space-y-4">
          {loading ? (
            <div className="p-8 text-sm font-mono text-slate-400">Loading experiences...</div>
          ) : (
            experiences.map((exp) => (
              <div
                key={exp.id}
                className="bg-[#111318] p-6 rounded-lg border border-white/10 flex flex-col sm:flex-row justify-between items-start gap-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-baseline gap-3">
                    <span className="font-semibold text-white">{exp.role}</span>
                    <span className="text-sm font-mono text-sky-400">{exp.company}</span>
                    <span className="text-xs font-mono text-slate-400">
                      {new Date(exp.startDate).toLocaleDateString('en-US', {
                        month: 'short',
                        year: 'numeric',
                      })}{' '}
                      –{' '}
                      {exp.isCurrent
                        ? 'Present'
                        : exp.endDate
                          ? new Date(exp.endDate).toLocaleDateString('en-US', {
                              month: 'short',
                              year: 'numeric',
                            })
                          : 'N/A'}
                    </span>
                  </div>
                  <p className="text-sm text-slate-400">{exp.description}</p>
                </div>

                <div className="flex items-center gap-2 font-mono text-xs shrink-0">
                  <button
                    onClick={() => openEditForm(exp)}
                    className="px-3 py-1 bg-white/10 hover:bg-white/15 text-white rounded cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(exp.id)}
                    className="px-3 py-1 bg-rose-950/50 hover:bg-rose-900/70 text-rose-300 rounded cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
