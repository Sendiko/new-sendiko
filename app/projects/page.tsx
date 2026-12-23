import type { Metadata } from 'next';
import prisma from '@/lib/prisma';
import { safeQuery } from '@/lib/safe-prisma';
import ProjectsBrowser from '@/components/ProjectsBrowser';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Projects',
  description:
    'Production Android, Kotlin, iOS, and cross-platform mobile apps built by Rizky Sendiko, with architecture notes and case studies.',
  alternates: {
    canonical: '/projects',
  },
  openGraph: {
    title: 'Projects | Rizky Sendiko',
    description:
      'Production Android, Kotlin, iOS, and cross-platform mobile apps with architecture notes and case studies.',
    url: '/projects',
  },
};

export default async function ProjectsPage() {
  const projects = await safeQuery(
    () =>
      prisma.project.findMany({
        select: {
          id: true,
          slug: true,
          title: true,
          tagline: true,
          description: true,
          platform: true,
          status: true,
          coverImageUrl: true,
          architecture: true,
          downloadsCount: true,
          rating: true,
          skills: {
            select: {
              skill: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
        orderBy: [{ featuredOrder: 'asc' }, { createdAt: 'desc' }],
      }),
    []
  );

  return <ProjectsBrowser projects={projects} />;
}
