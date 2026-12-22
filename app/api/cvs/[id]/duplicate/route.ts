import { NextRequest, NextResponse } from 'next/server';
import { CvVisibility, Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import { isAdminRequest } from '@/lib/admin-auth';
import { normalizeCvContent, sanitizeSlug } from '@/lib/cv';

interface RouteContext {
  params: Promise<{ id: string }>;
}

// POST /api/cvs/[id]/duplicate - Clone a CV as a new DRAFT with a unique slug
export async function POST(request: NextRequest, { params }: RouteContext) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const source = await prisma.cv.findUnique({ where: { id } });

    if (!source) {
      return NextResponse.json({ error: 'CV not found' }, { status: 404 });
    }

    const baseSlug = sanitizeSlug(`${source.slug}-copy`) || 'cv-copy';
    const existingSlugs = await prisma.cv.findMany({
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

    const duplicated = await prisma.cv.create({
      data: {
        title: `${source.title} (Copy)`,
        slug: candidateSlug,
        visibility: CvVisibility.DRAFT,
        isDefault: false,
        content: normalizeCvContent(
          source.content
        ) as unknown as Prisma.InputJsonValue,
      },
    });

    return NextResponse.json(
      {
        data: {
          ...duplicated,
          content: normalizeCvContent(duplicated.content),
        },
        message: 'CV duplicated successfully',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error duplicating CV:', error);
    return NextResponse.json(
      { error: 'Failed to duplicate CV' },
      { status: 500 }
    );
  }
}
