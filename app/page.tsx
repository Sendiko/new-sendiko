import Link from 'next/link';
import prisma from '@/lib/prisma';
import ProjectCard from '@/components/ProjectCard';
import SkillCard from '@/components/SkillCard';

export const dynamic = 'force-dynamic';

const PLATFORM_LABELS: Record<'IOS' | 'ANDROID' | 'CROSS_PLATFORM', string> = {
  IOS: 'iOS',
  ANDROID: 'Android',
  CROSS_PLATFORM: 'Cross-Platform',
};

export default async function HomePage() {
  const profile = await prisma.profile.findFirst();

  const featuredProjects = await prisma.project.findMany({
    where: { featured: true },
    take: 3,
    orderBy: { featuredOrder: 'asc' },
    include: {
      skills: {
        include: { skill: true },
      },
    },
  });

  const skillCategories = await prisma.skillCategory.findMany({
    orderBy: { order: 'asc' },
    include: {
      skills: {
        orderBy: { order: 'asc' },
      },
    },
  });

  const experiences = await prisma.workExperience.findMany({
    orderBy: { startDate: 'desc' },
  });

  const educations = await prisma.education.findMany({
    orderBy: { order: 'asc' },
  });

  const spotlightProject = featuredProjects[0];

  return (
    <div className="space-y-24 pb-24">
      {/* 1. Hero Section */}
      <section className="pt-16 pb-20 px-4 sm:px-6 lg:px-8 border-b border-white/10">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Hero Left Intro */}
            <div className="lg:col-span-7 space-y-6">
              <p className="text-sm font-mono text-slate-400">
                {profile?.name || 'Rizky Sendiko'} · {profile?.location || 'Bandung, Indonesia'}
              </p>

              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-tight text-white">
                {profile?.headline ||
                  'Mobile software engineer building iOS and Android apps.'}
              </h1>

              <p className="text-slate-400 text-base sm:text-lg max-w-2xl leading-relaxed">
                {profile?.bio ||
                  'I build native iOS, Android, and Flutter apps with SwiftUI, Jetpack Compose, and clean architecture.'}
              </p>

              {/* Single Primary Button + Quiet Secondary Link */}
              <div className="pt-2 flex flex-wrap items-center gap-6">
                <Link
                  href="/projects"
                  className="px-6 py-3 bg-white hover:bg-slate-200 text-[#0a0b0d] font-medium rounded-md text-sm transition-colors"
                >
                  View projects
                </Link>

                <Link
                  href="/contact"
                  className="text-sm font-medium text-slate-300 hover:text-white transition-colors"
                >
                  Get in touch →
                </Link>
              </div>
            </div>

            {/* Hero Right Focal Piece: Featured App Preview in Device Frame */}
            <div className="lg:col-span-5">
              {spotlightProject ? (
                <Link
                  href={`/projects/${spotlightProject.slug}`}
                  className="block bg-[#111318] border border-white/10 hover:border-white/25 rounded-lg p-6 transition-colors space-y-4"
                >
                  <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                    <span>Featured app</span>
                    <span>{PLATFORM_LABELS[spotlightProject.platform]}</span>
                  </div>

                  {/* Clean Mobile Device Frame */}
                  <div className="bg-[#0a0b0d] border border-white/15 rounded-2xl p-3 space-y-3">
                    <div className="w-16 h-1 bg-white/15 rounded mx-auto" />
                    <div className="relative aspect-[16/10] rounded-lg overflow-hidden bg-[#181b22] border border-white/10">
                      {spotlightProject.coverImageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={spotlightProject.coverImageUrl}
                          alt={spotlightProject.title}
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs font-mono text-slate-500">
                          {spotlightProject.title}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <h2 className="text-base font-semibold text-white">
                      {spotlightProject.title}
                    </h2>
                    <p className="text-sm text-slate-400 line-clamp-2">
                      {spotlightProject.tagline}
                    </p>
                  </div>

                  {spotlightProject.architecture && (
                    <p className="text-xs font-mono text-sky-400">
                      {spotlightProject.architecture}
                    </p>
                  )}
                </Link>
              ) : (
                <div className="bg-[#111318] border border-white/10 rounded-lg p-6 space-y-4">
                  {profile?.avatarUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={profile.avatarUrl}
                      alt={profile.name || 'Rizky Sendiko'}
                      className="w-24 h-24 object-cover rounded-lg border border-white/10"
                    />
                  )}
                  <div className="space-y-1">
                    <h2 className="text-lg font-semibold text-white">
                      {profile?.name || 'Rizky Sendiko'}
                    </h2>
                    <p className="text-sm text-slate-400">
                      {profile?.location || 'Bandung, Indonesia'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Projects */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              Selected projects
            </h2>
            <p className="text-sm text-slate-400">
              Mobile apps shipped for iOS, Android, and cross-platform teams.
            </p>
          </div>
          <Link
            href="/projects"
            className="text-sm font-medium text-sky-400 hover:text-sky-300 transition-colors"
          >
            All projects →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </section>

      {/* 3. Technical Skills */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              Tools & stack
            </h2>
            <p className="text-sm text-slate-400">
              Languages, UI frameworks, and architecture patterns I use daily.
            </p>
          </div>
          <Link
            href="/skills"
            className="text-sm font-medium text-sky-400 hover:text-sky-300 transition-colors"
          >
            Full background →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {skillCategories.map((cat) => (
            <div
              key={cat.id}
              className="space-y-4 bg-[#111318] p-6 rounded-lg border border-white/10"
            >
              <h3 className="text-sm font-semibold text-white pb-3 border-b border-white/10 flex items-center justify-between">
                <span>{cat.name}</span>
                <span className="text-xs font-mono text-slate-400 font-normal">
                  {cat.skills.length}
                </span>
              </h3>
              <div className="space-y-2">
                {cat.skills.map((skill) => (
                  <SkillCard key={skill.id} skill={skill} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Work Experience */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-1">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            Work experience
          </h2>
          <p className="text-sm text-slate-400">
            Recent mobile engineering roles and responsibilities.
          </p>
        </div>

        <div className="space-y-4">
          {experiences.map((exp) => (
            <div
              key={exp.id}
              className="bg-[#111318] p-6 rounded-lg border border-white/10 flex flex-col md:flex-row md:items-start justify-between gap-6"
            >
              <div className="space-y-2 md:max-w-2xl">
                <div className="flex flex-wrap items-baseline gap-3">
                  <h3 className="text-lg font-semibold text-white">{exp.role}</h3>
                  <span className="text-sm font-mono text-sky-400">{exp.company}</span>
                </div>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {exp.description}
                </p>
              </div>

              <div className="text-xs font-mono text-slate-400 shrink-0">
                {new Date(exp.startDate).toLocaleDateString('en-US', {
                  month: 'short',
                  year: 'numeric',
                })}{' '}
                –{' '}
                {exp.isCurrent
                  ? 'Present'
                  : exp.endDate
                    ? new Date(exp.endDate).toLocaleDateString('en-US', {
                        month: 'short',
                        year: 'numeric',
                      })
                    : 'N/A'}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Education */}
      {educations.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">Education</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {educations.map((edu) => (
              <div
                key={edu.id}
                className="bg-[#111318] p-6 rounded-lg border border-white/10 space-y-3"
              >
                <div className="flex justify-between items-start gap-4">
                  <div className="space-y-1">
                    <p className="text-sm font-mono text-sky-400">{edu.institution}</p>
                    <h3 className="text-base font-semibold text-white">
                      {edu.degree} in {edu.fieldOfStudy}
                    </h3>
                  </div>
                  {edu.grade && (
                    <span className="px-2 py-1 rounded bg-white/5 text-slate-200 border border-white/10 font-mono text-xs shrink-0">
                      {edu.grade}
                    </span>
                  )}
                </div>

                <p className="text-xs font-mono text-slate-400">
                  {new Date(edu.startDate).getFullYear()} –{' '}
                  {edu.endDate ? new Date(edu.endDate).getFullYear() : 'Present'}
                  {edu.location && ` · ${edu.location}`}
                </p>

                {edu.description && (
                  <p className="text-sm text-slate-400 leading-relaxed">
                    {edu.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 6. Contact Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-lg p-8 bg-[#111318] border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-white">
              Need a mobile engineer for your team?
            </h2>
            <p className="text-slate-400 text-sm max-w-xl leading-relaxed">
              Reach out to talk about iOS, Android, or Flutter development, app architecture, or full-time roles.
            </p>
          </div>
          <Link
            href="/contact"
            className="px-6 py-3 bg-white hover:bg-slate-200 text-[#0a0b0d] font-medium rounded-md transition-colors shrink-0 text-sm self-start lg:self-auto"
          >
            Contact me
          </Link>
        </div>
      </section>
    </div>
  );
}
