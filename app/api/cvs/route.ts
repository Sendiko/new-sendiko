import { NextRequest, NextResponse } from 'next/server';
import { CvVisibility, Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import { isAdminRequest } from '@/lib/admin-auth';
import {
  createEmptyCvContent,
  normalizeCvContent,
  sanitizeSlug,
} from '@/lib/cv';

const VALID_VISIBILITIES = new Set<CvVisibility>([
  CvVisibility.PUBLIC,
  CvVisibility.UNLISTED,
  CvVisibility.DRAFT,
]);

// GET /api/cvs - List all CVs for admin studio
export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const cvs = await prisma.cv.findMany({
      orderBy: [{ isDefault: 'desc' }, { updatedAt: 'desc' }],
    });

    const formatted = cvs.map((cv) => ({
      ...cv,
      content: normalizeCvContent(cv.content),
    }));

    return NextResponse.json({ data: formatted, count: formatted.length });
  } catch (error) {
    console.error('Error fetching CVs:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

// POST /api/cvs - Create a new CV
export async function POST(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const rawSlug =
      typeof body.slug === 'string' && body.slug.trim()
        ? body.slug
        : title;
    const slug = sanitizeSlug(rawSlug);
    const visibility: CvVisibility = VALID_VISIBILITIES.has(body.visibility)
      ? body.visibility
      : CvVisibility.DRAFT;
    const isDefault = Boolean(body.isDefault);
    const content = body.content
      ? normalizeCvContent(body.content)
      : createEmptyCvContent();

    if (!title || !slug) {
      return NextResponse.json(
        { error: 'Title and a valid URL slug are required.' },
        { status: 400 }
      );
    }

    const created = await prisma.$transaction(async (tx) => {
      if (isDefault) {
        await tx.cv.updateMany({
          where: { isDefault: true },
          data: { isDefault: false },
        });
      }

      return tx.cv.create({
        data: {
          title,
          slug,
          visibility,
          isDefault,
          content: content as unknown as Prisma.InputJsonValue,
        },
      });
    });

    return NextResponse.json(
      {
        data: {
          ...created,
          content: normalizeCvContent(created.content),
        },
        message: 'CV created successfully',
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error('Error creating CV:', error);
    const err = error as { code?: string; message?: string };
    if (err?.code === 'P2002') {
      return NextResponse.json(
        { error: 'A CV with this URL slug already exists. Choose another slug.' },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: err?.message || 'Failed to create CV' },
      { status: 400 }
    );
  }
}
