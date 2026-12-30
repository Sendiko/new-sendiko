import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import { normalizeCoverLetterContent } from '@/lib/cover-letter';
import CoverLetterEditorClient from '@/components/admin/CoverLetterEditorClient';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminCoverLetterEditorPage({
  params,
}: PageProps) {
  const { id } = await params;

  const [letter, cvs] = await Promise.all([
    prisma.coverLetter.findUnique({
      where: { id },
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
    prisma.cv.findMany({
      select: {
        id: true,
        slug: true,
        title: true,
        visibility: true,
      },
      orderBy: [{ isDefault: 'desc' }, { updatedAt: 'desc' }],
    }),
  ]);

  if (!letter) {
    notFound();
  }

  const initialLetter = {
    id: letter.id,
    slug: letter.slug,
    title: letter.title,
    company: letter.company,
    role: letter.role,
    visibility: letter.visibility,
    cvId: letter.cvId,
    cv: letter.cv,
    content: normalizeCoverLetterContent(letter.content),
    createdAt: letter.createdAt.toISOString(),
    updatedAt: letter.updatedAt.toISOString(),
  };

  return (
    <CoverLetterEditorClient initialLetter={initialLetter} availableCvs={cvs} />
  );
}
