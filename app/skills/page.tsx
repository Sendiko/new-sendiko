import prisma from '@/lib/prisma';
import SkillCard from '@/components/SkillCard';

export const dynamic = 'force-dynamic';

export default async function SkillsPage() {
  const categories = await prisma.skillCategory.findMany({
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

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* 1. Header */}
      <div className="space-y-3 max-w-2xl">
        <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
          Skills, Experience & Education
        </h1>
        <p className="text-slate-400 text-base leading-relaxed">
          Languages, mobile frameworks, past engineering roles, and academic background.
        </p>
      </div>

      {/* 2. Skills Grid by Category */}
      <section className="space-y-8">
        <h2 className="text-2xl font-bold text-white border-b border-white/10 pb-4">
          Technical stack
        </h2>

        <div className="space-y-6">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="space-y-4 bg-[#111318] p-6 rounded-lg border border-white/10"
            >
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-lg font-semibold text-white">{cat.name}</h3>
                <span className="font-mono text-xs text-slate-400">
                  {cat.skills.length} items
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {cat.skills.map((skill) => (
                  <SkillCard key={skill.id} skill={skill} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Work Experience */}
      <section className="space-y-8">
        <h2 className="text-2xl font-bold text-white border-b border-white/10 pb-4">
          Work experience
        </h2>

        <div className="space-y-6">
          {experiences.map((exp) => {
            const achievements: string[] = JSON.parse(exp.achievements || '[]');
            return (
              <article
                key={exp.id}
                className="bg-[#111318] p-6 rounded-lg border border-white/10 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-white/10 pb-4">
                  <div className="space-y-1">
                    <p className="text-sm font-mono text-sky-400">{exp.company}</p>
                    <h3 className="text-xl font-semibold text-white">{exp.role}</h3>
                  </div>

                  <p className="text-xs font-mono text-slate-400 shrink-0">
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
                  </p>
                </div>

                <p className="text-sm text-slate-300 leading-relaxed">
                  {exp.description}
                </p>

                {achievements.length > 0 && (
                  <div className="space-y-2 pt-2">
                    <h4 className="text-sm font-medium text-white">Highlights</h4>
                    <ul className="space-y-2 text-sm text-slate-300 list-disc pl-5">
                      {achievements.map((ach, idx) => (
                        <li key={idx}>{ach}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. Education */}
      {educations.length > 0 && (
        <section className="space-y-8">
          <h2 className="text-2xl font-bold text-white border-b border-white/10 pb-4">
            Education
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {educations.map((edu) => (
              <div
                key={edu.id}
                className="bg-[#111318] p-6 rounded-lg border border-white/10 space-y-3"
              >
                <div className="flex justify-between items-start gap-4">
                  <div className="space-y-1">
                    <p className="text-sm font-mono text-sky-400">{edu.institution}</p>
                    <h3 className="text-lg font-semibold text-white">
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
    </div>
  );
}
