"use client";
import { History } from "lucide-react";
import { Badge, EmptyState } from "@/components/ui/Card";
import { useAttempts, type Attempt, type Skill } from "@/lib/progress";
import { useMounted } from "@/lib/storage";
import { formatClock, formatDate } from "@/lib/utils";

export function AttemptRow({ a }: { a: Attempt }) {
  return (
    <li className="flex items-center gap-3 px-4 py-3 text-sm">
      <Badge tone={a.kind === "mock" ? "accent" : "primary"} className="w-20 justify-center capitalize">
        {a.kind}
      </Badge>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{a.title}</p>
        <p className="text-xs text-muted">
          {formatDate(a.at)} · {formatClock(a.durationSec)}
          {a.total ? ` · ${a.score}/${a.total}` : ""}
          {a.wordCount ? ` · ${a.wordCount} words` : ""}
        </p>
      </div>
      {a.band !== undefined && <span className="rounded-md bg-surface-2 px-2 py-1 font-semibold tabular-nums">{a.band.toFixed(1)}</span>}
    </li>
  );
}

export function AttemptsList({ kind, limit = 5 }: { kind?: Skill | "mock"; limit?: number }) {
  const attempts = useAttempts();
  const mounted = useMounted();
  const rows = (kind ? attempts.filter((a) => a.kind === kind) : attempts).slice(0, limit);
  if (!mounted) return null;
  if (rows.length === 0)
    return <EmptyState icon={History} title="No attempts yet" description="Finish a practice test and it will appear here. Attempts are saved in this browser." />;
  return <ul className="divide-y divide-line rounded-xl border border-line bg-surface">{rows.map((a) => <AttemptRow key={a.id} a={a} />)}</ul>;
}
