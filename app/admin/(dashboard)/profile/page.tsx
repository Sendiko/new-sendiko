'use client';

import { useState, useEffect } from 'react';
import FileUpload from '@/components/ui/FileUpload';

export default function AdminProfilePage() {
  const [formData, setFormData] = useState({
    name: '',
    headline: '',
    bio: '',
    avatarUrl: '',
    location: '',
    yearsExperience: 5,
    appsPublished: 12,
    totalDownloads: 250000,
    githubUrl: '',
    linkedinUrl: '',
    twitterUrl: '',
    email: '',
    availableForHire: true,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      try {
        const res = await fetch('/api/profile');
        const json = await res.json();
        if (json.data) {
          setFormData(json.data);
        }
      } catch (err) {
        console.error('Failed to load profile:', err);
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setIsError(false);

    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error('Failed to update profile');

      setMessage('Profile updated.');
    } catch (err: unknown) {
      console.error(err);
      setIsError(true);
      setMessage(err instanceof Error ? err.message : 'Error updating profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl bg-white border border-[var(--border-hairline)] p-8 type-sm text-[var(--ink-muted)]">
        Loading profile...
      </div>
    );
  }

  const inputClass =
    'w-full px-4 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/70 type-body focus:border-[#4D2DB7] focus:bg-white focus:outline-none transition-colors duration-200';

  return (
    <div className="max-w-4xl space-y-8 hero-reveal">
      <div className="flex flex-wrap justify-between items-end gap-4 pb-6 border-b border-[var(--border-hairline)]">
        <div className="space-y-1.5">
          <h1 className="type-heading text-[var(--ink-primary)]">Profile</h1>
          <p className="type-body text-[var(--ink-muted)]">
            Update your identity, formal portrait, bio, and social links.
          </p>
        </div>

        {message && (
          <div
            className={`px-4 py-2.5 type-sm font-medium border-l-[3px] ${
              isError
                ? 'bg-rose-50 border-l-rose-700 text-rose-950'
                : 'bg-[#F3F0FC] border-l-[#4D2DB7] text-[var(--ink-primary)]'
            }`}
          >
            {message}
          </div>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[var(--border-hairline)] border-t-[3px] border-t-[#4D2DB7] p-6 sm:p-9 space-y-7"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-2">
            <label className="block type-sm font-medium text-[var(--ink-primary)]">
              Full name
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className={inputClass}
            />
          </div>

          <div className="space-y-2">
            <label className="block type-sm font-medium text-[var(--ink-primary)]">
              Email
            </label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="block type-sm font-medium text-[var(--ink-primary)]">
            Headline
          </label>
          <input
            type="text"
            required
            value={formData.headline}
            onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
            className={inputClass}
          />
        </div>

        <div className="space-y-2">
          <label className="block type-sm font-medium text-[var(--ink-primary)]">
            Short bio
          </label>
          <textarea
            rows={4}
            required
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            className={`${inputClass} resize-y`}
          />
        </div>

        <div className="pt-4 border-t border-[var(--border-hairline)] space-y-5">
          <FileUpload
            label="Formal portrait image"
            value={formData.avatarUrl || ''}
            onChange={(url) => setFormData({ ...formData, avatarUrl: url })}
            folder="avatars"
            placeholder="Upload formal portrait or paste URL..."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label className="block type-sm font-medium text-[var(--ink-primary)]">
                Location
              </label>
              <input
                type="text"
                value={formData.location || ''}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[var(--border-hairline)] grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="space-y-2">
            <label className="block type-sm font-medium text-[var(--ink-primary)]">
              Years of experience
            </label>
            <input
              type="number"
              value={formData.yearsExperience}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  yearsExperience: parseInt(e.target.value) || 0,
                })
              }
              className={`${inputClass} tabular-nums`}
            />
          </div>

          <div className="space-y-2">
            <label className="block type-sm font-medium text-[var(--ink-primary)]">
              Apps shipped
            </label>
            <input
              type="number"
              value={formData.appsPublished}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  appsPublished: parseInt(e.target.value) || 0,
                })
              }
              className={`${inputClass} tabular-nums`}
            />
          </div>

          <div className="space-y-2">
            <label className="block type-sm font-medium text-[var(--ink-primary)]">
              Total downloads
            </label>
            <input
              type="number"
              value={formData.totalDownloads}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  totalDownloads: parseInt(e.target.value) || 0,
                })
              }
              className={`${inputClass} tabular-nums`}
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[var(--border-hairline)] grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="space-y-2">
            <label className="block type-sm font-medium text-[var(--ink-primary)]">
              GitHub URL
            </label>
            <input
              type="text"
              value={formData.githubUrl || ''}
              onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
              className={inputClass}
            />
          </div>

          <div className="space-y-2">
            <label className="block type-sm font-medium text-[var(--ink-primary)]">
              LinkedIn URL
            </label>
            <input
              type="text"
              value={formData.linkedinUrl || ''}
              onChange={(e) => setFormData({ ...formData, linkedinUrl: e.target.value })}
              className={inputClass}
            />
          </div>

          <div className="space-y-2">
            <label className="block type-sm font-medium text-[var(--ink-primary)]">
              X / Twitter URL
            </label>
            <input
              type="text"
              value={formData.twitterUrl || ''}
              onChange={(e) => setFormData({ ...formData, twitterUrl: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <input
            id="hireStatus"
            type="checkbox"
            checked={formData.availableForHire}
            onChange={(e) =>
              setFormData({ ...formData, availableForHire: e.target.checked })
            }
            className="w-4 h-4 accent-[#4D2DB7]"
          />
          <label
            htmlFor="hireStatus"
            className="type-body text-[var(--ink-primary)] cursor-pointer"
          >
            Available for hire or consulting
          </label>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-7 py-3.5 bg-[#4D2DB7] hover:bg-[#3A2093] text-white font-semibold type-body transition-colors duration-200 disabled:opacity-50 cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
