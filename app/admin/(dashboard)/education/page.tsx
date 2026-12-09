'use client';

import { useState, useEffect } from 'react';

interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  location?: string | null;
  startDate: string;
  endDate?: string | null;
  isCurrent: boolean;
  grade?: string | null;
  description?: string | null;
}

export default function AdminEducationPage() {
  const [educations, setEducations] = useState<EducationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const initialForm = {
    institution: '',
    degree: '',
    fieldOfStudy: '',
    location: 'Bandung, Indonesia',
    startDate: '',
    endDate: '',
    isCurrent: false,
    grade: '',
    description: '',
  };

  const [formData, setFormData] = useState(initialForm);

  const fetchEducation = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/education');
      const json = await res.json();
      setEducations(json.data || []);
    } catch (err) {
      console.error('Failed to fetch education:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEducation();
  }, []);

  const openCreateForm = () => {
    setFormData(initialForm);
    setEditingId(null);
    setIsEditing(true);
  };

  const openEditForm = (edu: EducationItem) => {
    setFormData({
      institution: edu.institution,
      degree: edu.degree,
      fieldOfStudy: edu.fieldOfStudy,
      location: edu.location || '',
      startDate: edu.startDate
        ? new Date(edu.startDate).toISOString().split('T')[0]
        : '',
      endDate: edu.endDate
        ? new Date(edu.endDate).toISOString().split('T')[0]
        : '',
      isCurrent: edu.isCurrent,
      grade: edu.grade || '',
      description: edu.description || '',
    });
    setEditingId(edu.id);
    setIsEditing(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this education record?')) return;
    try {
      await fetch(`/api/education/${id}`, { method: 'DELETE' });
      fetchEducation();
    } catch (err) {
      console.error('Failed to delete education:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await fetch(`/api/education/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
      } else {
        await fetch('/api/education', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
      }
      setIsEditing(false);
      fetchEducation();
    } catch (err) {
      console.error('Failed to save education:', err);
    }
  };

  const inputClass =
    'w-full px-4 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/70 type-body focus:border-[#4D2DB7] focus:bg-white focus:outline-none transition-colors duration-200';

  return (
    <div className="space-y-8 max-w-5xl hero-reveal">
      <div className="flex flex-wrap justify-between items-end gap-4 pb-6 border-b border-[var(--border-hairline)]">
        <div className="space-y-1.5">
          <h1 className="type-heading text-[var(--ink-primary)]">Education</h1>
          <p className="type-body text-[var(--ink-muted)]">
            Manage degrees, universities, and academic standing.
          </p>
        </div>

        {!isEditing && (
          <button
            type="button"
            onClick={openCreateForm}
            className="px-6 py-3 bg-[#4D2DB7] hover:bg-[#3A2093] text-white font-semibold type-sm transition-colors duration-200 cursor-pointer"
          >
            + Add education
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
              {editingId ? 'Edit education' : 'Add education'}
            </h2>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="type-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer transition-colors duration-200"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label className="block type-sm font-medium text-[var(--ink-primary)]">
                Institution
              </label>
              <input
                type="text"
                required
                value={formData.institution}
                onChange={(e) =>
                  setFormData({ ...formData, institution: e.target.value })
                }
                placeholder="Telkom University"
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <label className="block type-sm font-medium text-[var(--ink-primary)]">
                Degree
              </label>
              <input
                type="text"
                required
                value={formData.degree}
                onChange={(e) => setFormData({ ...formData, degree: e.target.value })}
                placeholder="Software Engineering Associate"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label className="block type-sm font-medium text-[var(--ink-primary)]">
                Field of study
              </label>
              <input
                type="text"
                required
                value={formData.fieldOfStudy}
                onChange={(e) =>
                  setFormData({ ...formData, fieldOfStudy: e.target.value })
                }
                placeholder="Applied Software Engineering"
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <label className="block type-sm font-medium text-[var(--ink-primary)]">
                Grade / GPA
              </label>
              <input
                type="text"
                value={formData.grade}
                onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
                placeholder="GPA 3.71 / 4.00"
                className={`${inputClass} tabular-nums`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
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
                value={formData.endDate}
                onChange={(e) =>
                  setFormData({ ...formData, endDate: e.target.value })
                }
                className={inputClass}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block type-sm font-medium text-[var(--ink-primary)]">
              Description
            </label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className={inputClass}
            />
          </div>

          <div className="flex items-center gap-6 pt-2">
            <button
              type="submit"
              className="px-7 py-3.5 bg-[#4D2DB7] hover:bg-[#3A2093] text-white font-semibold type-body transition-colors duration-200 cursor-pointer"
            >
              {editingId ? 'Update' : 'Save'}
            </button>
            <button
              type="button"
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
              Loading education...
            </div>
          ) : educations.length === 0 ? (
            <div className="p-8 type-body text-[var(--ink-muted)]">
              No education records added yet.
            </div>
          ) : (
            educations.map((edu) => (
              <article
                key={edu.id}
                className="p-6 sm:p-7 flex flex-col sm:flex-row justify-between items-start gap-6 hover:bg-[var(--bg-canvas)]/70 transition-colors duration-150"
              >
                <div className="space-y-1.5">
                  <p className="type-sm font-semibold text-[#4D2DB7]">
                    {edu.institution}
                  </p>
                  <h2 className="font-display font-bold type-body text-[var(--ink-primary)]">
                    {edu.degree} in {edu.fieldOfStudy}
                  </h2>
                  {edu.grade && (
                    <p className="type-sm font-medium text-[var(--ink-muted)] tabular-nums">
                      {edu.grade}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-4 type-sm shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditForm(edu)}
                    className="font-semibold text-[#4D2DB7] hover:text-[#24125E] transition-colors duration-200 cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(edu.id)}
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
