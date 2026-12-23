import type { MetadataRoute } from 'next';
import { CvVisibility } from '@prisma/client';
import prisma from '@/lib/prisma';
import { safeQuery } from '@/lib/safe-prisma';
import { getSiteUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();

  const [projects, publicCvs] = await Promise.all([
    safeQuery(
      () =>
        prisma.project.findMany({
          select: { slug: true, updatedAt: true },
          orderBy: { updatedAt: 'desc' },
        }),
      []
    ),
    safeQuery(
      () =>
        prisma.cv.findMany({
          where: { visibility: CvVisibility.PUBLIC },
          select: { slug: true, isDefault: true, updatedAt: true },
          orderBy: { updatedAt: 'desc' },
        }),
      []
    ),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${siteUrl}/projects`,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${siteUrl}/skills`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${siteUrl}/cv`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${siteUrl}/contact`,
      changeFrequency: 'yearly',
      priority: 0.7,
    },
  ];

  const projectRoutes: MetadataRoute.Sitemap = projects.map((project) => ({
    url: `${siteUrl}/projects/${project.slug}`,
    lastModified: project.updatedAt,
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  const cvRoutes: MetadataRoute.Sitemap = publicCvs
    .filter((cv) => !cv.isDefault)
    .map((cv) => ({
      url: `${siteUrl}/cv/${cv.slug}`,
      lastModified: cv.updatedAt,
      changeFrequency: 'monthly',
      priority: 0.6,
    }));

  return [...staticRoutes, ...projectRoutes, ...cvRoutes];
}
