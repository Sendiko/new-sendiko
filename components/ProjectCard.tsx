import Link from 'next/link';

interface SkillItem {
  skill: {
    id: string;
    name: string;
  };
}

export interface ProjectCardData {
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
}

interface ProjectCardProps {
  project: ProjectCardData;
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
  const statusLabel = project.status
    ? STATUS_LABELS[project.status] || project.status
    : null;
  const skillNames = project.skills?.slice(0, 4).map((s) => s.skill.name) || [];

  return (
    <article className="group bg-white border border-[var(--border-hairline)] hover:border-[#4D2DB7] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col h-full">
      {/* Sharp 4:3 Dribbble showcase frame */}
      <Link
        href={`/projects/${project.slug}`}
        className="block relative aspect-[4/3] bg-[#160D35] border-b border-[var(--border-hairline)] overflow-hidden"
      >
        {project.coverImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.coverImageUrl}
            alt={project.title}
            className="w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full architectural-grid flex flex-col justify-between p-6 text-white">
            <span aria-hidden="true" className="w-6 h-1 bg-[#E8B50D] block" />
            <span className="font-display font-bold type-heading text-white/90">
              {project.title}
            </span>
          </div>
        )}
        <span
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#E8B50D] scale-x-0 origin-left transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
        />
      </Link>

      <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-4 type-sm text-[var(--ink-muted)]">
            <span className="font-medium text-[#4D2DB7]">{platformLabel}</span>
            {statusLabel && <span>{statusLabel}</span>}
          </div>

          <h3 className="font-display font-bold type-body text-[var(--ink-primary)]">
            <Link
              href={`/projects/${project.slug}`}
              className="hover:text-[#4D2DB7] transition-colors duration-200"
            >
              {project.title}
            </Link>
          </h3>

          <p className="type-sm text-[var(--ink-muted)] line-clamp-3">
            {project.description}
          </p>

          {skillNames.length > 0 && (
            <p className="type-sm text-[var(--ink-primary)]/80 pt-1">
              {skillNames.join(' / ')}
            </p>
          )}
        </div>

        <div className="pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between gap-4 type-sm">
          <span className="text-[var(--ink-muted)] tabular-nums">
            {project.downloadsCount && project.downloadsCount > 0
              ? `${project.downloadsCount.toLocaleString()} downloads`
              : project.architecture || platformLabel}
          </span>

          <Link
            href={`/projects/${project.slug}`}
            className="font-semibold text-[#4D2DB7] group-hover:text-[#24125E] transition-colors duration-200 whitespace-nowrap"
          >
            View case study →
          </Link>
        </div>
      </div>
    </article>
  );
}
