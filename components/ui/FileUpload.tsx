'use client';

import React, { useState, useRef } from 'react';

interface FileUploadProps {
  value?: string;
  onChange: (url: string) => void;
  folder?: string;
  accept?: string;
  label?: string;
  placeholder?: string;
}

export default function FileUpload({
  value = '',
  onChange,
  folder = 'uploads',
  accept = 'image/*',
  label,
  placeholder = 'https://... or upload a file below',
}: FileUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (file: File) => {
    setError(null);
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', folder);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const json = await response.json();

      if (!response.ok || !json.success) {
        throw new Error(json.error || 'Failed to upload file');
      }

      onChange(json.data.url);
    } catch (err: unknown) {
      console.error('File upload error:', err);
      setError(err instanceof Error ? err.message : 'Upload failed. Ensure MinIO is running.');
    } finally {
      setUploading(false);
    }
  };

  const onFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleUpload(e.target.files[0]);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleUpload(e.dataTransfer.files[0]);
    }
  };

  const handleCopy = () => {
    if (value) {
      navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const isImage =
    value &&
    (value.match(/\.(jpeg|jpg|gif|png|svg|webp)($|\?)/i) ||
      value.startsWith('/api/storage/file') ||
      value.includes('http'));

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-medium text-slate-300">
          {label}
        </label>
      )}

      <div className="flex gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 bg-[#0a0b0d] border border-white/15 rounded-md px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400 transition-colors"
        />

        {value && (
          <button
            type="button"
            onClick={handleCopy}
            title="Copy URL"
            className="px-3 py-2 bg-[#181b22] hover:bg-white/10 border border-white/15 text-slate-200 rounded-md text-xs font-medium transition-colors cursor-pointer"
          >
            {copied ? 'Copied' : 'Copy'}
          </button>
        )}

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="px-4 py-2 bg-white hover:bg-slate-200 text-[#0a0b0d] rounded-md text-sm font-medium transition-colors flex items-center gap-2 disabled:opacity-50 cursor-pointer"
        >
          {uploading ? 'Uploading...' : 'Upload file'}
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        onChange={onFileSelect}
        className="hidden"
      />

      {!value && !uploading && (
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border border-dashed rounded-lg p-6 text-left cursor-pointer transition-colors ${
            dragActive
              ? 'border-sky-400 bg-sky-400/5'
              : 'border-white/15 hover:border-white/30 bg-[#0a0b0d]'
          }`}
        >
          <p className="text-sm text-slate-300 font-medium">
            Drop an image here, or click to browse
          </p>
          <p className="text-xs text-slate-500 mt-1 font-mono">
            Uploads to MinIO storage ({folder}/)
          </p>
        </div>
      )}

      {value && isImage && (
        <div className="relative group rounded-lg overflow-hidden border border-white/15 bg-[#0a0b0d] max-w-xs mt-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="Uploaded preview"
            className="w-full h-32 object-cover"
            onError={(e) => {
              (e.target as HTMLElement).style.display = 'none';
            }}
          />
          <div className="p-2 flex items-center justify-end gap-2 bg-[#111318] border-t border-white/10">
            <a
              href={value}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1 bg-white/10 hover:bg-white/15 text-slate-200 rounded text-xs font-medium transition-colors"
            >
              Open
            </a>
            <button
              type="button"
              onClick={() => onChange('')}
              className="px-3 py-1 bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 rounded text-xs font-medium transition-colors cursor-pointer"
            >
              Remove
            </button>
          </div>
        </div>
      )}

      {error && (
        <p className="text-xs text-rose-400 font-medium">{error}</p>
      )}
    </div>
  );
}
