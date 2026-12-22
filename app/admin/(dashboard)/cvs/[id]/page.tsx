import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import { normalizeCvContent } from '@/lib/cv';
import CvEditorClient from '@/components/admin/CvEditorClient';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminCvEditorPage({ params }: PageProps) {
  const { id } = await params;

  const cv = await prisma.cv.findUnique({
    where: { id },
  });

  if (!cv) {
    notFound();
  }

  const initialCv = {
    id: cv.id,
    slug: cv.slug,
    title: cv.title,
    visibility: cv.visibility,
    isDefault: cv.isDefault,
    content: normalizeCvContent(cv.content),
    createdAt: cv.createdAt.toISOString(),
    updatedAt: cv.updatedAt.toISOString(),
  };

  return <CvEditorClient initialCv={initialCv} />;
}
