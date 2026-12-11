"use client";
import { LineChart as LineIcon } from "lucide-react";
import { AttemptsList } from "@/components/dashboard/AttemptsList";
import { Card, EmptyState, PageHeader, Progress, SectionTitle } from "@/components/ui/Card";
import { LineChart } from "@/components/ui/LineChart";
import { BandScoreCard } from "@/components/ui/ScoreCard";
import { useEssays } from "@/components/writing/SavedEssays";
import { TYPE_LABEL, type QuestionType } from "@/lib/exam/types";
import { latestBand, typeAccuracy, useAttempts, type Skill } from "@/lib/progress";
import { useSpeakingIndex } from "@/lib/speaking/store";
import { useMounted } from "@/lib/storage";
import { formatClock, roundBand } from "@/lib/utils";

export function ProgressView() {
  const attempts = useAttempts();
  const mounted = useMounted();
  const { essays } = useEssays();
  const speaking = useSpeakingIndex();
  if (!mounted) return null;

  const l = latestBand(attempts, "listening");
  const r = latestBand(attempts, "reading");
  const known = [l, r].filter((b): b is number => b !== undefined);
  const overall = known.length ? roundBand(known.reduce((s, b) => s + b, 0) / known.length) : undefined;

  const series = (k: Skill) => attempts.filter((a) => a.kind === k && a.band !== undefined).reverse().map((a, i) => ({ label: `#${i + 1}`, value: a.band! }));
  const acc = typeAccuracy(attempts).map((t) => ({ ...t, pct: (t.correct / t.total) * 100 })).sort((a, b) => a.pct - b.pct);
  const avgTime = (k: Skill) => {
    const rows = attempts.filter((a) => a.kind === k);
    return rows.length ? formatClock(rows.reduce((s, a) => s + a.durationSec, 0) / rows.length) : "—";
  };
  const essayWords = (essays ?? []).slice().reverse().map((e, i) => ({ label: `#${i + 1}`, value: e.word_count }));
  const speakWords = speaking.slice().reverse().map((s, i) => ({ label: `#${i + 1}`, value: s.words }));
  const weak = acc.filter((t) => t.total >= 2).slice(0, 3);
  const strong = acc.filter((t) => t.total >= 2).slice(-3).reverse();

  return (
    <>
      <PageHeader title="My progress" description="Built only from practice you have completed. Nothing here is sample data." />
      {attempts.length === 0 && (essays?.length ?? 0) === 0 ? (
        <EmptyState icon={LineIcon} title="No progress yet" description="Finish a Listening or Reading test, submit an essay, or complete a speaking session to start tracking." />
      ) : (
        <div className="space-y-8">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <BandScoreCard label="Overall (L + R)" band={overall} caption="Latest Listening & Reading" />
            <BandScoreCard label="Listening" band={l} />
            <BandScoreCard label="Reading" band={r} />
            <BandScoreCard label="Writing / Speaking" caption="Band feedback not connected yet" />
          </div>

          <section>
            <SectionTitle title="Performance over time" subtitle="Estimated band per Listening / Reading attempt" />
            <div className="grid gap-4 md:grid-cols-2">
              {(["listening", "reading"] as const).map((k) => (
                <Card key={k} className="p-4">
                  <p className="mb-2 text-sm font-medium capitalize">{k}</p>
                  {series(k).length ? <LineChart points={series(k)} ariaLabel={`${k} band over time`} /> : <p className="py-8 text-center text-sm text-muted">No {k} attempts yet.</p>}
                </Card>
              ))}
            </div>
          </section>

          <section>
            <SectionTitle title="Writing and speaking activity" subtitle="Words per submission (band trends need the feedback service)" />
            <div className="grid gap-4 md:grid-cols-2">
              <Card className="p-4">
                <p className="mb-2 text-sm font-medium">Essay length (words)</p>
                {essayWords.length ? <LineChart points={essayWords} min={0} max={Math.max(400, ...essayWords.map((p) => p.value))} ariaLabel="Words per essay" /> : <p className="py-8 text-center text-sm text-muted">No essays yet.</p>}
              </Card>
              <Card className="p-4">
                <p className="mb-2 text-sm font-medium">Words per speaking session</p>
                {speakWords.length ? <LineChart points={speakWords} min={0} max={Math.max(300, ...speakWords.map((p) => p.value))} ariaLabel="Words per speaking session" /> : <p className="py-8 text-center text-sm text-muted">No speaking sessions yet.</p>}
              </Card>
            </div>
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <div>
              <SectionTitle title="Question-type accuracy" />
              <Card className="space-y-3 p-4">
                {acc.length === 0 && <p className="text-sm text-muted">Complete a Listening or Reading test.</p>}
                {acc.map((t) => (
                  <div key={t.type} className="text-sm">
                    <div className="mb-1 flex justify-between"><span>{TYPE_LABEL[t.type as QuestionType] ?? t.type}</span><span className="tabular-nums text-muted">{t.correct}/{t.total}</span></div>
                    <Progress value={t.pct} tone={t.pct >= 70 ? "success" : "warning"} label={t.type} />
                  </div>
                ))}
              </Card>
            </div>
            <div className="space-y-6">
              <div>
                <SectionTitle title="Average completion time" />
                <Card className="grid grid-cols-2 gap-3 p-4 text-sm">
                  {(["listening", "reading", "writing", "speaking"] as const).map((k) => (
                    <div key={k}><p className="capitalize text-muted">{k}</p><p className="text-lg font-semibold tabular-nums">{avgTime(k)}</p></div>
                  ))}
                </Card>
              </div>
              <div>
                <SectionTitle title="Strengths and weaknesses" subtitle="Needs at least 2 questions per type" />
                <Card className="grid gap-4 p-4 text-sm sm:grid-cols-2">
                  <div><p className="font-medium text-warning">Weakest</p><ul className="mt-1 space-y-1 text-muted">{weak.length ? weak.map((t) => <li key={t.type}>{TYPE_LABEL[t.type as QuestionType] ?? t.type} · {Math.round(t.pct)}%</li>) : <li>Not enough data</li>}</ul></div>
                  <div><p className="font-medium text-success">Strongest</p><ul className="mt-1 space-y-1 text-muted">{strong.length ? strong.map((t) => <li key={t.type}>{TYPE_LABEL[t.type as QuestionType] ?? t.type} · {Math.round(t.pct)}%</li>) : <li>Not enough data</li>}</ul></div>
                </Card>
              </div>
              <div>
                <SectionTitle title="Recommended activities" />
                <Card className="p-4 text-sm text-muted">
                  <ul className="list-disc space-y-1 pl-5">
                    {weak.length ? weak.map((t) => <li key={t.type}>Practise “{TYPE_LABEL[t.type as QuestionType] ?? t.type}” questions.</li>) : <li>Complete more tests to get specific recommendations.</li>}
                    <li>Review your latest essay and rewrite one paragraph.</li>
                  </ul>
                </Card>
              </div>
            </div>
          </section>

          <section>
            <SectionTitle title="Practice history" />
            <AttemptsList limit={30} />
          </section>
        </div>
      )}
    </>
  );
}
