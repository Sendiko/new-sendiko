import { notFound } from 'next/navigation';
import Link from 'next/link';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ slug: string }>;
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

  const project = await prisma.project.findFirst({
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
  });

  if (!project) {
    notFound();
  }

  const platformLabel = PLATFORM_LABELS[project.platform];
  const statusLabel = project.status ? STATUS_LABELS[project.status] || project.status : null;

  // Pick a single primary external CTA; keep all others as secondary links
  const externalLinks = [
    project.appStoreUrl ? { label: 'View on App Store', href: project.appStoreUrl } : null,
    project.playStoreUrl ? { label: 'View on Google Play', href: project.playStoreUrl } : null,
    project.demoUrl ? { label: 'Open demo', href: project.demoUrl } : null,
    project.githubUrl ? { label: 'GitHub repository', href: project.githubUrl } : null,
  ].filter(Boolean) as { label: string; href: string }[];

  const [primaryLink, ...secondaryLinks] = externalLinks;

  return (
    <div className="space-y-12 pb-24">
      {/* 1. Header */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 border-b border-white/10 bg-[#111318]">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
            <Link
              href="/projects"
              className="font-mono text-slate-400 hover:text-white transition-colors"
            >
              ← Back to projects
            </Link>

            <span className="font-mono text-xs text-slate-400">
              {platformLabel}
              {statusLabel ? ` · ${statusLabel}` : ''}
            </span>
          </div>

          <div className="space-y-3 max-w-3xl">
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white">
              {project.title}
            </h1>
            <p className="text-lg text-slate-300 leading-relaxed">
              {project.tagline}
            </p>
          </div>

          {primaryLink && (
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <a
                href={primaryLink.href}
                target="_blank"
                rel="noreferrer"
                className="px-6 py-3 bg-white hover:bg-slate-200 text-[#0a0b0d] rounded-md text-sm font-medium transition-colors"
              >
                {primaryLink.label}
              </a>

              {secondaryLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-3 text-slate-300 hover:text-white rounded-md text-sm border border-white/15 hover:border-white/30 transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 2. Main Content Grid */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Main Column */}
        <div className="lg:col-span-8 space-y-8">
          {project.coverImageUrl && (
            <div className="rounded-lg overflow-hidden border border-white/10 bg-[#111318]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={project.coverImageUrl}
                alt={project.title}
                className="w-full h-auto max-h-[480px] object-cover"
              />
            </div>
          )}

          {/* Problem & Solution */}
          {(project.challenge || project.solution) && (
            <div className="grid grid-cols-1 gap-6">
              {project.challenge && (
                <div className="bg-[#111318] border border-white/10 border-l-4 border-l-rose-400 p-6 rounded-lg space-y-2">
                  <h2 className="text-lg font-semibold text-white">The problem</h2>
                  <p className="text-slate-300 text-sm leading-relaxed">
                    {project.challenge}
                  </p>
                </div>
              )}

              {project.solution && (
                <div className="bg-[#111318] border border-white/10 border-l-4 border-l-emerald-400 p-6 rounded-lg space-y-2">
                  <h2 className="text-lg font-semibold text-white">The solution</h2>
                  <p className="text-slate-300 text-sm leading-relaxed">
                    {project.solution}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Overview */}
          <div className="space-y-3 bg-[#111318] p-6 rounded-lg border border-white/10">
            <h2 className="text-xl font-semibold text-white">Overview</h2>
            <p className="text-slate-300 leading-relaxed text-sm sm:text-base whitespace-pre-line">
              {project.longDescription || project.description}
            </p>
          </div>

          {/* Key Features */}
          {project.features && project.features.length > 0 && (
            <div className="space-y-6 bg-[#111318] p-6 rounded-lg border border-white/10">
              <h2 className="text-xl font-semibold text-white">Key features</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {project.features.map((feat) => (
                  <div
                    key={feat.id}
                    className="p-4 rounded-md bg-[#0a0b0d] border border-white/10 space-y-2"
                  >
                    <h3 className="font-semibold text-white text-sm">{feat.title}</h3>
                    <p className="text-sm text-slate-400 leading-relaxed">
                      {feat.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Screenshots */}
          {project.assets && project.assets.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-white">Screenshots</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {project.assets.map((asset) => (
                  <div
                    key={asset.id}
                    className="rounded-lg overflow-hidden border border-white/10 bg-[#111318]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={asset.url}
                      alt={asset.caption || 'Project screenshot'}
                      className="w-full h-64 object-cover"
                    />
                    {asset.caption && (
                      <p className="p-3 text-xs font-mono text-slate-400 border-t border-white/10">
                        {asset.caption}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-[#111318] p-6 rounded-lg border border-white/10 space-y-4">
            <h3 className="text-sm font-semibold text-white">Project details</h3>

            <dl className="divide-y divide-white/10 text-sm">
              <div className="flex justify-between py-3 gap-4">
                <dt className="text-slate-400">Platform</dt>
                <dd className="font-mono text-white">{platformLabel}</dd>
              </div>

              {statusLabel && (
                <div className="flex justify-between py-3 gap-4">
                  <dt className="text-slate-400">Status</dt>
                  <dd className="font-mono text-white">{statusLabel}</dd>
                </div>
              )}

              {project.downloadsCount ? (
                <div className="flex justify-between py-3 gap-4">
                  <dt className="text-slate-400">Downloads</dt>
                  <dd className="font-mono text-white">
                    {project.downloadsCount.toLocaleString()}
                  </dd>
                </div>
              ) : null}

              {project.testCoverage ? (
                <div className="flex justify-between py-3 gap-4">
                  <dt className="text-slate-400">Test coverage</dt>
                  <dd className="font-mono text-emerald-400">{project.testCoverage}%</dd>
                </div>
              ) : null}

              {project.architecture && (
                <div className="py-3 space-y-1">
                  <dt className="text-slate-400">Architecture</dt>
                  <dd className="font-mono text-xs text-sky-400">
                    {project.architecture}
                  </dd>
                </div>
              )}
            </dl>
          </div>

          {project.skills && project.skills.length > 0 && (
            <div className="bg-[#111318] p-6 rounded-lg border border-white/10 space-y-4">
              <h3 className="text-sm font-semibold text-white">Tech stack</h3>
              <div className="flex flex-wrap gap-2">
                {project.skills.map((s) => (
                  <span
                    key={s.skill.id}
                    className="px-3 py-1 rounded bg-[#0a0b0d] text-slate-300 font-mono text-xs border border-white/10"
                  >
                    {s.skill.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
