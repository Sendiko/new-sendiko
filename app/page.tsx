import Link from 'next/link';
import prisma from '@/lib/prisma';
import { safeQuery } from '@/lib/safe-prisma';
import ProjectCard from '@/components/ProjectCard';
import SkillCard from '@/components/SkillCard';
import Reveal from '@/components/Reveal';
import JsonLd from '@/components/JsonLd';
import { SITE_DESCRIPTION, getSiteUrl, toAbsoluteUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';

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

function formatMonthYear(date: Date) {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
}

export default async function HomePage() {
  const [profile, featuredProjects, skillCategories, experiences, educations] =
    await Promise.all([
      safeQuery(() => prisma.profile.findFirst(), null),
      safeQuery(
        () =>
          prisma.project.findMany({
            where: { featured: true },
            take: 3,
            orderBy: { featuredOrder: 'asc' },
            include: {
              skills: {
                include: { skill: true },
              },
            },
          }),
        []
      ),
      safeQuery(
        () =>
          prisma.skillCategory.findMany({
            orderBy: { order: 'asc' },
            include: {
              skills: {
                orderBy: { order: 'asc' },
              },
            },
          }),
        []
      ),
      safeQuery(
        () =>
          prisma.workExperience.findMany({
            orderBy: { startDate: 'desc' },
          }),
        []
      ),
      safeQuery(
        () =>
          prisma.education.findMany({
            orderBy: { order: 'asc' },
          }),
        []
      ),
    ]);

  const displayName = profile?.name || 'Rizky Sendiko';
  const leadProject = featuredProjects[0];
  const secondaryProjects = featuredProjects.slice(1);
  const siteUrl = getSiteUrl();
  const sameAs = [profile?.githubUrl, profile?.linkedinUrl, profile?.twitterUrl].filter(
    (url): url is string => Boolean(url)
  );
  const knowsAbout = Array.from(
    new Set(
      skillCategories.flatMap((category) => category.skills.map((skill) => skill.name))
    )
  ).slice(0, 20);

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: displayName,
      url: siteUrl,
      jobTitle: profile?.headline || 'The Kotlin Specialist',
      description: profile?.bio || SITE_DESCRIPTION,
      ...(profile?.avatarUrl ? { image: toAbsoluteUrl(profile.avatarUrl) } : {}),
      ...(profile?.email ? { email: `mailto:${profile.email}` } : {}),
      address: {
        '@type': 'PostalAddress',
        addressLocality: profile?.location || 'Bandung, Indonesia',
      },
      ...(sameAs.length > 0 ? { sameAs } : {}),
      ...(knowsAbout.length > 0 ? { knowsAbout } : {}),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: `${displayName} | The Kotlin Specialist`,
      url: siteUrl,
      description: SITE_DESCRIPTION,
      author: {
        '@type': 'Person',
        name: displayName,
      },
    },
  ];

  return (
    <div className="pb-28">
      <JsonLd data={structuredData} />
      {/* 1. Full-Bleed Chromatic Hero bleeding to y = 0 behind borderless Navbar */}
      <section className="relative bg-gradient-to-br from-[#4D2DB7] via-[#341A8C] to-[#190C47] text-white pt-24 sm:pt-28 pb-12 lg:pb-14 overflow-x-clip">
        <div
          aria-hidden="true"
          className="absolute inset-0 architectural-grid pointer-events-none"
        />

        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          {/* Full-width monumental display H1 */}
          <div className="hero-reveal" style={{ animationDelay: '60ms' }}>
            <h1 className="font-display font-bold tracking-[-0.04em] leading-[0.95] text-[clamp(2.35rem,7.2vw,6.25rem)] text-white max-w-[16ch]">
              {displayName}, The Kotlin Specialist
              <span className="text-[#E8B50D]">.</span>
            </h1>
          </div>

          {/* Slow-drawn architectural yellow rule */}
          <div
            aria-hidden="true"
            className="mt-7 sm:mt-8 h-[2px] w-full bg-[#E8B50D] hero-line-reveal"
            style={{ animationDelay: '220ms' }}
          />

          {/* Layered lower stage: razor-sharp intro + single CTA + formal portrait plate */}
          <div className="mt-8 sm:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div
              className="lg:col-span-7 space-y-7 hero-reveal"
              style={{ animationDelay: '300ms' }}
            >
              <p className="type-body text-white/85 max-w-[46ch]">
                Engineering native Android, Jetpack Compose, and cross-platform mobile
                applications with clean architecture and lasting craft.
              </p>

              <div>
                <Link
                  href="/projects"
                  className="inline-flex items-center gap-3 px-7 py-3.5 bg-[#E8B50D] hover:bg-[#F3C42B] text-[#120F1D] font-semibold type-body transition-colors duration-200"
                >
                  <span>Explore works</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>

            {/* Formal portrait architectural plate overlapping the horizon */}
            <div
              className="lg:col-span-5 lg:-mb-24 hero-reveal"
              style={{ animationDelay: '420ms' }}
            >
              <div className="bg-[#130B2E] border border-white/20 border-b-[4px] border-b-[#E8B50D] overflow-hidden w-full max-w-[340px] lg:ml-auto">
                <div className="relative aspect-[4/4.3] bg-[#1A0F42] overflow-hidden">
                  {profile?.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={profile.avatarUrl}
                      alt={displayName}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <div className="w-full h-full architectural-grid flex flex-col justify-between p-8">
                      <span
                        aria-hidden="true"
                        className="w-8 h-1 bg-[#E8B50D] block"
                      />
                      <div className="space-y-2">
                        <p className="font-display font-bold text-[4rem] leading-none tracking-[-0.04em] text-white">
                          RS
                        </p>
                        <p className="type-sm text-white/75">
                          {profile?.location || 'Bandung, Indonesia'}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="px-6 py-4 bg-[#130B2E] flex items-center justify-between gap-4 type-sm">
                  <span className="font-medium text-white">{displayName}</span>
                  <span className="text-white/70">
                    {profile?.location || 'Bandung, Indonesia'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Selected Works (Asymmetric Dribbble Showcase) */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-20 lg:pt-36 space-y-12">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[var(--border-hairline)]">
            <div className="space-y-2">
              <h2 className="type-heading text-[var(--ink-primary)]">Selected works</h2>
              <p className="type-body text-[var(--ink-muted)] max-w-[56ch]">
                Shipped mobile products and engineering case studies across Android, iOS,
                and cross-platform teams.
              </p>
            </div>
            <Link
              href="/projects"
              className="type-sm font-semibold text-[#4D2DB7] hover:text-[#24125E] transition-colors duration-200 whitespace-nowrap"
            >
              All projects →
            </Link>
          </div>
        </Reveal>

        {leadProject ? (
          <div className="space-y-10">
            {/* Lead full-width asymmetric Dribbble showcase */}
            <Reveal delay={80}>
              <article className="group bg-white border border-[var(--border-hairline)] hover:border-[#4D2DB7] transition-colors duration-300 grid grid-cols-1 lg:grid-cols-12">
                <Link
                  href={`/projects/${leadProject.slug}`}
                  className="lg:col-span-7 block relative aspect-[4/3] bg-[#160D35] border-b lg:border-b-0 lg:border-r border-[var(--border-hairline)] overflow-hidden"
                >
                  {leadProject.coverImageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={leadProject.coverImageUrl}
                      alt={leadProject.title}
                      className="w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full architectural-grid flex flex-col justify-between p-8 text-white">
                      <span aria-hidden="true" className="w-8 h-1 bg-[#E8B50D] block" />
                      <span className="font-display font-bold type-heading">
                        {leadProject.title}
                      </span>
                    </div>
                  )}
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#E8B50D] scale-x-0 origin-left transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                  />
                </Link>

                <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-between gap-8">
                  <div className="space-y-5">
                    <div className="flex items-center justify-between gap-4 type-sm">
                      <span className="font-semibold text-[#4D2DB7]">
                        {PLATFORM_LABELS[leadProject.platform]}
                      </span>
                      {leadProject.status && (
                        <span className="text-[var(--ink-muted)]">
                          {STATUS_LABELS[leadProject.status] || leadProject.status}
                        </span>
                      )}
                    </div>

                    <h3 className="type-heading text-[var(--ink-primary)]">
                      <Link
                        href={`/projects/${leadProject.slug}`}
                        className="hover:text-[#4D2DB7] transition-colors duration-200"
                      >
                        {leadProject.title}
                      </Link>
                    </h3>

                    <p className="type-body text-[var(--ink-muted)] max-w-[46ch]">
                      {leadProject.description}
                    </p>

                    {leadProject.architecture && (
                      <p className="type-sm text-[var(--ink-primary)] pt-2 border-t border-[var(--border-hairline)]">
                        {leadProject.architecture}
                      </p>
                    )}

                    {leadProject.skills && leadProject.skills.length > 0 && (
                      <p className="type-sm text-[var(--ink-muted)]">
                        {leadProject.skills
                          .slice(0, 5)
                          .map((s) => s.skill.name)
                          .join(' / ')}
                      </p>
                    )}
                  </div>

                  <div className="pt-5 border-t border-[var(--border-hairline)] flex items-center justify-between gap-4 type-sm">
                    <span className="text-[var(--ink-muted)] tabular-nums">
                      {leadProject.downloadsCount > 0
                        ? `${leadProject.downloadsCount.toLocaleString()} downloads`
                        : PLATFORM_LABELS[leadProject.platform]}
                    </span>
                    <Link
                      href={`/projects/${leadProject.slug}`}
                      className="font-semibold text-[#4D2DB7] group-hover:text-[#24125E] transition-colors duration-200"
                    >
                      Read case study →
                    </Link>
                  </div>
                </div>
              </article>
            </Reveal>

            {/* Supporting 2-column Dribbble showcase grid */}
            {secondaryProjects.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {secondaryProjects.map((project, idx) => (
                  <Reveal key={project.id} delay={idx * 140} className="h-full">
                    <ProjectCard project={project} />
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        ) : (
          <Reveal>
            <div className="bg-white border border-[var(--border-hairline)] p-10">
              <p className="type-body text-[var(--ink-muted)]">
                Featured projects will appear here once published from the studio admin.
              </p>
            </div>
          </Reveal>
        )}
      </section>

      {/* 3. Technical Craft (Architectural Hairline Matrix, zero nested card boxes) */}
      {skillCategories.length > 0 && (
        <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-24 space-y-10">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[var(--border-hairline)]">
              <div className="space-y-2">
                <h2 className="type-heading text-[var(--ink-primary)]">
                  Kotlin & mobile craft
                </h2>
                <p className="type-body text-[var(--ink-muted)] max-w-[56ch]">
                  Core languages, declarative UI toolkits, and architectural foundations
                  used in production.
                </p>
              </div>
              <Link
                href="/skills"
                className="type-sm font-semibold text-[#4D2DB7] hover:text-[#24125E] transition-colors duration-200 whitespace-nowrap"
              >
                Full background →
              </Link>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="bg-white border border-[var(--border-hairline)] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-[var(--border-hairline)]">
              {skillCategories.map((cat, idx) => (
                <div
                  key={cat.id}
                  className={`p-6 sm:p-7 border-t-[3px] ${
                    idx === 0 ? 'border-t-[#E8B50D]' : 'border-t-[#4D2DB7]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-3 pb-4 border-b border-[var(--border-hairline)]">
                    <h3 className="font-display font-bold type-body text-[var(--ink-primary)]">
                      {cat.name}
                    </h3>
                    <span className="type-sm text-[var(--ink-muted)] tabular-nums">
                      {cat.skills.length}
                    </span>
                  </div>

                  <div className="pt-2">
                    {cat.skills.map((skill) => (
                      <SkillCard key={skill.id} skill={skill} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </section>
      )}

      {/* 4. Work Experience (Architectural Hairline Ledger) */}
      {experiences.length > 0 && (
        <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-24 space-y-10">
          <Reveal>
            <div className="space-y-2 pb-6 border-b border-[var(--border-hairline)]">
              <h2 className="type-heading text-[var(--ink-primary)]">
                Work experience
              </h2>
              <p className="type-body text-[var(--ink-muted)] max-w-[56ch]">
                Engineering roles focused on mobile architecture, UI craft, and dependable
                releases.
              </p>
            </div>
          </Reveal>

          <div className="bg-white border border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]">
            {experiences.map((exp, idx) => (
              <Reveal key={exp.id} delay={idx * 100}>
                <article className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                  <div className="md:col-span-4 space-y-1.5">
                    <p className="type-sm font-semibold text-[#4D2DB7]">{exp.company}</p>
                    <p className="type-sm text-[var(--ink-muted)] tabular-nums">
                      {formatMonthYear(exp.startDate)} to{' '}
                      {exp.isCurrent
                        ? 'Present'
                        : exp.endDate
                          ? formatMonthYear(exp.endDate)
                          : 'N/A'}
                    </p>
                    {exp.location && (
                      <p className="type-sm text-[var(--ink-muted)]">{exp.location}</p>
                    )}
                  </div>

                  <div className="md:col-span-8 space-y-2.5">
                    <h3 className="font-display font-bold type-body text-[var(--ink-primary)]">
                      {exp.role}
                    </h3>
                    <p className="type-body text-[var(--ink-muted)] max-w-[62ch]">
                      {exp.description}
                    </p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* 5. Education */}
      {educations.length > 0 && (
        <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-24 space-y-10">
          <Reveal>
            <div className="pb-6 border-b border-[var(--border-hairline)]">
              <h2 className="type-heading text-[var(--ink-primary)]">Education</h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-[var(--border-hairline)] border border-[var(--border-hairline)]">
            {educations.map((edu, idx) => (
              <Reveal key={edu.id} delay={idx * 100} className="bg-white h-full">
                <article className="p-6 sm:p-8 space-y-3 h-full">
                  <div className="flex items-baseline justify-between gap-4">
                    <p className="type-sm font-semibold text-[#4D2DB7]">
                      {edu.institution}
                    </p>
                    {edu.grade && (
                      <span className="type-sm font-medium text-[var(--ink-primary)] tabular-nums shrink-0">
                        {edu.grade}
                      </span>
                    )}
                  </div>

                  <h3 className="font-display font-bold type-body text-[var(--ink-primary)]">
                    {edu.degree} in {edu.fieldOfStudy}
                  </h3>

                  <p className="type-sm text-[var(--ink-muted)] tabular-nums">
                    {new Date(edu.startDate).getFullYear()} to{' '}
                    {edu.endDate ? new Date(edu.endDate).getFullYear() : 'Present'}
                    {edu.location ? `, ${edu.location}` : ''}
                  </p>

                  {edu.description && (
                    <p className="type-body text-[var(--ink-muted)] max-w-[58ch] pt-1">
                      {edu.description}
                    </p>
                  )}
                </article>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* 6. Closing Architectural CTA Band */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-24">
        <Reveal>
          <div className="bg-[#130B2E] text-white border-l-[4px] border-l-[#E8B50D] p-8 sm:p-12 lg:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-3 max-w-[54ch]">
              <h2 className="type-heading text-white">
                Ship reliable mobile software with a Kotlin specialist
              </h2>
              <p className="type-body text-white/80">
                Available for senior Android roles, Jetpack Compose systems, and focused
                mobile architecture work.
              </p>
            </div>

            <Link
              href="/contact"
              className="inline-flex items-center gap-3 px-7 py-4 bg-[#E8B50D] hover:bg-[#F3C42B] text-[#120F1D] font-semibold type-body transition-colors duration-200 shrink-0 self-start lg:self-auto"
            >
              <span>Start a conversation</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
