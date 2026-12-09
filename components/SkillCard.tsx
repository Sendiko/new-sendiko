interface SkillCardProps {
  skill: {
    id: string;
    name: string;
    yearsOfExp?: number | null;
    featured?: boolean;
  };
}

export default function SkillCard({ skill }: SkillCardProps) {
  return (
    <div className="py-3 border-b border-[var(--border-hairline)] last:border-b-0 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        {skill.featured && (
          <span
            aria-hidden="true"
            className="w-1.5 h-4 bg-[#E8B50D] shrink-0 block"
          />
        )}
        <span
          className={`type-body truncate ${
            skill.featured
              ? 'font-semibold text-[var(--ink-primary)]'
              : 'font-normal text-[var(--ink-primary)]/90'
          }`}
        >
          {skill.name}
        </span>
      </div>

      {skill.yearsOfExp !== null && skill.yearsOfExp !== undefined && (
        <span className="type-sm text-[var(--ink-muted)] tabular-nums shrink-0">
          {skill.yearsOfExp} yrs
        </span>
      )}
    </div>
  );
}
