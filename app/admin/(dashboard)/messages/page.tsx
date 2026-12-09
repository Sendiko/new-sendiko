'use client';

import { useState, useEffect } from 'react';

interface ContactMessage {
  id: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
  status: 'UNREAD' | 'READ' | 'ARCHIVED';
  createdAt: string;
}

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/contact');
      const json = await res.json();
      setMessages(json.data || []);
    } catch (err) {
      console.error('Failed to fetch messages:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const toggleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'UNREAD' ? 'READ' : 'UNREAD';
    try {
      await fetch(`/api/contact/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      fetchMessages();
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this message?')) return;
    try {
      await fetch(`/api/contact/${id}`, { method: 'DELETE' });
      fetchMessages();
    } catch (err) {
      console.error('Failed to delete message:', err);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl hero-reveal">
      <div className="pb-6 border-b border-[var(--border-hairline)] space-y-1.5">
        <h1 className="type-heading text-[var(--ink-primary)]">Messages</h1>
        <p className="type-body text-[var(--ink-muted)]">
          Inquiries sent through your portfolio contact form.
        </p>
      </div>

      {loading ? (
        <div className="bg-white border border-[var(--border-hairline)] p-8 type-sm text-[var(--ink-muted)]">
          Loading messages...
        </div>
      ) : messages.length === 0 ? (
        <div className="bg-white border border-[var(--border-hairline)] border-l-[3px] border-l-[#E8B50D] p-8 type-body text-[var(--ink-muted)]">
          No messages received yet.
        </div>
      ) : (
        <div className="bg-white border border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]">
          {messages.map((msg) => (
            <article
              key={msg.id}
              className={`p-6 sm:p-8 space-y-4 border-l-[3px] ${
                msg.status === 'UNREAD'
                  ? 'border-l-[#E8B50D] bg-white'
                  : 'border-l-transparent bg-[var(--bg-canvas)]/45'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-hairline)]">
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <span className="font-display font-bold type-body text-[var(--ink-primary)]">
                    {msg.senderName}
                  </span>
                  <a
                    href={`mailto:${msg.senderEmail}`}
                    className="type-sm font-medium text-[#4D2DB7] hover:text-[#24125E] transition-colors duration-200"
                  >
                    {msg.senderEmail}
                  </a>
                </div>

                <div className="flex flex-wrap items-center gap-4 type-sm">
                  <span className="text-[var(--ink-muted)] tabular-nums">
                    {new Date(msg.createdAt).toLocaleString()}
                  </span>

                  <button
                    type="button"
                    onClick={() => toggleStatus(msg.id, msg.status)}
                    className={`px-3 py-1 border font-medium cursor-pointer transition-colors duration-200 ${
                      msg.status === 'UNREAD'
                        ? 'bg-[#FFF9E3] text-[#120F1D] border-[#E8B50D]'
                        : 'bg-white text-[var(--ink-muted)] border-[var(--border-hairline)] hover:border-[#4D2DB7] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {msg.status === 'UNREAD' ? 'Unread' : 'Read'}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(msg.id)}
                    className="font-medium text-rose-700 hover:text-rose-900 transition-colors duration-200 cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div className="space-y-2 max-w-[64ch]">
                <h2 className="font-semibold type-body text-[var(--ink-primary)]">
                  {msg.subject}
                </h2>
                <p className="type-body text-[var(--ink-muted)] whitespace-pre-line">
                  {msg.message}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
