import type { Metadata } from 'next';
import Link from 'next/link';
import { CvVisibility } from '@prisma/client';
import prisma from '@/lib/prisma';
import { safeQuery } from '@/lib/safe-prisma';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { normalizeCvContent } from '@/lib/cv';
import CvDocument from '@/components/cv/CvDocument';
import CvToolbar from '@/components/cv/CvToolbar';

export const dynamic = 'force-dynamic';

async function getDefaultCv() {
  return safeQuery(async () => {
    const defaultCv = await prisma.cv.findFirst({
      where: {
        isDefault: true,
        visibility: { not: CvVisibility.DRAFT },
      },
    });
    if (defaultCv) return defaultCv;

    return prisma.cv.findFirst({
      where: { visibility: CvVisibility.PUBLIC },
      orderBy: { updatedAt: 'desc' },
    });
  }, null);
}

export async function generateMetadata(): Promise<Metadata> {
  const cv = await getDefaultCv();
  if (!cv) {
    return {
      title: 'CV | Rizky Sendiko',
      description: 'Curriculum Vitae',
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
      canonical: '/cv',
    },
    robots:
      cv.visibility === CvVisibility.UNLISTED
        ? { index: false, follow: false }
        : undefined,
  };
}

export default async function DefaultCvPage() {
  const [cv, isAdmin] = await Promise.all([
    getDefaultCv(),
    isAdminAuthenticated(),
  ]);

  if (!cv) {
    return (
      <div className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center px-5 py-16">
        <div className="max-w-lg w-full bg-white border border-[var(--border-hairline)] border-t-[3px] border-t-[#4D2DB7] p-8 sm:p-10 space-y-5">
          <div className="space-y-2">
            <h1 className="type-heading text-[var(--ink-primary)]">
              CV not published yet
            </h1>
            <p className="type-body text-[var(--ink-muted)]">
              There is no default public CV configured right now.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              href="/"
              className="px-6 py-3 bg-[#4D2DB7] hover:bg-[#3A2093] text-white font-semibold type-sm transition-colors duration-200"
            >
              ← Back to portfolio
            </Link>
            {isAdmin ? (
              <Link
                href="/admin/cvs"
                className="px-6 py-3 border border-[var(--border-hairline)] hover:border-[#4D2DB7] text-[var(--ink-primary)] font-semibold type-sm transition-colors duration-200"
              >
                Open CV Maker →
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    );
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

      <div className="px-4 sm:px-6 pt-8 print:p-0">
        <CvDocument content={content} />
      </div>
    </div>
  );
}
