"use client";
import { CheckCircle2, XCircle } from "lucide-react";
import { BandScoreCard } from "@/components/ui/ScoreCard";
import { Badge, Card, Notice, Progress, SectionTitle } from "@/components/ui/Card";
import { ESTIMATE_NOTE } from "@/lib/config";
import { TYPE_LABEL, questionsOf, type Answers, type QuestionGroup, type QuestionType } from "@/lib/exam/types";
import type { Marked } from "@/lib/exam/scoring";
import { formatClock } from "@/lib/utils";

export function ExamResults({
  title,
  groups,
  answers,
  marked,
  band,
  elapsed,
  extra,
  transcript,
}: {
  title: string;
  groups: QuestionGroup[];
  answers: Answers;
  marked: Marked;
  band: number;
  elapsed: number;
  extra?: React.ReactNode;
  transcript?: { title: string; text: string[] }[];
}) {
  const typeRows = Object.entries(marked.byType).filter(([, v]) => v.total > 0);
  const groupOf = new Map<number, QuestionType>();
  groups.forEach((g) => g.questions.forEach((q) => groupOf.set(q.number, g.type)));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">{title} — results</h2>
        <p className="text-sm text-muted">{ESTIMATE_NOTE} Band conversion is indicative only.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <BandScoreCard label="Estimated band" band={band} size="lg" caption="Indicative conversion of raw score" />
        <BandScoreCard label="Raw score" caption={`${marked.correct} of ${marked.total} correct`} band={undefined} />
        <Card className="p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">Time taken</p>
          <p className="mt-1 text-3xl font-semibold tabular-nums">{formatClock(elapsed)}</p>
        </Card>
      </div>
      {extra}

      <div>
        <SectionTitle title="Accuracy by question type" />
        <Card className="divide-y divide-line">
          {typeRows.map(([t, v]) => (
            <div key={t} className="flex items-center gap-4 px-4 py-3 text-sm">
              <span className="w-56 shrink-0">{TYPE_LABEL[t as QuestionType]}</span>
              <div className="flex-1">
                <Progress value={(v.correct / v.total) * 100} tone={v.correct / v.total >= 0.7 ? "success" : "warning"} label={TYPE_LABEL[t as QuestionType]} />
              </div>
              <span className="w-12 text-right tabular-nums text-muted">
                {v.correct}/{v.total}
              </span>
            </div>
          ))}
        </Card>
      </div>

      <div>
        <SectionTitle title="Answer review" />
        <div className="space-y-2">
          {questionsOf(groups).map((q) => {
            const ok = marked.byQuestion[q.number];
            const given = answers[q.number]?.trim();
            return (
              <Card key={q.number} className="p-3 text-sm">
                <div className="flex items-start gap-3">
                  {ok ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" /> : <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-danger" />}
                  <div className="min-w-0 flex-1">
                    <p>
                      <strong>Q{q.number}</strong>{" "}
                      <Badge>{TYPE_LABEL[groupOf.get(q.number)!]}</Badge>
                    </p>
                    <p className="mt-1">
                      Your answer: <span className={ok ? "text-success" : "text-danger"}>{given || "— not answered"}</span>
                      {!ok && (
                        <>
                          {" "}
                          · Correct: <strong>{q.answer.split("|")[0]}</strong>
                        </>
                      )}
                    </p>
                    {q.explanation && <p className="mt-1 text-muted">{q.explanation}</p>}
                    {q.evidence && <p className="mt-1 border-l-2 border-accent pl-2 text-muted">Evidence: “{q.evidence}”</p>}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {transcript && (
        <div>
          <SectionTitle title="Audio transcript" subtitle="Available after the test so you can check your answers." />
          <div className="space-y-3">
            {transcript.map((t) => (
              <details key={t.title} className="rounded-xl border border-line bg-surface p-4">
                <summary className="cursor-pointer text-sm font-medium">{t.title}</summary>
                <div className="mt-2 space-y-2 text-sm text-muted">
                  {t.text.map((l, i) => (
                    <p key={i}>{l}</p>
                  ))}
                </div>
              </details>
            ))}
          </div>
        </div>
      )}
      <Notice tone="primary">This is a practice test with original demo content. Results are saved in this browser only.</Notice>
    </div>
  );
}
