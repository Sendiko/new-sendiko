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
      setError(
        err instanceof Error
          ? err.message
          : 'Upload failed. Ensure MinIO is running.'
      );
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
    <div className="space-y-2.5">
      {label && (
        <label className="block type-sm font-medium text-[var(--ink-primary)]">
          {label}
        </label>
      )}

      <div className="flex flex-wrap sm:flex-nowrap gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 min-w-0 px-4 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/70 focus:border-[#4D2DB7] focus:bg-white focus:outline-none type-sm transition-colors duration-200"
        />

        {value && (
          <button
            type="button"
            onClick={handleCopy}
            title="Copy URL"
            className="px-4 py-2.5 bg-white hover:bg-[var(--bg-surface-muted)] border border-[var(--border-hairline)] text-[var(--ink-primary)] type-sm font-medium transition-colors duration-200 cursor-pointer shrink-0"
          >
            {copied ? 'Copied' : 'Copy'}
          </button>
        )}

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="px-5 py-2.5 bg-[#4D2DB7] hover:bg-[#3A2093] text-white type-sm font-semibold transition-colors duration-200 disabled:opacity-50 cursor-pointer shrink-0"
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
          className={`border border-dashed p-6 text-left cursor-pointer transition-colors duration-200 ${
            dragActive
              ? 'border-[#4D2DB7] bg-[#F3F0FC]'
              : 'border-[var(--border-hairline)] hover:border-[#4D2DB7] bg-[var(--bg-canvas)]'
          }`}
        >
          <p className="type-sm text-[var(--ink-primary)] font-medium">
            Drop an image here, or click to browse
          </p>
          <p className="type-sm text-[var(--ink-muted)] mt-1">
            Uploads to MinIO storage ({folder}/)
          </p>
        </div>
      )}

      {value && isImage && (
        <div className="border border-[var(--border-hairline)] bg-white max-w-sm mt-2 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="Uploaded preview"
            className="w-full aspect-[4/3] object-cover object-top bg-[var(--bg-surface-muted)]"
            onError={(e) => {
              (e.target as HTMLElement).style.display = 'none';
            }}
          />
          <div className="px-4 py-2.5 flex items-center justify-end gap-4 bg-[var(--bg-canvas)] border-t border-[var(--border-hairline)] type-sm">
            <a
              href={value}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-[#4D2DB7] hover:text-[#24125E] transition-colors duration-200"
            >
              Open
            </a>
            <button
              type="button"
              onClick={() => onChange('')}
              className="font-medium text-rose-700 hover:text-rose-900 transition-colors duration-200 cursor-pointer"
            >
              Remove
            </button>
          </div>
        </div>
      )}

      {error && <p className="type-sm text-rose-700 font-medium">{error}</p>}
    </div>
  );
}
