import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Progress } from "@/components/ui/Card";
import { SKILLS, type SkillKey } from "@/lib/skills";
import { cn } from "@/lib/utils";

export function SkillCard({ skill, band, bandNote, count, goal }: { skill: SkillKey; band?: number; bandNote: string; count: number; goal: number }) {
  const k = SKILLS[skill];
  const Icon = k.icon;
  return (
    <Link href={k.href} className={cn("group flex flex-col gap-4 rounded-xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]", k.border)}>
      <div className="flex items-start justify-between">
        <span className={cn("flex h-10 w-10 items-center justify-center rounded-xl", k.soft, k.text)}>
          <Icon className="h-5 w-5" />
        </span>
        <div className="text-right">
          <p className="text-2xl font-semibold leading-none tabular-nums">{band === undefined ? "—" : band.toFixed(1)}</p>
          <p className="mt-1 max-w-32 text-[11px] leading-tight text-muted">{band === undefined ? bandNote : "Latest estimated band"}</p>
        </div>
      </div>
      <div>
        <p className="font-semibold">{k.label}</p>
        <div className="mt-2">
          <Progress value={(count / goal) * 100} label={`${k.label} practice progress`} tone={count >= goal ? "success" : "primary"} />
        </div>
        <p className="mt-1.5 text-xs text-muted">
          {count} of {goal} practices completed
        </p>
      </div>
      <span className={cn("flex items-center gap-1 text-sm font-medium", k.text)}>
        Start practice <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}
