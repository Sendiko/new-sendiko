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
    <div
      className={`px-3 py-2 rounded-md text-sm flex items-center justify-between gap-2 border transition-colors ${
        skill.featured
          ? 'bg-[#181b22] border-sky-400/30 text-white'
          : 'bg-[#0a0b0d] border-white/10 text-slate-300 hover:border-white/20'
      }`}
    >
      <span className="font-medium truncate">{skill.name}</span>

      {skill.yearsOfExp !== null && skill.yearsOfExp !== undefined && (
        <span className="text-xs font-mono text-slate-400 shrink-0">
          {skill.yearsOfExp} yrs
        </span>
      )}
    </div>
  );
}
