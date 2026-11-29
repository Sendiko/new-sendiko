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
      startDate: edu.startDate ? new Date(edu.startDate).toISOString().split('T')[0] : '',
      endDate: edu.endDate ? new Date(edu.endDate).toISOString().split('T')[0] : '',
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
    'w-full px-3 py-2 rounded-md bg-[#0a0b0d] border border-white/15 text-white placeholder-slate-500 text-sm focus:border-sky-400 focus:outline-none transition-colors';

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-white">Education</h2>
          <p className="text-sm text-slate-400">
            Manage degrees, universities, and grades.
          </p>
        </div>

        {!isEditing && (
          <button
            onClick={openCreateForm}
            className="px-4 py-2 bg-white hover:bg-slate-200 text-[#0a0b0d] font-medium text-sm rounded-md transition-colors cursor-pointer"
          >
            + Add education
          </button>
        )}
      </div>

      {isEditing ? (
        <form
          onSubmit={handleSubmit}
          className="bg-[#111318] p-6 sm:p-8 rounded-lg border border-white/10 space-y-6"
        >
          <h3 className="font-semibold text-lg text-white border-b border-white/10 pb-3">
            {editingId ? 'Edit education' : 'Add education'}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-300">Institution</label>
              <input
                type="text"
                required
                value={formData.institution}
                onChange={(e) => setFormData({ ...formData, institution: e.target.value })}
                placeholder="Telkom University"
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-300">Degree</label>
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-300">Field of study</label>
              <input
                type="text"
                required
                value={formData.fieldOfStudy}
                onChange={(e) => setFormData({ ...formData, fieldOfStudy: e.target.value })}
                placeholder="Applied Software Engineering"
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-300">Grade / GPA</label>
              <input
                type="text"
                value={formData.grade}
                onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
                placeholder="GPA 3.71 / 4.00"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300">Description</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className={inputClass}
            />
          </div>

          <div className="flex items-center gap-4">
            <button
              type="submit"
              className="px-6 py-3 bg-white hover:bg-slate-200 text-[#0a0b0d] rounded-md text-sm font-medium transition-colors cursor-pointer"
            >
              {editingId ? 'Update' : 'Save'}
            </button>
            <button
              type="button"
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
            <div className="p-8 text-sm font-mono text-slate-400">Loading education...</div>
          ) : (
            educations.map((edu) => (
              <div
                key={edu.id}
                className="bg-[#111318] p-6 rounded-lg border border-white/10 flex flex-col sm:flex-row justify-between items-start gap-4"
              >
                <div className="space-y-1">
                  <p className="text-sm font-mono text-sky-400">{edu.institution}</p>
                  <h3 className="font-semibold text-white text-base">
                    {edu.degree} in {edu.fieldOfStudy}
                  </h3>
                  {edu.grade && (
                    <p className="text-xs font-mono text-emerald-400">{edu.grade}</p>
                  )}
                </div>

                <div className="flex items-center gap-2 font-mono text-xs shrink-0">
                  <button
                    onClick={() => openEditForm(edu)}
                    className="px-3 py-1 bg-white/10 hover:bg-white/15 text-white rounded cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(edu.id)}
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
