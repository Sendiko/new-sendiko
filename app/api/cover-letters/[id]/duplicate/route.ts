import { NextRequest, NextResponse } from 'next/server';
import { CvVisibility, Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import { isAdminRequest } from '@/lib/admin-auth';
import {
  normalizeCoverLetterContent,
  sanitizeSlug,
} from '@/lib/cover-letter';

interface RouteContext {
  params: Promise<{ id: string }>;
}

const CV_SUMMARY_SELECT = {
  id: true,
  slug: true,
  title: true,
  visibility: true,
} as const;

// POST /api/cover-letters/[id]/duplicate - Clone a cover letter as a new DRAFT with a unique slug
export async function POST(request: NextRequest, { params }: RouteContext) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const source = await prisma.coverLetter.findUnique({ where: { id } });

    if (!source) {
      return NextResponse.json(
        { error: 'Cover letter not found' },
        { status: 404 }
      );
    }

    const baseSlug = sanitizeSlug(`${source.slug}-copy`) || 'cover-letter-copy';
    const existingSlugs = await prisma.coverLetter.findMany({
      where: {
        slug: {
          startsWith: baseSlug,
        },
      },
      select: { slug: true },
    });

    const taken = new Set(existingSlugs.map((item) => item.slug));
    let candidateSlug = baseSlug;
    let counter = 2;
    while (taken.has(candidateSlug)) {
      candidateSlug = `${baseSlug}-${counter}`;
      counter += 1;
    }

    const duplicated = await prisma.coverLetter.create({
      data: {
        title: `${source.title} (Copy)`,
        slug: candidateSlug,
        company: source.company,
        role: source.role,
        visibility: CvVisibility.DRAFT,
        cvId: source.cvId,
        content: normalizeCoverLetterContent(
          source.content
        ) as unknown as Prisma.InputJsonValue,
      },
      include: { cv: { select: CV_SUMMARY_SELECT } },
    });

    return NextResponse.json(
      {
        data: {
          ...duplicated,
          content: normalizeCoverLetterContent(duplicated.content),
        },
        message: 'Cover letter duplicated successfully',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error duplicating cover letter:', error);
    return NextResponse.json(
      { error: 'Failed to duplicate cover letter' },
      { status: 500 }
    );
  }
}
