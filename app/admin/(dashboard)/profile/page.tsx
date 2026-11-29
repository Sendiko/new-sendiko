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
      setMessage(err instanceof Error ? err.message : 'Error updating profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-sm font-mono text-slate-400">Loading profile...</div>;
  }

  const inputClass =
    'w-full px-3 py-2 rounded-md bg-[#0a0b0d] border border-white/15 text-white placeholder-slate-500 text-sm focus:border-sky-400 focus:outline-none transition-colors';

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-white">Profile</h2>
          <p className="text-sm text-slate-400">
            Update your name, headline, bio, avatar, and links.
          </p>
        </div>
        {message && (
          <span className="px-3 py-2 bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 font-mono text-xs rounded-md">
            {message}
          </span>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-[#111318] p-6 sm:p-8 rounded-lg border border-white/10 space-y-6"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300">Full name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className={inputClass}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300">Email</label>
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
          <label className="block text-sm font-medium text-slate-300">Headline</label>
          <input
            type="text"
            required
            value={formData.headline}
            onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
            className={inputClass}
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-300">Short bio</label>
          <textarea
            rows={4}
            required
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            className={`${inputClass} resize-y`}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <FileUpload
              label="Avatar image"
              value={formData.avatarUrl || ''}
              onChange={(url) => setFormData({ ...formData, avatarUrl: url })}
              folder="avatars"
              placeholder="Upload avatar or paste URL..."
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300">Location</label>
            <input
              type="text"
              value={formData.location || ''}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300">Years of experience</label>
            <input
              type="number"
              value={formData.yearsExperience}
              onChange={(e) =>
                setFormData({ ...formData, yearsExperience: parseInt(e.target.value) || 0 })
              }
              className={inputClass}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300">Apps shipped</label>
            <input
              type="number"
              value={formData.appsPublished}
              onChange={(e) =>
                setFormData({ ...formData, appsPublished: parseInt(e.target.value) || 0 })
              }
              className={inputClass}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300">Total downloads</label>
            <input
              type="number"
              value={formData.totalDownloads}
              onChange={(e) =>
                setFormData({ ...formData, totalDownloads: parseInt(e.target.value) || 0 })
              }
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300">GitHub URL</label>
            <input
              type="text"
              value={formData.githubUrl || ''}
              onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
              className={inputClass}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300">LinkedIn URL</label>
            <input
              type="text"
              value={formData.linkedinUrl || ''}
              onChange={(e) => setFormData({ ...formData, linkedinUrl: e.target.value })}
              className={inputClass}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300">X / Twitter URL</label>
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
            onChange={(e) => setFormData({ ...formData, availableForHire: e.target.checked })}
            className="w-4 h-4 accent-sky-400 rounded"
          />
          <label htmlFor="hireStatus" className="text-sm text-slate-200">
            Available for hire or consulting
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-6 py-3 bg-white hover:bg-slate-200 text-[#0a0b0d] font-medium text-sm rounded-md transition-colors disabled:opacity-50 cursor-pointer"
        >
          {saving ? 'Saving...' : 'Save changes'}
        </button>
      </form>
    </div>
  );
}
