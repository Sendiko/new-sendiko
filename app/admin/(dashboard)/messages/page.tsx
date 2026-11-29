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
    <div className="space-y-6 max-w-5xl">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-white">Messages</h2>
        <p className="text-sm text-slate-400">
          Submissions sent from your portfolio contact form.
        </p>
      </div>

      {loading ? (
        <div className="p-8 text-sm font-mono text-slate-400">Loading messages...</div>
      ) : messages.length === 0 ? (
        <div className="bg-[#111318] p-8 rounded-lg border border-white/10 text-sm text-slate-400">
          No messages received yet.
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`p-6 rounded-lg border space-y-4 ${
                msg.status === 'UNREAD'
                  ? 'bg-[#111318] border-sky-400/40'
                  : 'bg-[#111318]/60 border-white/10'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="font-semibold text-white text-base">{msg.senderName}</span>
                  <a
                    href={`mailto:${msg.senderEmail}`}
                    className="text-xs font-mono text-sky-400 hover:underline"
                  >
                    {msg.senderEmail}
                  </a>
                </div>

                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className="text-slate-500">
                    {new Date(msg.createdAt).toLocaleString()}
                  </span>
                  <button
                    onClick={() => toggleStatus(msg.id, msg.status)}
                    className={`px-2 py-1 rounded border cursor-pointer ${
                      msg.status === 'UNREAD'
                        ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/30'
                        : 'bg-[#0a0b0d] text-slate-400 border-white/10'
                    }`}
                  >
                    {msg.status === 'UNREAD' ? 'Unread' : 'Read'}
                  </button>
                  <button
                    onClick={() => handleDelete(msg.id)}
                    className="px-2 py-1 bg-rose-950/50 text-rose-300 rounded hover:bg-rose-900/70 cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <h3 className="font-medium text-white text-sm">{msg.subject}</h3>
                <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                  {msg.message}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
