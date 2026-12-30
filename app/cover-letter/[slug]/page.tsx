import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CvVisibility } from '@prisma/client';
import prisma from '@/lib/prisma';
import { safeQuery } from '@/lib/safe-prisma';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { normalizeCoverLetterContent } from '@/lib/cover-letter';
import CoverLetterDocument from '@/components/cover-letter/CoverLetterDocument';
import CoverLetterToolbar from '@/components/cover-letter/CoverLetterToolbar';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function getCoverLetterBySlug(slug: string) {
  return safeQuery(
    () =>
      prisma.coverLetter.findUnique({
        where: { slug },
        include: {
          cv: {
            select: {
              id: true,
              slug: true,
              title: true,
              visibility: true,
            },
          },
        },
      }),
    null
  );
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [letter, isAdmin] = await Promise.all([
    getCoverLetterBySlug(slug),
    isAdminAuthenticated(),
  ]);

  if (!letter || (letter.visibility === CvVisibility.DRAFT && !isAdmin)) {
    return {
      title: 'Cover Letter Not Found',
      robots: { index: false, follow: false },
    };
  }

  const content = normalizeCoverLetterContent(letter.content);
  const name = content.sender.fullName.trim() || 'Rizky Sendiko';
  const company = letter.company || content.recipient.company.trim();

  return {
    title: company ? `${name} - Cover Letter (${company})` : `${name} - ${letter.title}`,
    description:
      content.letter.opening.trim().slice(0, 160) ||
      `Cover letter from ${name}`,
    alternates: {
      canonical: `/cover-letter/${letter.slug}`,
    },
    robots:
      letter.visibility !== CvVisibility.PUBLIC
        ? { index: false, follow: false }
        : undefined,
  };
}

export default async function CoverLetterDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const [letter, isAdmin] = await Promise.all([
    getCoverLetterBySlug(slug),
    isAdminAuthenticated(),
  ]);

  if (!letter) {
    notFound();
  }

  if (letter.visibility === CvVisibility.DRAFT && !isAdmin) {
    notFound();
  }

  const content = normalizeCoverLetterContent(letter.content);

  return (
    <div className="cv-page-wrapper min-h-screen bg-[var(--bg-canvas)] pb-16 print:bg-white print:pb-0">
      <CoverLetterToolbar
        letterId={letter.id}
        slug={letter.slug}
        title={letter.title}
        visibility={letter.visibility}
        linkedCv={letter.cv}
        content={content}
        isAdmin={isAdmin}
      />

      {letter.visibility === CvVisibility.DRAFT ? (
        <div className="print:hidden max-w-[210mm] mx-auto px-4 sm:px-0 pt-6">
          <div className="bg-amber-50 border-l-[3px] border-l-amber-600 border border-amber-200 px-4 py-3 text-sm text-amber-950">
            <strong>Draft preview:</strong> This cover letter is currently set
            to Draft and is only visible to you while signed in to Studio Admin.
          </div>
        </div>
      ) : null}

      <div className="px-4 sm:px-6 pt-8 print:p-0">
        <CoverLetterDocument content={content} />
      </div>
    </div>
  );
}
