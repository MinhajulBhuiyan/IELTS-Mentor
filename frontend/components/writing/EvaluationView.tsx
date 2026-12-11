import { CheckCircle2, TriangleAlert } from "lucide-react";
import { BandScoreCard, FeedbackCard } from "@/components/ui/ScoreCard";
import { Card, Notice, SectionTitle } from "@/components/ui/Card";
import { ESTIMATE_NOTE } from "@/lib/config";
import type { EssayEvaluation } from "@/lib/services/evaluation";

export function EvaluationView({ evaluation, sample }: { evaluation: EssayEvaluation; sample?: boolean }) {
  return (
    <div className="space-y-6">
      {sample && (
        <Notice tone="danger" title="SAMPLE — not your result">
          This is a fixed example to show the layout. It was not generated from your essay.
        </Notice>
      )}
      <p className="text-sm text-muted">{ESTIMATE_NOTE}</p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-1">
          <BandScoreCard label="Estimated overall" band={evaluation.overall} size="lg" />
        </div>
        {evaluation.criteria.map((c) => (
          <BandScoreCard key={c.key} label={c.label} band={c.band} caption={c.comment} />
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <FeedbackCard title="Strengths" tone="success">
          <ul className="space-y-1">{evaluation.strengths.map((s) => <li key={s} className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />{s}</li>)}</ul>
        </FeedbackCard>
        <FeedbackCard title="Weaknesses" tone="warning">
          <ul className="space-y-1">{evaluation.weaknesses.map((s) => <li key={s} className="flex gap-2"><TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-warning" />{s}</li>)}</ul>
        </FeedbackCard>
      </div>
      <section>
        <SectionTitle title="Grammar corrections" />
        <Card className="divide-y divide-line">
          {evaluation.corrections.map((c) => (
            <div key={c.original} className="p-4 text-sm">
              <p className="text-danger line-through">{c.original}</p>
              <p className="font-medium text-success">{c.corrected}</p>
              <p className="mt-1 text-muted">{c.reason}</p>
            </div>
          ))}
        </Card>
      </section>
      <section>
        <SectionTitle title="Vocabulary improvements" />
        <Card className="divide-y divide-line">
          {evaluation.vocabulary.map((v) => (
            <div key={v.original} className="p-4 text-sm">
              <span className="text-muted">{v.original}</span> → <strong>{v.suggestion}</strong>
              <p className="mt-1 text-muted">{v.note}</p>
            </div>
          ))}
        </Card>
      </section>
      <section>
        <SectionTitle title="Suggested rewrites" />
        <Card className="divide-y divide-line">
          {evaluation.rewrites.map((r) => (
            <div key={r.original} className="p-4 text-sm">
              <p className="text-muted">{r.original}</p>
              <p className="mt-1 font-medium">{r.improved}</p>
            </div>
          ))}
        </Card>
      </section>
      {evaluation.modelOutline && (
        <FeedbackCard title="Sample structure">
          <ol className="list-decimal space-y-1 pl-5">{evaluation.modelOutline.map((s) => <li key={s}>{s}</li>)}</ol>
        </FeedbackCard>
      )}
      <FeedbackCard title="Recommended next exercises">
        <ul className="list-disc space-y-1 pl-5">{evaluation.nextExercises.map((s) => <li key={s}>{s}</li>)}</ul>
      </FeedbackCard>
    </div>
  );
}
