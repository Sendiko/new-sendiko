'use client';

import { useState, useEffect } from 'react';
import FileUpload from '@/components/ui/FileUpload';

interface StorageItem {
  key: string;
  url: string;
  size: number;
  lastModified: string;
}

export default function AdminStoragePage() {
  const [files, setFiles] = useState<StorageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeFolder, setActiveFolder] = useState<string>('all');
  const [uploadFolder, setUploadFolder] = useState<string>('uploads');
  const [lastUploadedUrl, setLastUploadedUrl] = useState<string>('');
  const [deletingKey, setDeletingKey] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const fetchFiles = async () => {
    setLoading(true);
    setError(null);
    try {
      const prefix = activeFolder === 'all' ? '' : `${activeFolder}/`;
      const res = await fetch(`/api/upload?prefix=${encodeURIComponent(prefix)}`);
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Failed to fetch storage items');
      }
      setFiles(json.data || []);
    } catch (err: unknown) {
      console.error('Error fetching storage list:', err);
      setError(
        err instanceof Error ? err.message : 'Error connecting to MinIO object storage.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeFolder]);

  const handleDelete = async (key: string) => {
    if (!confirm(`Delete "${key}" from MinIO?`)) return;

    setDeletingKey(key);
    try {
      const res = await fetch(`/api/upload?key=${encodeURIComponent(key)}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Failed to delete file');
      }
      setFiles((prev) => prev.filter((f) => f.key !== key));
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Error deleting file');
    } finally {
      setDeletingKey(null);
    }
  };

  const copyToClipboard = (text: string, keyIdentifier: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(keyIdentifier);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="max-w-6xl space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-white">Storage & media</h2>
          <p className="text-sm text-slate-400">
            Manage files stored in MinIO (proxied through the Next.js API).
          </p>
        </div>

        <button
          onClick={fetchFiles}
          disabled={loading}
          className="px-4 py-2 bg-[#111318] hover:bg-white/10 text-slate-200 border border-white/15 rounded-md text-sm font-medium transition-colors self-start sm:self-auto cursor-pointer"
        >
          {loading ? 'Refreshing...' : 'Refresh bucket'}
        </button>
      </div>

      {/* Upload Section */}
      <div className="bg-[#111318] border border-white/10 rounded-lg p-6 space-y-4">
        <h3 className="text-base font-semibold text-white">Upload asset</h3>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-mono text-slate-400 mr-2">Folder:</span>
          {['uploads', 'projects', 'avatars', 'skills'].map((f) => (
            <button
              key={f}
              onClick={() => setUploadFolder(f)}
              className={`px-3 py-1 text-xs font-mono rounded-md transition-colors border cursor-pointer ${
                uploadFolder === f
                  ? 'bg-white text-[#0a0b0d] border-white font-medium'
                  : 'bg-[#0a0b0d] text-slate-400 border-white/10 hover:text-white'
              }`}
            >
              /{f}
            </button>
          ))}
        </div>

        <FileUpload
          value={lastUploadedUrl}
          onChange={(url) => {
            setLastUploadedUrl(url);
            fetchFiles();
          }}
          folder={uploadFolder}
          placeholder="Upload file or paste URL..."
        />
      </div>

      {/* Filter Tabs & Files Grid */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-3">
          <div className="flex flex-wrap gap-2">
            {['all', 'uploads', 'projects', 'avatars', 'skills'].map((folder) => (
              <button
                key={folder}
                onClick={() => setActiveFolder(folder)}
                className={`px-3 py-2 text-xs font-mono rounded-md transition-colors cursor-pointer ${
                  activeFolder === folder
                    ? 'bg-white text-[#0a0b0d] font-medium'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {folder}
              </button>
            ))}
          </div>

          <span className="text-xs font-mono text-slate-400">
            {files.length} {files.length === 1 ? 'file' : 'files'}
          </span>
        </div>

        {error && (
          <div className="bg-rose-950/50 border border-rose-500/30 rounded-md p-4 text-sm text-rose-300">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-48 bg-[#111318] rounded-lg border border-white/10"
              />
            ))}
          </div>
        ) : files.length === 0 ? (
          <div className="p-8 bg-[#111318] rounded-lg border border-white/10 space-y-1">
            <h3 className="text-white font-medium text-sm">No files found</h3>
            <p className="text-slate-400 text-xs">Upload a file above to add media.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {files.map((file) => {
              const isImg = file.key.match(/\.(jpg|jpeg|png|gif|webp|svg)$/i);

              return (
                <div
                  key={file.key}
                  className="bg-[#111318] border border-white/10 hover:border-white/25 rounded-lg overflow-hidden flex flex-col transition-colors"
                >
                  <div className="h-36 bg-[#0a0b0d] flex items-center justify-center overflow-hidden border-b border-white/10">
                    {isImg ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={file.url}
                        alt={file.key}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <span className="text-xs font-mono text-slate-500">
                        {file.key.split('.').pop() || 'file'}
                      </span>
                    )}
                  </div>

                  <div className="p-3 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-white truncate" title={file.key}>
                        {file.key}
                      </p>
                      <div className="flex items-center justify-between text-xs font-mono text-slate-400 mt-1">
                        <span>{formatBytes(file.size)}</span>
                        <span>{new Date(file.lastModified).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-white/10 text-xs font-mono">
                      <button
                        onClick={() => copyToClipboard(file.url, file.key)}
                        className="flex-1 py-1 px-2 bg-white/10 hover:bg-white/15 text-slate-200 rounded transition-colors cursor-pointer"
                      >
                        {copiedKey === file.key ? 'Copied' : 'Copy URL'}
                      </button>

                      <a
                        href={file.url}
                        target="_blank"
                        rel="noreferrer"
                        className="py-1 px-2 bg-[#0a0b0d] hover:bg-white/10 text-slate-300 border border-white/10 rounded transition-colors"
                      >
                        Open
                      </a>

                      <button
                        onClick={() => handleDelete(file.key)}
                        disabled={deletingKey === file.key}
                        className="py-1 px-2 bg-rose-950/50 hover:bg-rose-900/70 text-rose-300 rounded transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {deletingKey === file.key ? '...' : 'Del'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
