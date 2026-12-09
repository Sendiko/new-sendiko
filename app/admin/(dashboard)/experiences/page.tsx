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

function formatMonthYear(date: string) {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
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
      startDate: exp.startDate
        ? new Date(exp.startDate).toISOString().split('T')[0]
        : '',
      endDate: exp.endDate
        ? new Date(exp.endDate).toISOString().split('T')[0]
        : '',
      isCurrent: exp.isCurrent,
      description: exp.description,
      achievementsText: Array.isArray(exp.achievements)
        ? exp.achievements.join('\n')
        : '',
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
        throw new Error(
          json.error || json.message || 'Failed to save experience record.'
        );
      }

      setIsEditing(false);
      fetchExperiences();
    } catch (err) {
      console.error('Failed to save experience:', err);
      setFormError(
        err instanceof Error ? err.message : 'Failed to save experience record.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full px-4 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/70 type-body focus:border-[#4D2DB7] focus:bg-white focus:outline-none transition-colors duration-200';

  return (
    <div className="space-y-8 max-w-5xl hero-reveal">
      <div className="flex flex-wrap justify-between items-end gap-4 pb-6 border-b border-[var(--border-hairline)]">
        <div className="space-y-1.5">
          <h1 className="type-heading text-[var(--ink-primary)]">Work experience</h1>
          <p className="type-body text-[var(--ink-muted)]">
            Manage career roles, dates, and engineering highlights.
          </p>
        </div>

        {!isEditing && (
          <button
            type="button"
            onClick={openCreateForm}
            className="px-6 py-3 bg-[#4D2DB7] hover:bg-[#3A2093] text-white font-semibold type-sm transition-colors duration-200 cursor-pointer"
          >
            + Add experience
          </button>
        )}
      </div>

      {isEditing ? (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[var(--border-hairline)] border-t-[3px] border-t-[#4D2DB7] p-6 sm:p-9 space-y-6"
        >
          <div className="flex justify-between items-center border-b border-[var(--border-hairline)] pb-4">
            <h2 className="font-display font-bold type-body text-[var(--ink-primary)]">
              {editingId ? 'Edit experience' : 'Add experience'}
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
                Company
              </label>
              <input
                type="text"
                required
                value={formData.company}
                onChange={(e) =>
                  setFormData({ ...formData, company: e.target.value })
                }
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <label className="block type-sm font-medium text-[var(--ink-primary)]">
                Role
              </label>
              <input
                type="text"
                required
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="space-y-2">
              <label className="block type-sm font-medium text-[var(--ink-primary)]">
                Start date
              </label>
              <input
                type="date"
                required
                value={formData.startDate}
                onChange={(e) =>
                  setFormData({ ...formData, startDate: e.target.value })
                }
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <label className="block type-sm font-medium text-[var(--ink-primary)]">
                End date
              </label>
              <input
                type="date"
                disabled={formData.isCurrent}
                value={formData.endDate}
                onChange={(e) =>
                  setFormData({ ...formData, endDate: e.target.value })
                }
                className={`${inputClass} disabled:opacity-45`}
              />
            </div>

            <div className="flex items-center gap-3 pt-7">
              <input
                id="currentJob"
                type="checkbox"
                checked={formData.isCurrent}
                onChange={(e) =>
                  setFormData({ ...formData, isCurrent: e.target.checked })
                }
                className="w-4 h-4 accent-[#4D2DB7]"
              />
              <label
                htmlFor="currentJob"
                className="type-body text-[var(--ink-primary)] cursor-pointer"
              >
                Current role
              </label>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block type-sm font-medium text-[var(--ink-primary)]">
              Description
            </label>
            <textarea
              rows={3}
              required
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className={inputClass}
            />
          </div>

          <div className="space-y-2">
            <label className="block type-sm font-medium text-[var(--ink-primary)]">
              Highlights (one per line)
            </label>
            <textarea
              rows={4}
              value={formData.achievementsText}
              onChange={(e) =>
                setFormData({ ...formData, achievementsText: e.target.value })
              }
              placeholder="Reduced app launch latency by 45%&#10;Built shared Jetpack Compose design system..."
              className={inputClass}
            />
          </div>

          <div className="flex items-center gap-6 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="px-7 py-3.5 bg-[#4D2DB7] hover:bg-[#3A2093] text-white font-semibold type-body disabled:opacity-50 transition-colors duration-200 cursor-pointer"
            >
              {submitting ? 'Saving...' : editingId ? 'Update' : 'Save'}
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
        <div className="bg-white border border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]">
          {loading ? (
            <div className="p-8 type-sm text-[var(--ink-muted)]">
              Loading experiences...
            </div>
          ) : experiences.length === 0 ? (
            <div className="p-8 type-body text-[var(--ink-muted)]">
              No work experience records added yet.
            </div>
          ) : (
            experiences.map((exp) => (
              <article
                key={exp.id}
                className="p-6 sm:p-7 flex flex-col sm:flex-row justify-between items-start gap-6 hover:bg-[var(--bg-canvas)]/70 transition-colors duration-150"
              >
                <div className="space-y-2 max-w-[62ch]">
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <h2 className="font-display font-bold type-body text-[var(--ink-primary)]">
                      {exp.role}
                    </h2>
                    <span className="type-sm font-semibold text-[#4D2DB7]">
                      {exp.company}
                    </span>
                    <span className="type-sm text-[var(--ink-muted)] tabular-nums">
                      {formatMonthYear(exp.startDate)} to{' '}
                      {exp.isCurrent
                        ? 'Present'
                        : exp.endDate
                          ? formatMonthYear(exp.endDate)
                          : 'N/A'}
                    </span>
                  </div>
                  <p className="type-body text-[var(--ink-muted)]">{exp.description}</p>
                </div>

                <div className="flex items-center gap-4 type-sm shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditForm(exp)}
                    className="font-semibold text-[#4D2DB7] hover:text-[#24125E] transition-colors duration-200 cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(exp.id)}
                    className="font-medium text-rose-700 hover:text-rose-900 transition-colors duration-200 cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      )}
    </div>
  );
}
