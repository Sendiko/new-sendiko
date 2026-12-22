import { NextRequest, NextResponse } from 'next/server';
import { CvVisibility, Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import { isAdminRequest } from '@/lib/admin-auth';
import { normalizeCvContent, sanitizeSlug } from '@/lib/cv';

interface RouteContext {
  params: Promise<{ id: string }>;
}

const VALID_VISIBILITIES = new Set<CvVisibility>([
  CvVisibility.PUBLIC,
  CvVisibility.UNLISTED,
  CvVisibility.DRAFT,
]);

// GET /api/cvs/[id] - Fetch single CV by id or slug (admin only)
export async function GET(request: NextRequest, { params }: RouteContext) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const cv = await prisma.cv.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
    });

    if (!cv) {
      return NextResponse.json({ error: 'CV not found' }, { status: 404 });
    }

    return NextResponse.json({
      data: {
        ...cv,
        content: normalizeCvContent(cv.content),
      },
    });
  } catch (error) {
    console.error('Error fetching CV:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

// PUT /api/cvs/[id] - Update CV metadata and content
export async function PUT(request: NextRequest, { params }: RouteContext) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await request.json();

    const existing = await prisma.cv.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'CV not found' }, { status: 404 });
    }

    const updateData: Prisma.CvUpdateInput = {};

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

    if (body.visibility !== undefined) {
      if (!VALID_VISIBILITIES.has(body.visibility)) {
        return NextResponse.json(
          { error: 'Invalid visibility value.' },
          { status: 400 }
        );
      }
      updateData.visibility = body.visibility;
    }

    if (body.isDefault !== undefined) {
      updateData.isDefault = Boolean(body.isDefault);
    }

    if (body.content !== undefined) {
      updateData.content = normalizeCvContent(
        body.content
      ) as unknown as Prisma.InputJsonValue;
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (updateData.isDefault === true) {
        await tx.cv.updateMany({
          where: { isDefault: true, NOT: { id } },
          data: { isDefault: false },
        });
      }

      return tx.cv.update({
        where: { id },
        data: updateData,
      });
    });

    return NextResponse.json({
      data: {
        ...updated,
        content: normalizeCvContent(updated.content),
      },
      message: 'CV updated successfully',
    });
  } catch (error: unknown) {
    console.error('Error updating CV:', error);
    const err = error as { code?: string; message?: string };
    if (err?.code === 'P2002') {
      return NextResponse.json(
        { error: 'A CV with this URL slug already exists. Choose another slug.' },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: err?.message || 'Failed to update CV' },
      { status: 400 }
    );
  }
}

// DELETE /api/cvs/[id] - Delete CV
export async function DELETE(request: NextRequest, { params }: RouteContext) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;

    const existing = await prisma.cv.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'CV not found' }, { status: 404 });
    }

    await prisma.cv.delete({ where: { id } });

    return NextResponse.json({ message: 'CV deleted successfully' });
  } catch (error) {
    console.error('Error deleting CV:', error);
    return NextResponse.json(
      { error: 'Failed to delete CV' },
      { status: 500 }
    );
  }
}
