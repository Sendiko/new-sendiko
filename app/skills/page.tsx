import type { Metadata } from 'next';
import prisma from '@/lib/prisma';
import { safeQuery } from '@/lib/safe-prisma';
import SkillCard from '@/components/SkillCard';
import Reveal from '@/components/Reveal';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Skills, Experience & Education',
  description:
    'Kotlin specialization, Android and Jetpack Compose engineering stack, career history, and academic background of Rizky Sendiko.',
  alternates: {
    canonical: '/skills',
  },
  openGraph: {
    title: 'Skills, Experience & Education | Rizky Sendiko',
    description:
      'Kotlin specialization, Android and Jetpack Compose engineering stack, career history, and academic background.',
    url: '/skills',
  },
};

function formatMonthYear(date: Date) {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
}

export default async function SkillsPage() {
  const [categories, experiences, educations] = await Promise.all([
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

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-14 sm:py-20 space-y-20">
      {/* 1. Content-first Header */}
      <div className="pb-8 border-b border-[var(--border-hairline)]">
        <div className="space-y-3 max-w-[64ch] hero-reveal">
          <h1 className="font-display font-bold tracking-[-0.04em] leading-[1.02] text-[clamp(2.25rem,4.6vw,3.75rem)] text-[var(--ink-primary)]">
            Skills, experience & education
          </h1>
          <p className="type-body text-[var(--ink-muted)]">
            Kotlin specialization, mobile engineering stack, career history, and academic
            foundation.
          </p>
        </div>
      </div>

      {/* 2. Technical Stack Matrix */}
      {categories.length > 0 && (
        <section className="space-y-8">
          <Reveal>
            <h2 className="type-heading text-[var(--ink-primary)]">Technical stack</h2>
          </Reveal>

          <Reveal delay={80}>
            <div className="bg-white border border-[var(--border-hairline)] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-[var(--border-hairline)]">
              {categories.map((cat, idx) => (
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

      {/* 3. Work Experience */}
      {experiences.length > 0 && (
        <section className="space-y-8">
          <Reveal>
            <h2 className="type-heading text-[var(--ink-primary)]">Work experience</h2>
          </Reveal>

          <div className="bg-white border border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]">
            {experiences.map((exp, idx) => {
              let achievements: string[] = [];
              try {
                achievements = JSON.parse(exp.achievements || '[]');
              } catch {
                achievements = [];
              }

              return (
                <Reveal key={exp.id} delay={idx * 100}>
                  <article className="p-6 sm:p-9 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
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

                    <div className="md:col-span-8 space-y-4">
                      <h3 className="font-display font-bold type-body text-[var(--ink-primary)]">
                        {exp.role}
                      </h3>

                      <p className="type-body text-[var(--ink-muted)] max-w-[64ch]">
                        {exp.description}
                      </p>

                      {achievements.length > 0 && (
                        <ul className="space-y-2 pt-2 type-body text-[var(--ink-primary)] max-w-[64ch] list-disc pl-5 marker:text-[#4D2DB7]">
                          {achievements.map((ach, aIdx) => (
                            <li key={aIdx}>{ach}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </section>
      )}

      {/* 4. Education */}
      {educations.length > 0 && (
        <section className="space-y-8">
          <Reveal>
            <h2 className="type-heading text-[var(--ink-primary)]">Education</h2>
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
    </div>
  );
}
