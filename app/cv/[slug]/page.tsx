import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CvVisibility } from '@prisma/client';
import prisma from '@/lib/prisma';
import { safeQuery } from '@/lib/safe-prisma';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { normalizeCvContent } from '@/lib/cv';
import CvDocument from '@/components/cv/CvDocument';
import CvToolbar from '@/components/cv/CvToolbar';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function getCvBySlug(slug: string) {
  return safeQuery(
    () =>
      prisma.cv.findUnique({
        where: { slug },
      }),
    null
  );
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [cv, isAdmin] = await Promise.all([
    getCvBySlug(slug),
    isAdminAuthenticated(),
  ]);

  if (!cv || (cv.visibility === CvVisibility.DRAFT && !isAdmin)) {
    return {
      title: 'CV Not Found',
      robots: { index: false, follow: false },
    };
  }

  const content = normalizeCvContent(cv.content);
  const name = content.basics.fullName.trim() || 'Rizky Sendiko';
  const role = content.basics.headline.trim() || cv.title;

  return {
    title: `${name} - ${role}`,
    description:
      content.basics.summary.trim().slice(0, 160) ||
      `Curriculum Vitae of ${name}`,
    alternates: {
      canonical: cv.isDefault ? '/cv' : `/cv/${cv.slug}`,
    },
    robots:
      cv.visibility !== CvVisibility.PUBLIC
        ? { index: false, follow: false }
        : undefined,
  };
}

export default async function CvDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const [cv, isAdmin] = await Promise.all([
    getCvBySlug(slug),
    isAdminAuthenticated(),
  ]);

  if (!cv) {
    notFound();
  }

  if (cv.visibility === CvVisibility.DRAFT && !isAdmin) {
    notFound();
  }

  const content = normalizeCvContent(cv.content);

  return (
    <div className="cv-page-wrapper min-h-screen bg-[var(--bg-canvas)] pb-16 print:bg-white print:pb-0">
      <CvToolbar
        cvId={cv.id}
        slug={cv.slug}
        title={cv.title}
        visibility={cv.visibility}
        isAdmin={isAdmin}
      />

      {cv.visibility === CvVisibility.DRAFT ? (
        <div className="print:hidden max-w-[210mm] mx-auto px-4 sm:px-0 pt-6">
          <div className="bg-amber-50 border-l-[3px] border-l-amber-600 border border-amber-200 px-4 py-3 text-sm text-amber-950">
            <strong>Draft preview:</strong> This CV is currently set to Draft
            and is only visible to you while signed in to Studio Admin.
          </div>
        </div>
      ) : null}

      <div className="px-4 sm:px-6 pt-8 print:p-0">
        <CvDocument content={content} />
      </div>
    </div>
  );
}
