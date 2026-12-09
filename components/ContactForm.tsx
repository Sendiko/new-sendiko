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
      className="bg-white border border-[var(--border-hairline)] border-t-[3px] border-t-[#4D2DB7] p-6 sm:p-10 space-y-6"
    >
      <div className="space-y-2">
        <h2 className="type-heading text-[var(--ink-primary)]">Send a message</h2>
        <p className="type-body text-[var(--ink-muted)] max-w-[56ch]">
          Messages go straight to my inbox. I usually reply within one business day.
        </p>
      </div>

      {status === 'success' && (
        <div className="p-4 bg-[#F3F0FC] border-l-[3px] border-l-[#4D2DB7] text-[var(--ink-primary)] type-sm space-y-1">
          <p className="font-semibold">Message sent</p>
          <p className="text-[var(--ink-muted)]">
            Thanks for reaching out. I will get back to you soon.
          </p>
        </div>
      )}

      {status === 'error' && (
        <div className="p-4 bg-rose-50 border-l-[3px] border-l-rose-700 text-rose-950 type-sm space-y-1">
          <p className="font-semibold">Could not send message</p>
          <p className="text-rose-800">{errorMessage}</p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="space-y-2">
          <label
            htmlFor="senderName"
            className="block type-sm font-medium text-[var(--ink-primary)]"
          >
            Name
          </label>
          <input
            id="senderName"
            type="text"
            required
            value={formData.senderName}
            onChange={(e) => setFormData({ ...formData, senderName: e.target.value })}
            placeholder="Your name"
            className="w-full px-4 py-3 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/70 focus:border-[#4D2DB7] focus:bg-white focus:outline-none type-body transition-colors duration-200"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="senderEmail"
            className="block type-sm font-medium text-[var(--ink-primary)]"
          >
            Email
          </label>
          <input
            id="senderEmail"
            type="email"
            required
            value={formData.senderEmail}
            onChange={(e) => setFormData({ ...formData, senderEmail: e.target.value })}
            placeholder="you@company.com"
            className="w-full px-4 py-3 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/70 focus:border-[#4D2DB7] focus:bg-white focus:outline-none type-body transition-colors duration-200"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label
          htmlFor="subject"
          className="block type-sm font-medium text-[var(--ink-primary)]"
        >
          Subject
        </label>
        <input
          id="subject"
          type="text"
          required
          value={formData.subject}
          onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
          placeholder="Kotlin Android role, app architecture, or collaboration"
          className="w-full px-4 py-3 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/70 focus:border-[#4D2DB7] focus:bg-white focus:outline-none type-body transition-colors duration-200"
        />
      </div>

      <div className="space-y-2">
        <label
          htmlFor="message"
          className="block type-sm font-medium text-[var(--ink-primary)]"
        >
          Message
        </label>
        <textarea
          id="message"
          rows={5}
          required
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          placeholder="Share details about your product, team, or timeline..."
          className="w-full px-4 py-3 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/70 focus:border-[#4D2DB7] focus:bg-white focus:outline-none type-body transition-colors duration-200 resize-y"
        />
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={status === 'submitting'}
          className="w-full sm:w-auto px-7 py-3.5 bg-[#4D2DB7] hover:bg-[#3A2093] text-white font-semibold type-body transition-colors duration-200 disabled:opacity-50 cursor-pointer"
        >
          {status === 'submitting' ? 'Sending...' : 'Send message'}
        </button>
      </div>
    </form>
  );
}
