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
    'w-full px-4 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/70 type-body focus:border-[#4D2DB7] focus:bg-white focus:outline-none transition-colors duration-200';

  return (
    <div className="space-y-10 max-w-6xl hero-reveal">
      <div className="pb-6 border-b border-[var(--border-hairline)] space-y-1.5">
        <h1 className="type-heading text-[var(--ink-primary)]">Skills</h1>
        <p className="type-body text-[var(--ink-muted)]">
          Add or remove skills grouped by technical category.
        </p>
      </div>

      {/* Add Skill Form */}
      <form
        onSubmit={handleAddSkill}
        className="bg-white border border-[var(--border-hairline)] border-t-[3px] border-t-[#4D2DB7] p-6 sm:p-8 space-y-5"
      >
        <h2 className="font-display font-bold type-body text-[var(--ink-primary)]">
          Add skill
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
          <div className="sm:col-span-3 space-y-2">
            <label className="block type-sm font-medium text-[var(--ink-primary)]">
              Category
            </label>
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

          <div className="sm:col-span-4 space-y-2">
            <label className="block type-sm font-medium text-[var(--ink-primary)]">
              Skill name
            </label>
            <input
              type="text"
              required
              value={newSkill.name}
              onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
              placeholder="e.g. Kotlin, Jetpack Compose"
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-2 space-y-2">
            <label className="block type-sm font-medium text-[var(--ink-primary)]">
              Years
            </label>
            <input
              type="number"
              step="0.5"
              value={newSkill.yearsOfExp || 0}
              onChange={(e) =>
                setNewSkill({
                  ...newSkill,
                  yearsOfExp: parseFloat(e.target.value) || 0,
                })
              }
              className={`${inputClass} tabular-nums`}
            />
          </div>

          <div className="sm:col-span-3">
            <button
              type="submit"
              className="w-full py-3 bg-[#4D2DB7] hover:bg-[#3A2093] text-white font-semibold type-sm transition-colors duration-200 cursor-pointer"
            >
              Add skill
            </button>
          </div>
        </div>
      </form>

      {/* Categories & Skills Hairline Matrix */}
      {loading ? (
        <div className="bg-white border border-[var(--border-hairline)] p-8 type-sm text-[var(--ink-muted)]">
          Loading skills...
        </div>
      ) : categories.length === 0 ? (
        <div className="bg-white border border-[var(--border-hairline)] p-8 type-body text-[var(--ink-muted)]">
          No skill categories available yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {categories.map((cat, idx) => (
            <section
              key={cat.id}
              className={`bg-white border border-[var(--border-hairline)] border-t-[3px] ${
                idx === 0 ? 'border-t-[#E8B50D]' : 'border-t-[#4D2DB7]'
              }`}
            >
              <div className="px-6 py-4 border-b border-[var(--border-hairline)] flex items-baseline justify-between gap-4">
                <h2 className="font-display font-bold type-body text-[var(--ink-primary)]">
                  {cat.name}
                </h2>
                <span className="type-sm text-[var(--ink-muted)] tabular-nums">
                  {cat.skills.length}
                </span>
              </div>

              <div className="divide-y divide-[var(--border-hairline)]">
                {cat.skills.map((s) => (
                  <div
                    key={s.id}
                    className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-[var(--bg-canvas)]/70 transition-colors duration-150"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {s.featured && (
                        <span
                          aria-hidden="true"
                          className="w-1.5 h-4 bg-[#E8B50D] shrink-0 block"
                        />
                      )}
                      <span className="type-body font-medium text-[var(--ink-primary)] truncate">
                        {s.name}
                      </span>
                      {s.yearsOfExp ? (
                        <span className="type-sm text-[var(--ink-muted)] tabular-nums shrink-0">
                          {s.yearsOfExp} yrs
                        </span>
                      ) : null}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteSkill(s.id)}
                      className="type-sm font-medium text-rose-700 hover:text-rose-900 transition-colors duration-200 cursor-pointer shrink-0"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
