'use client';

import { useState, useEffect } from 'react';
import FileUpload from '@/components/ui/FileUpload';

interface StorageItem {
  key: string;
  url: string;
  size: number;
  lastModified: string;
}

const UPLOAD_FOLDERS = ['uploads', 'projects', 'avatars', 'skills'] as const;
const FILTER_FOLDERS = ['all', 'uploads', 'projects', 'avatars', 'skills'] as const;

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
        err instanceof Error
          ? err.message
          : 'Error connecting to MinIO object storage.'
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
    <div className="max-w-6xl space-y-10 hero-reveal">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[var(--border-hairline)]">
        <div className="space-y-1.5">
          <h1 className="type-heading text-[var(--ink-primary)]">Storage & media</h1>
          <p className="type-body text-[var(--ink-muted)]">
            Upload and manage portrait photos and Dribbble showcases stored in MinIO.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchFiles}
          disabled={loading}
          className="px-5 py-2.5 bg-white hover:bg-[var(--bg-surface-muted)] text-[var(--ink-primary)] border border-[var(--border-hairline)] hover:border-[#4D2DB7] type-sm font-medium transition-colors duration-200 self-start sm:self-auto cursor-pointer"
        >
          {loading ? 'Refreshing...' : 'Refresh bucket'}
        </button>
      </div>

      {/* Upload Section */}
      <section className="bg-white border border-[var(--border-hairline)] border-t-[3px] border-t-[#4D2DB7] p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display font-bold type-body text-[var(--ink-primary)]">
            Upload asset
          </h2>

          <div
            role="tablist"
            aria-label="Target upload folder"
            className="inline-flex flex-wrap border border-[var(--border-hairline)] divide-x divide-[var(--border-hairline)]"
          >
            {UPLOAD_FOLDERS.map((folder) => {
              const selected = uploadFolder === folder;
              return (
                <button
                  key={folder}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => setUploadFolder(folder)}
                  className={`px-3.5 py-1.5 type-sm font-medium transition-colors duration-200 cursor-pointer ${
                    selected
                      ? 'bg-[#4D2DB7] text-white'
                      : 'bg-white text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-surface-muted)]'
                  }`}
                >
                  /{folder}
                </button>
              );
            })}
          </div>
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
      </section>

      {/* Filter Tabs & Files Grid */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]">
          <div
            role="tablist"
            aria-label="Filter stored assets by folder"
            className="inline-flex flex-wrap border border-[var(--border-hairline)] bg-white divide-x divide-[var(--border-hairline)]"
          >
            {FILTER_FOLDERS.map((folder) => {
              const selected = activeFolder === folder;
              return (
                <button
                  key={folder}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => setActiveFolder(folder)}
                  className={`px-4 py-2 type-sm font-medium transition-colors duration-200 cursor-pointer ${
                    selected
                      ? 'bg-[#4D2DB7] text-white'
                      : 'bg-white text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-surface-muted)]'
                  }`}
                >
                  {folder === 'all' ? 'All files' : folder}
                </button>
              );
            })}
          </div>

          <span className="type-sm text-[var(--ink-muted)] tabular-nums">
            {files.length} {files.length === 1 ? 'file' : 'files'}
          </span>
        </div>

        {error && (
          <div className="bg-rose-50 border-l-[3px] border-l-rose-700 p-4 type-sm text-rose-950">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white border border-[var(--border-hairline)]"
              >
                <div className="aspect-[4/3] bg-[var(--bg-surface-muted)]" />
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-[var(--bg-surface-muted)] w-3/4" />
                  <div className="h-4 bg-[var(--bg-surface-muted)] w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : files.length === 0 ? (
          <div className="p-8 bg-white border border-[var(--border-hairline)] border-l-[3px] border-l-[#E8B50D] space-y-1">
            <h3 className="font-display font-bold type-body text-[var(--ink-primary)]">
              No files found
            </h3>
            <p className="type-sm text-[var(--ink-muted)]">
              Upload a portrait or Dribbble showcase image above to add media.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {files.map((file) => {
              const isImg = file.key.match(/\.(jpg|jpeg|png|gif|webp|svg)$/i);

              return (
                <article
                  key={file.key}
                  className="bg-white border border-[var(--border-hairline)] hover:border-[#4D2DB7] overflow-hidden flex flex-col transition-colors duration-200"
                >
                  <div className="aspect-[4/3] bg-[#160D35] flex items-center justify-center overflow-hidden border-b border-[var(--border-hairline)]">
                    {isImg ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={file.url}
                        alt={file.key}
                        className="w-full h-full object-cover object-center"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <span className="type-sm font-medium text-white/75">
                        {file.key.split('.').pop() || 'file'}
                      </span>
                    )}
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1">
                      <p
                        className="type-sm font-semibold text-[var(--ink-primary)] truncate"
                        title={file.key}
                      >
                        {file.key}
                      </p>
                      <div className="flex items-center justify-between type-sm text-[var(--ink-muted)] tabular-nums">
                        <span>{formatBytes(file.size)}</span>
                        <span>{new Date(file.lastModified).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-3 border-t border-[var(--border-hairline)] type-sm">
                      <button
                        type="button"
                        onClick={() => copyToClipboard(file.url, file.key)}
                        className="font-semibold text-[#4D2DB7] hover:text-[#24125E] transition-colors duration-200 cursor-pointer"
                      >
                        {copiedKey === file.key ? 'Copied' : 'Copy URL'}
                      </button>

                      <div className="flex items-center gap-4">
                        <a
                          href={file.url}
                          target="_blank"
                          rel="noreferrer"
                          className="font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors duration-200"
                        >
                          Open
                        </a>
                        <button
                          type="button"
                          onClick={() => handleDelete(file.key)}
                          disabled={deletingKey === file.key}
                          className="font-medium text-rose-700 hover:text-rose-900 transition-colors duration-200 cursor-pointer disabled:opacity-50"
                        >
                          {deletingKey === file.key ? '...' : 'Delete'}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
