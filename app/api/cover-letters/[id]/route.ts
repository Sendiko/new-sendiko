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

const VALID_VISIBILITIES = new Set<CvVisibility>([
  CvVisibility.PUBLIC,
  CvVisibility.UNLISTED,
  CvVisibility.DRAFT,
]);

const CV_SUMMARY_SELECT = {
  id: true,
  slug: true,
  title: true,
  visibility: true,
} as const;

// GET /api/cover-letters/[id] - Fetch single cover letter by id or slug (admin only)
export async function GET(request: NextRequest, { params }: RouteContext) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const letter = await prisma.coverLetter.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
      include: { cv: { select: CV_SUMMARY_SELECT } },
    });

    if (!letter) {
      return NextResponse.json(
        { error: 'Cover letter not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      data: {
        ...letter,
        content: normalizeCoverLetterContent(letter.content),
      },
    });
  } catch (error) {
    console.error('Error fetching cover letter:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

// PUT /api/cover-letters/[id] - Update cover letter metadata and content
export async function PUT(request: NextRequest, { params }: RouteContext) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await request.json();

    const existing = await prisma.coverLetter.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: 'Cover letter not found' },
        { status: 404 }
      );
    }

    const updateData: Prisma.CoverLetterUncheckedUpdateInput = {};

    if (body.title !== undefined) {
      const trimmed = String(body.title).trim();
      if (!trimmed) {
        return NextResponse.json(
          { error: 'Title cannot be empty.' },
          { status: 400 }
        );
      }
      updateData.title = trimmed;
    }

    if (body.slug !== undefined) {
      const slug = sanitizeSlug(String(body.slug));
      if (!slug) {
        return NextResponse.json(
          { error: 'Please provide a valid URL slug.' },
          { status: 400 }
        );
      }
      updateData.slug = slug;
    }

    if (body.company !== undefined) {
      updateData.company =
        typeof body.company === 'string' && body.company.trim()
          ? body.company.trim()
          : null;
    }

    if (body.role !== undefined) {
      updateData.role =
        typeof body.role === 'string' && body.role.trim()
          ? body.role.trim()
          : null;
    }

    if (body.visibility !== undefined) {
      if (!VALID_VISIBILITIES.has(body.visibility)) {
        return NextResponse.json(
          { error: 'Invalid visibility value.' },
          { status: 400 }
        );
      }
      updateData.visibility = body.visibility;
    }

    if (body.cvId !== undefined) {
      const nextCvId =
        typeof body.cvId === 'string' && body.cvId.trim()
          ? body.cvId.trim()
          : null;
      if (nextCvId) {
        const cvExists = await prisma.cv.findUnique({
          where: { id: nextCvId },
          select: { id: true },
        });
        if (!cvExists) {
          return NextResponse.json(
            { error: 'Linked CV not found.' },
            { status: 400 }
          );
        }
      }
      updateData.cvId = nextCvId;
    }

    if (body.content !== undefined) {
      updateData.content = normalizeCoverLetterContent(
        body.content
      ) as unknown as Prisma.InputJsonValue;
    }

    const updated = await prisma.coverLetter.update({
      where: { id },
      data: updateData,
      include: { cv: { select: CV_SUMMARY_SELECT } },
    });

    return NextResponse.json({
      data: {
        ...updated,
        content: normalizeCoverLetterContent(updated.content),
      },
      message: 'Cover letter updated successfully',
    });
  } catch (error: unknown) {
    console.error('Error updating cover letter:', error);
    const err = error as { code?: string; message?: string };
    if (err?.code === 'P2002') {
      return NextResponse.json(
        {
          error:
            'A cover letter with this URL slug already exists. Choose another slug.',
        },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: err?.message || 'Failed to update cover letter' },
      { status: 400 }
    );
  }
}

// DELETE /api/cover-letters/[id] - Delete cover letter
export async function DELETE(request: NextRequest, { params }: RouteContext) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;

    const existing = await prisma.coverLetter.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: 'Cover letter not found' },
        { status: 404 }
      );
    }

    await prisma.coverLetter.delete({ where: { id } });

    return NextResponse.json({ message: 'Cover letter deleted successfully' });
  } catch (error) {
    console.error('Error deleting cover letter:', error);
    return NextResponse.json(
      { error: 'Failed to delete cover letter' },
      { status: 500 }
    );
  }
}
