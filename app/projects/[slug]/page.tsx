import { cache } from 'react';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import Link from 'next/link';
import prisma from '@/lib/prisma';
import { safeQuery } from '@/lib/safe-prisma';
import Reveal from '@/components/Reveal';
import JsonLd from '@/components/JsonLd';
import { SITE_NAME, getSiteUrl, toAbsoluteUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ slug: string }>;
}

const getProjectBySlugOrId = cache(async (slug: string) => {
  return safeQuery(
    () =>
      prisma.project.findFirst({
        where: {
          OR: [{ slug }, { id: slug }],
        },
        include: {
          features: {
            orderBy: { order: 'asc' },
          },
          assets: {
            orderBy: { order: 'asc' },
          },
          skills: {
            include: {
              skill: {
                include: { category: true },
              },
            },
          },
        },
      }),
    null
  );
});

const OPERATING_SYSTEMS: Record<'IOS' | 'ANDROID' | 'CROSS_PLATFORM', string> = {
  IOS: 'iOS',
  ANDROID: 'Android',
  CROSS_PLATFORM: 'Android, iOS',
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlugOrId(slug);

  if (!project) {
    return {
      title: 'Project Not Found',
      robots: { index: false, follow: false },
    };
  }

  const description = (project.tagline || project.description).slice(0, 160);
  const canonicalPath = `/projects/${project.slug}`;
  const ogImages = project.coverImageUrl
    ? [{ url: toAbsoluteUrl(project.coverImageUrl), alt: project.title }]
    : undefined;

  return {
    title: project.title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: 'article',
      title: `${project.title} | ${SITE_NAME}`,
      description,
      url: canonicalPath,
      ...(ogImages ? { images: ogImages } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: `${project.title} | ${SITE_NAME}`,
      description,
      ...(ogImages ? { images: ogImages.map((img) => img.url) } : {}),
    },
  };
}

const PLATFORM_LABELS: Record<'IOS' | 'ANDROID' | 'CROSS_PLATFORM', string> = {
  IOS: 'iOS',
  ANDROID: 'Android',
  CROSS_PLATFORM: 'Cross-Platform',
};

const STATUS_LABELS: Record<string, string> = {
  COMPLETED: 'Shipped',
  IN_DEVELOPMENT: 'In development',
  MAINTENANCE: 'Maintained',
  ARCHIVED: 'Archived',
};

export default async function ProjectDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const project = await getProjectBySlugOrId(slug);

  if (!project) {
    notFound();
  }

  if (slug !== project.slug) {
    permanentRedirect(`/projects/${project.slug}`);
  }

  const platformLabel = PLATFORM_LABELS[project.platform];
  const statusLabel = project.status
    ? STATUS_LABELS[project.status] || project.status
    : null;
  const siteUrl = getSiteUrl();
  const projectUrl = `${siteUrl}/projects/${project.slug}`;
  const sameAs = [
    project.playStoreUrl,
    project.appStoreUrl,
    project.githubUrl,
    project.demoUrl,
  ].filter((url): url is string => Boolean(url));

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: project.title,
      description: project.tagline || project.description,
      applicationCategory: 'MobileApplication',
      operatingSystem: OPERATING_SYSTEMS[project.platform],
      url: projectUrl,
      ...(project.coverImageUrl
        ? { image: toAbsoluteUrl(project.coverImageUrl) }
        : {}),
      ...(project.playStoreUrl || project.appStoreUrl
        ? { downloadUrl: project.playStoreUrl || project.appStoreUrl }
        : {}),
      ...(sameAs.length > 0 ? { sameAs } : {}),
      author: {
        '@type': 'Person',
        name: SITE_NAME,
        url: siteUrl,
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: siteUrl,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Projects',
          item: `${siteUrl}/projects`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: project.title,
          item: projectUrl,
        },
      ],
    },
  ];

  const externalLinks = [
    project.playStoreUrl
      ? { label: 'View on Google Play', href: project.playStoreUrl }
      : null,
    project.appStoreUrl
      ? { label: 'View on App Store', href: project.appStoreUrl }
      : null,
    project.demoUrl ? { label: 'Open live demo', href: project.demoUrl } : null,
    project.githubUrl
      ? { label: 'Source on GitHub', href: project.githubUrl }
      : null,
  ].filter(Boolean) as { label: string; href: string }[];

  const [primaryLink, ...secondaryLinks] = externalLinks;

  return (
    <div className="pb-28">
      <JsonLd data={structuredData} />
      {/* 1. Chromatic Case Study Hero bleeding to y = 0 behind Navbar */}
      <section className="relative bg-gradient-to-br from-[#4D2DB7] via-[#341A8C] to-[#190C47] text-white pt-28 sm:pt-36 pb-16">
        <div
          aria-hidden="true"
          className="absolute inset-0 architectural-grid pointer-events-none"
        />

        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 type-sm hero-reveal">
            <Link
              href="/projects"
              className="text-white/80 hover:text-[#E8B50D] transition-colors duration-200 font-medium"
            >
              ← Back to works
            </Link>
            <span className="text-white/80">
              {platformLabel}
              {statusLabel ? ` / ${statusLabel}` : ''}
            </span>
          </div>

          <div
            className="space-y-4 max-w-[68ch] hero-reveal"
            style={{ animationDelay: '100ms' }}
          >
            <h1 className="font-display font-bold tracking-[-0.04em] leading-[1.0] text-[clamp(2.5rem,5.5vw,4.5rem)] text-white">
              {project.title}
            </h1>
            <p className="type-body text-white/85 max-w-[56ch]">{project.tagline}</p>
          </div>

          <div
            aria-hidden="true"
            className="h-[2px] w-full bg-[#E8B50D] hero-line-reveal"
            style={{ animationDelay: '220ms' }}
          />

          {primaryLink && (
            <div
              className="flex flex-wrap items-center gap-6 hero-reveal"
              style={{ animationDelay: '300ms' }}
            >
              <a
                href={primaryLink.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-3 px-7 py-3.5 bg-[#E8B50D] hover:bg-[#F3C42B] text-[#120F1D] font-semibold type-body transition-colors duration-200"
              >
                <span>{primaryLink.label}</span>
                <span aria-hidden="true">→</span>
              </a>

              {secondaryLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="type-sm font-medium text-white/85 hover:text-[#E8B50D] underline underline-offset-4 transition-colors duration-200"
                >
                  {link.label}
                </a>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 2. Main Case Study Content */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left Main Column */}
        <div className="lg:col-span-8 space-y-12">
          {project.coverImageUrl && (
            <Reveal>
              <div className="bg-white border border-[var(--border-hairline)] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={project.coverImageUrl}
                  alt={project.title}
                  className="w-full aspect-[4/3] object-cover object-center"
                />
              </div>
            </Reveal>
          )}

          {/* Overview */}
          <Reveal>
            <section className="bg-white border border-[var(--border-hairline)] p-7 sm:p-10 space-y-4">
              <h2 className="type-heading text-[var(--ink-primary)]">Overview</h2>
              <p className="type-body text-[var(--ink-muted)] max-w-[65ch] whitespace-pre-line">
                {project.longDescription || project.description}
              </p>
            </section>
          </Reveal>

          {/* Problem & Solution */}
          {(project.challenge || project.solution) && (
            <Reveal>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-[var(--border-hairline)] border border-[var(--border-hairline)]">
                {project.challenge && (
                  <section className="bg-white border-t-[3px] border-t-[#4D2DB7] p-7 sm:p-8 space-y-3">
                    <h2 className="type-heading text-[var(--ink-primary)]">
                      The challenge
                    </h2>
                    <p className="type-body text-[var(--ink-muted)] max-w-[54ch]">
                      {project.challenge}
                    </p>
                  </section>
                )}

                {project.solution && (
                  <section className="bg-white border-t-[3px] border-t-[#E8B50D] p-7 sm:p-8 space-y-3">
                    <h2 className="type-heading text-[var(--ink-primary)]">
                      The solution
                    </h2>
                    <p className="type-body text-[var(--ink-muted)] max-w-[54ch]">
                      {project.solution}
                    </p>
                  </section>
                )}
              </div>
            </Reveal>
          )}

          {/* Key Features (Hairline grid, zero nested cards) */}
          {project.features && project.features.length > 0 && (
            <Reveal>
              <section className="space-y-6">
                <h2 className="type-heading text-[var(--ink-primary)]">
                  Key capabilities
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-[var(--border-hairline)] border border-[var(--border-hairline)]">
                  {project.features.map((feat) => (
                    <div key={feat.id} className="bg-white p-6 sm:p-7 space-y-2">
                      <h3 className="font-display font-bold type-body text-[var(--ink-primary)]">
                        {feat.title}
                      </h3>
                      <p className="type-body text-[var(--ink-muted)]">
                        {feat.description}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </Reveal>
          )}

          {/* Dribbble Showcase Gallery */}
          {project.assets && project.assets.length > 0 && (
            <Reveal>
              <section className="space-y-6">
                <h2 className="type-heading text-[var(--ink-primary)]">
                  Visual showcase
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  {project.assets.map((asset) => (
                    <figure
                      key={asset.id}
                      className="bg-white border border-[var(--border-hairline)] overflow-hidden"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={asset.url}
                        alt={asset.caption || `${project.title} showcase`}
                        className="w-full aspect-[4/3] object-cover object-center"
                      />
                      {asset.caption && (
                        <figcaption className="px-5 py-3.5 type-sm text-[var(--ink-muted)] border-t border-[var(--border-hairline)]">
                          {asset.caption}
                        </figcaption>
                      )}
                    </figure>
                  ))}
                </div>
              </section>
            </Reveal>
          )}
        </div>

        {/* Right Architectural Specification Ledger */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-8">
          <Reveal delay={100}>
            <div className="bg-white border border-[var(--border-hairline)] border-t-[3px] border-t-[#4D2DB7] p-6 sm:p-8 space-y-5">
              <h2 className="font-display font-bold type-body text-[var(--ink-primary)]">
                Project specifications
              </h2>

              <dl className="divide-y divide-[var(--border-hairline)] type-sm">
                <div className="flex justify-between py-3.5 gap-4">
                  <dt className="text-[var(--ink-muted)]">Platform</dt>
                  <dd className="font-semibold text-[var(--ink-primary)]">
                    {platformLabel}
                  </dd>
                </div>

                {statusLabel && (
                  <div className="flex justify-between py-3.5 gap-4">
                    <dt className="text-[var(--ink-muted)]">Status</dt>
                    <dd className="font-semibold text-[var(--ink-primary)]">
                      {statusLabel}
                    </dd>
                  </div>
                )}

                {project.downloadsCount ? (
                  <div className="flex justify-between py-3.5 gap-4">
                    <dt className="text-[var(--ink-muted)]">Downloads</dt>
                    <dd className="font-semibold text-[var(--ink-primary)] tabular-nums">
                      {project.downloadsCount.toLocaleString()}
                    </dd>
                  </div>
                ) : null}

                {project.testCoverage ? (
                  <div className="flex justify-between py-3.5 gap-4">
                    <dt className="text-[var(--ink-muted)]">Test coverage</dt>
                    <dd className="font-semibold text-[#4D2DB7] tabular-nums">
                      {project.testCoverage}%
                    </dd>
                  </div>
                ) : null}

                {project.architecture && (
                  <div className="py-3.5 space-y-1.5">
                    <dt className="text-[var(--ink-muted)]">Architecture</dt>
                    <dd className="font-medium text-[var(--ink-primary)]">
                      {project.architecture}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          </Reveal>

          {project.skills && project.skills.length > 0 && (
            <Reveal delay={180}>
              <div className="bg-white border border-[var(--border-hairline)] p-6 sm:p-8 space-y-4">
                <h2 className="font-display font-bold type-body text-[var(--ink-primary)]">
                  Technologies used
                </h2>
                <ul className="divide-y divide-[var(--border-hairline)] type-body text-[var(--ink-primary)]">
                  {project.skills.map((s) => (
                    <li key={s.skill.id} className="py-2.5 flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="w-1.5 h-1.5 bg-[#E8B50D] shrink-0"
                      />
                      <span>{s.skill.name}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          )}
        </aside>
      </div>
    </div>
  );
}
