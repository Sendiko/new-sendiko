import { NextRequest, NextResponse } from 'next/server';
import { CvVisibility, Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import { isAdminRequest } from '@/lib/admin-auth';
import { normalizeCvContent } from '@/lib/cv';
import {
  createEmptyCoverLetterContent,
  mapCvBasicsToSender,
  mapProfileToSender,
  normalizeCoverLetterContent,
  sanitizeSlug,
} from '@/lib/cover-letter';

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

// GET /api/cover-letters - List all cover letters for admin studio
export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const letters = await prisma.coverLetter.findMany({
      include: { cv: { select: CV_SUMMARY_SELECT } },
      orderBy: { updatedAt: 'desc' },
    });

    const formatted = letters.map((letter) => ({
      ...letter,
      content: normalizeCoverLetterContent(letter.content),
    }));

    return NextResponse.json({ data: formatted, count: formatted.length });
  } catch (error) {
    console.error('Error fetching cover letters:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

// POST /api/cover-letters - Create a new cover letter
export async function POST(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const company =
      typeof body.company === 'string' && body.company.trim()
        ? body.company.trim()
        : null;
    const role =
      typeof body.role === 'string' && body.role.trim()
        ? body.role.trim()
        : null;
    const rawSlug =
      typeof body.slug === 'string' && body.slug.trim() ? body.slug : title;
    const slug = sanitizeSlug(rawSlug);
    const visibility: CvVisibility = VALID_VISIBILITIES.has(body.visibility)
      ? body.visibility
      : CvVisibility.DRAFT;
    const cvId =
      typeof body.cvId === 'string' && body.cvId.trim()
        ? body.cvId.trim()
        : null;

    if (!title || !slug) {
      return NextResponse.json(
        { error: 'Title and a valid URL slug are required.' },
        { status: 400 }
      );
    }

    let linkedCv = null;
    if (cvId) {
      linkedCv = await prisma.cv.findUnique({ where: { id: cvId } });
      if (!linkedCv) {
        return NextResponse.json(
          { error: 'Linked CV not found.' },
          { status: 400 }
        );
      }
    }

    let content = body.content
      ? normalizeCoverLetterContent(body.content)
      : createEmptyCoverLetterContent();

    if (!body.content) {
      if (linkedCv) {
        const cvContent = normalizeCvContent(linkedCv.content);
        content.sender = mapCvBasicsToSender(cvContent.basics);
      } else {
        const profile = await prisma.profile.findFirst();
        if (profile) {
          content.sender = mapProfileToSender(profile, content.sender);
        }
      }

      if (company) content.recipient.company = company;
      if (role) {
        content.meta.targetRole = role;
        content.letter.subjectLine = `Application for ${role}`;
      }
      if (content.sender.fullName) {
        content.letter.signatureName = content.sender.fullName;
      }
    }

    const created = await prisma.coverLetter.create({
      data: {
        title,
        slug,
        company,
        role,
        visibility,
        cvId,
        content: content as unknown as Prisma.InputJsonValue,
      },
      include: { cv: { select: CV_SUMMARY_SELECT } },
    });

    return NextResponse.json(
      {
        data: {
          ...created,
          content: normalizeCoverLetterContent(created.content),
        },
        message: 'Cover letter created successfully',
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error('Error creating cover letter:', error);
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
      { error: err?.message || 'Failed to create cover letter' },
      { status: 400 }
    );
  }
}
