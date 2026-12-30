'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { CvVisibilityValue } from '@/lib/cv';
import type { CoverLetterContent, LinkedCvSummary } from '@/lib/cover-letter';
import { formatCoverLetterPlainText } from '@/lib/cover-letter';

interface CoverLetterToolbarProps {
  letterId: string;
  slug: string;
  title: string;
  visibility: CvVisibilityValue;
  linkedCv: LinkedCvSummary | null;
  content: CoverLetterContent;
  isAdmin: boolean;
}

export default function CoverLetterToolbar({
  letterId,
  slug,
  title,
  visibility,
  linkedCv,
  content,
  isAdmin,
}: CoverLetterToolbarProps) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedText, setCopiedText] = useState(false);

  const canViewLinkedCv =
    linkedCv && (linkedCv.visibility !== 'DRAFT' || isAdmin);

  const handlePrint = () => {
    window.print();
  };

  const handleCopyLink = async () => {
    try {
      const shareUrl = `${window.location.origin}/cover-letter/${slug}`;
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  const handleCopyText = async () => {
    try {
      const plainText = formatCoverLetterPlainText(content);
      await navigator.clipboard.writeText(plainText);
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2000);
    } catch {
      setCopiedText(false);
    }
  };

  return (
    <header className="print:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[var(--border-hairline)]">
      <div className="max-w-[210mm] mx-auto px-4 sm:px-0 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-4 min-w-0">
          <Link
            href="/"
            className="type-sm font-medium text-[var(--ink-muted)] hover:text-[#4D2DB7] transition-colors duration-200 whitespace-nowrap"
          >
            ← Portfolio
          </Link>

          <span
            aria-hidden="true"
            className="hidden sm:block h-4 w-px bg-[var(--border-hairline)]"
          />

          <span className="hidden sm:inline-block type-sm font-medium text-[var(--ink-primary)] truncate">
            {title}
          </span>

          {visibility === 'DRAFT' ? (
            <span className="px-2 py-0.5 text-xs font-semibold uppercase tracking-wide bg-amber-100 text-amber-900 border border-amber-300 shrink-0">
              Draft Preview
            </span>
          ) : visibility === 'UNLISTED' && isAdmin ? (
            <span className="px-2 py-0.5 text-xs font-semibold uppercase tracking-wide bg-[#F3F0FC] text-[#4D2DB7] border border-[#4D2DB7]/30 shrink-0">
              Unlisted
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {canViewLinkedCv ? (
            <Link
              href={`/cv/${linkedCv.slug}`}
              className="hidden md:inline-block px-3.5 py-2 border border-[var(--border-hairline)] hover:border-[#4D2DB7] text-[var(--ink-primary)] hover:text-[#4D2DB7] type-sm font-medium transition-colors duration-200 whitespace-nowrap"
            >
              View CV →
            </Link>
          ) : null}

          {isAdmin ? (
            <Link
              href={`/admin/cover-letters/${letterId}`}
              className="px-3.5 py-2 border border-[var(--border-hairline)] hover:border-[#4D2DB7] text-[var(--ink-primary)] hover:text-[#4D2DB7] type-sm font-medium transition-colors duration-200"
            >
              Edit
            </Link>
          ) : null}

          <button
            type="button"
            onClick={handleCopyText}
            className="hidden sm:inline-block px-3.5 py-2 border border-[var(--border-hairline)] hover:border-[#4D2DB7] text-[var(--ink-primary)] hover:text-[#4D2DB7] type-sm font-medium transition-colors duration-200 cursor-pointer whitespace-nowrap"
          >
            {copiedText ? 'Text copied' : 'Copy text'}
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            className="px-3.5 py-2 border border-[var(--border-hairline)] hover:border-[#4D2DB7] text-[var(--ink-primary)] hover:text-[#4D2DB7] type-sm font-medium transition-colors duration-200 cursor-pointer whitespace-nowrap"
          >
            {copiedLink ? 'Link copied' : 'Copy link'}
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="px-4 py-2 bg-[#4D2DB7] hover:bg-[#3A2093] text-white type-sm font-semibold transition-colors duration-200 cursor-pointer whitespace-nowrap"
          >
            Download / Print PDF
          </button>
        </div>
      </div>
    </header>
  );
}
