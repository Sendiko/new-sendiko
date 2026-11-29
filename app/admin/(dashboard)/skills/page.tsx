'use client';

import { useState, useEffect } from 'react';

interface SkillItem {
  id: string;
  name: string;
  yearsOfExp?: number | null;
  featured: boolean;
  order: number;
}

interface CategoryItem {
  id: string;
  name: string;
  skills: SkillItem[];
}

export default function AdminSkillsPage() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [newSkill, setNewSkill] = useState({
    categoryId: '',
    name: '',
    yearsOfExp: 3.0,
    featured: false,
  });

  const fetchSkills = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/skills');
      const json = await res.json();
      setCategories(json.data || []);
      if (json.data && json.data.length > 0 && !newSkill.categoryId) {
        setNewSkill((prev) => ({ ...prev, categoryId: json.data[0].id }));
      }
    } catch (err) {
      console.error('Failed to fetch skills:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkill.categoryId || !newSkill.name) return;

    try {
      await fetch('/api/skills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSkill),
      });

      setNewSkill({ ...newSkill, name: '' });
      fetchSkills();
    } catch (err) {
      console.error('Failed to add skill:', err);
    }
  };

  const handleDeleteSkill = async (id: string) => {
    if (!confirm('Delete this skill?')) return;
    try {
      await fetch(`/api/skills/${id}`, { method: 'DELETE' });
      fetchSkills();
    } catch (err) {
      console.error('Failed to delete skill:', err);
    }
  };

  const inputClass =
    'w-full px-3 py-2 rounded-md bg-[#0a0b0d] border border-white/15 text-white placeholder-slate-500 text-sm focus:border-sky-400 focus:outline-none transition-colors';

  return (
    <div className="space-y-8 max-w-5xl">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-white">Skills</h2>
        <p className="text-sm text-slate-400">
          Add or remove skills grouped by category.
        </p>
      </div>

      {/* Add Skill Form */}
      <form
        onSubmit={handleAddSkill}
        className="bg-[#111318] p-6 rounded-lg border border-white/10 space-y-4"
      >
        <h3 className="font-semibold text-base text-white">Add skill</h3>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300">Category</label>
            <select
              value={newSkill.categoryId}
              onChange={(e) => setNewSkill({ ...newSkill, categoryId: e.target.value })}
              className={inputClass}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300">Skill name</label>
            <input
              type="text"
              required
              value={newSkill.name}
              onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
              placeholder="e.g. Swift, Jetpack Compose"
              className={inputClass}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300">Years</label>
            <input
              type="number"
              step="0.5"
              value={newSkill.yearsOfExp || 0}
              onChange={(e) =>
                setNewSkill({ ...newSkill, yearsOfExp: parseFloat(e.target.value) || 0 })
              }
              className={inputClass}
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="w-full py-2 bg-white hover:bg-slate-200 text-[#0a0b0d] font-medium text-sm rounded-md transition-colors cursor-pointer"
            >
              Add skill
            </button>
          </div>
        </div>
      </form>

      {/* Categories & Skills */}
      {loading ? (
        <div className="p-8 text-sm font-mono text-slate-400">Loading skills...</div>
      ) : (
        <div className="space-y-6">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="bg-[#111318] p-6 rounded-lg border border-white/10 space-y-4"
            >
              <h3 className="font-semibold text-base text-white border-b border-white/10 pb-3">
                {cat.name} ({cat.skills.length})
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {cat.skills.map((s) => (
                  <div
                    key={s.id}
                    className="p-3 rounded-md bg-[#0a0b0d] border border-white/10 flex items-center justify-between text-sm"
                  >
                    <div className="flex items-baseline gap-2 min-w-0">
                      <span className="font-medium text-white truncate">{s.name}</span>
                      {s.yearsOfExp ? (
                        <span className="text-slate-400 font-mono text-xs shrink-0">
                          {s.yearsOfExp} yrs
                        </span>
                      ) : null}
                    </div>
                    <button
                      onClick={() => handleDeleteSkill(s.id)}
                      className="text-rose-400 hover:text-rose-300 text-xs font-mono px-2 py-1 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
