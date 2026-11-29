import Link from 'next/link';

interface SkillItem {
  skill: {
    id: string;
    name: string;
  };
}

interface ProjectCardProps {
  project: {
    id: string;
    slug: string;
    title: string;
    tagline: string;
    description: string;
    platform: 'IOS' | 'ANDROID' | 'CROSS_PLATFORM';
    status?: string | null;
    coverImageUrl?: string | null;
    architecture?: string | null;
    downloadsCount?: number;
    rating?: number;
    skills?: SkillItem[];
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

export default function ProjectCard({ project }: ProjectCardProps) {
  const platformLabel = PLATFORM_LABELS[project.platform];
  const statusLabel = project.status ? STATUS_LABELS[project.status] || project.status : platformLabel;

  return (
    <article className="bg-[#111318] rounded-lg border border-white/10 hover:border-white/25 transition-colors flex flex-col h-full overflow-hidden">
      <Link href={`/projects/${project.slug}`} className="block relative h-48 bg-[#0a0b0d] border-b border-white/10 overflow-hidden">
        {project.coverImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.coverImageUrl}
            alt={project.title}
            className="w-full h-full object-cover object-top"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-500 font-mono text-xs bg-[#111318]">
            No preview image
          </div>
        )}
      </Link>

      <div className="p-6 flex-1 flex flex-col justify-between gap-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 text-xs font-mono text-slate-400">
            <span className="px-2 py-1 rounded bg-white/5 text-slate-200 border border-white/10">
              {platformLabel}
            </span>
            <span>{statusLabel}</span>
          </div>

          <h3 className="text-lg font-semibold text-white leading-snug">
            <Link href={`/projects/${project.slug}`} className="hover:text-sky-400 transition-colors">
              {project.title}
            </Link>
          </h3>

          <p className="text-sm text-slate-400 line-clamp-3 leading-relaxed">
            {project.description}
          </p>

          {project.architecture && (
            <p className="text-xs font-mono text-slate-400 pt-1">
              {project.architecture}
            </p>
          )}
        </div>

        <div className="space-y-4">
          {project.skills && project.skills.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {project.skills.slice(0, 4).map((s) => (
                <span
                  key={s.skill.id}
                  className="px-2 py-1 rounded bg-white/5 text-slate-300 font-mono text-xs border border-white/10"
                >
                  {s.skill.name}
                </span>
              ))}
              {project.skills.length > 4 && (
                <span className="px-2 py-1 rounded text-slate-500 font-mono text-xs">
                  +{project.skills.length - 4}
                </span>
              )}
            </div>
          )}

          <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs font-mono">
            <span className="text-slate-400">
              {project.downloadsCount && project.downloadsCount > 0
                ? `${project.downloadsCount.toLocaleString()} downloads`
                : platformLabel}
            </span>

            <Link
              href={`/projects/${project.slug}`}
              className="text-sky-400 hover:text-sky-300 font-medium transition-colors"
            >
              Read case study →
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
