'use client';

import { useState } from 'react';

export default function ContactForm() {
  const [formData, setFormData] = useState({
    senderName: '',
    senderEmail: '',
    subject: '',
    message: '',
  });

  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');
    setErrorMessage('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to send message');
      }

      setStatus('success');
      setFormData({ senderName: '', senderEmail: '', subject: '', message: '' });
    } catch (err: unknown) {
      console.error(err);
      setStatus('error');
      setErrorMessage(err instanceof Error ? err.message : 'Something went wrong');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[#111318] p-6 sm:p-8 rounded-lg border border-white/10 space-y-6"
    >
      <div className="space-y-1">
        <h2 className="text-xl font-semibold text-white">Send a message</h2>
        <p className="text-sm text-slate-400">
          Messages go straight to my inbox. I usually reply within one business day.
        </p>
      </div>

      {status === 'success' && (
        <div className="p-4 rounded-md bg-emerald-950/50 border border-emerald-500/30 text-emerald-300 text-sm">
          <p className="font-medium">Message sent</p>
          <p className="text-xs text-emerald-300/80 mt-1">
            Thanks for reaching out. I will get back to you soon.
          </p>
        </div>
      )}

      {status === 'error' && (
        <div className="p-4 rounded-md bg-rose-950/50 border border-rose-500/30 text-rose-300 text-sm">
          <p className="font-medium">Could not send message</p>
          <p className="text-xs text-rose-300/80 mt-1">{errorMessage}</p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label htmlFor="senderName" className="block text-sm font-medium text-slate-300">
            Name
          </label>
          <input
            id="senderName"
            type="text"
            required
            value={formData.senderName}
            onChange={(e) => setFormData({ ...formData, senderName: e.target.value })}
            placeholder="Your name"
            className="w-full px-3 py-2 rounded-md bg-[#0a0b0d] border border-white/15 text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none text-sm transition-colors"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="senderEmail" className="block text-sm font-medium text-slate-300">
            Email
          </label>
          <input
            id="senderEmail"
            type="email"
            required
            value={formData.senderEmail}
            onChange={(e) => setFormData({ ...formData, senderEmail: e.target.value })}
            placeholder="you@company.com"
            className="w-full px-3 py-2 rounded-md bg-[#0a0b0d] border border-white/15 text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none text-sm transition-colors"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="subject" className="block text-sm font-medium text-slate-300">
          Subject
        </label>
        <input
          id="subject"
          type="text"
          required
          value={formData.subject}
          onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
          placeholder="Role inquiry, mobile app project, or consulting"
          className="w-full px-3 py-2 rounded-md bg-[#0a0b0d] border border-white/15 text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none text-sm transition-colors"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="message" className="block text-sm font-medium text-slate-300">
          Message
        </label>
        <textarea
          id="message"
          rows={5}
          required
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          placeholder="Share details about the role, project scope, or timeline..."
          className="w-full px-3 py-2 rounded-md bg-[#0a0b0d] border border-white/15 text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none text-sm transition-colors resize-y"
        />
      </div>

      <button
        type="submit"
        disabled={status === 'submitting'}
        className="w-full sm:w-auto px-6 py-3 bg-white hover:bg-slate-200 text-[#0a0b0d] font-medium rounded-md text-sm transition-colors disabled:opacity-50 cursor-pointer"
      >
        {status === 'submitting' ? 'Sending...' : 'Send message'}
      </button>
    </form>
  );
}
