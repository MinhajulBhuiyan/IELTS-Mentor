"use client";
import { Target } from "lucide-react";
import { EmptyState, Progress } from "@/components/ui/Card";
import { TYPE_LABEL, type QuestionType } from "@/lib/exam/types";
import { typeAccuracy, useAttempts, type Skill } from "@/lib/progress";
import { useMounted } from "@/lib/storage";

export function WeaknessList({ kind, limit = 5 }: { kind?: Skill; limit?: number }) {
  const attempts = useAttempts();
  const mounted = useMounted();
  const rows = typeAccuracy(kind ? attempts.filter((a) => a.kind === kind) : attempts)
    .map((r) => ({ ...r, pct: (r.correct / r.total) * 100 }))
    .sort((a, b) => a.pct - b.pct)
    .slice(0, limit);
  if (!mounted) return null;
  if (rows.length === 0) return <EmptyState icon={Target} title="No weakness data yet" description="Complete a Listening or Reading test to see which question types need work." />;
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.type} className="text-sm">
          <div className="mb-1 flex justify-between">
            <span>{TYPE_LABEL[r.type as QuestionType] ?? r.type}</span>
            <span className="tabular-nums text-muted">
              {r.correct}/{r.total} · {Math.round(r.pct)}%
            </span>
          </div>
          <Progress value={r.pct} tone={r.pct >= 70 ? "success" : "warning"} label={r.type} />
        </li>
      ))}
    </ul>
  );
}
