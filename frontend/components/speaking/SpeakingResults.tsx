"use client";
import { ArrowLeft, Info } from "lucide-react";
import { Badge, Card, EmptyState, LoadingState, Notice, PageHeader, SectionTitle } from "@/components/ui/Card";
import { ButtonLink } from "@/components/ui/Button";
import { BandScoreCard, FeedbackCard } from "@/components/ui/ScoreCard";
import { analyse, suggestions } from "@/lib/speaking/analysis";
import { getAudio, type SpeakingSession } from "@/lib/speaking/store";
import { useMounted, useStored, writeStored } from "@/lib/storage";
import { countWords, formatClock, formatDate } from "@/lib/utils";

const NONE = null as SpeakingSession | null;
const CRITERIA = ["Fluency and Coherence", "Lexical Resource", "Grammatical Range and Accuracy", "Pronunciation"];

export function SpeakingResults({ id }: { id: string }) {
  const mounted = useMounted();
  const [session] = useStored<SpeakingSession | null>(`ielts.speaking.${id}`, NONE);
  if (!mounted) return <LoadingState />;
  if (!session)
    return (
      <EmptyState icon={Info} title="Session not found" description="Speaking sessions are saved in the browser where you recorded them." action={<ButtonLink href="/speaking">Back to Speaking</ButtonLink>} />
    );

  const a = analyse(session.answers);
  const p2 = session.answers.find((x) => x.part === 2);
  const tips = suggestions(a, p2 ? countWords(p2.transcript) : null);

  function editTranscript(i: number, value: string) {
    const answers = session!.answers.map((x, j) => (j === i ? { ...x, transcript: value } : x));
    writeStored(`ielts.speaking.${id}`, { ...session!, answers });
  }

  return (
    <>
      <PageHeader title="Speaking results" description={`${formatDate(session.at)} · ${session.answers.length} answers`} actions={<ButtonLink variant="secondary" href="/speaking"><ArrowLeft className="h-4 w-4" /> Speaking</ButtonLink>} />
      <Notice tone="warning" title="No band score yet">
        Band estimates need a scoring service (language model plus pronunciation assessment) that is not built yet. Estimates will always be labelled as practice feedback, never an official IELTS result. Below are real counts from your transcript.
      </Notice>

      <section className="mt-6">
        <SectionTitle title="Estimated bands" subtitle="Not available yet" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <BandScoreCard label="Overall" caption="Needs scoring service" />
          {CRITERIA.map((c) => <BandScoreCard key={c} label={c} caption={c === "Pronunciation" ? "Planned: Azure pronunciation assessment" : "Needs scoring service"} />)}
        </div>
      </section>

      <section className="mt-8">
        <SectionTitle title="What we can measure now" subtitle="Simple counts from your transcript" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="p-4"><p className="text-xs text-muted">Words spoken</p><p className="text-2xl font-semibold tabular-nums">{a.words}</p></Card>
          <Card className="p-4"><p className="text-xs text-muted">Pace</p><p className="text-2xl font-semibold tabular-nums">{a.wpm ?? "—"} <span className="text-sm font-normal text-muted">wpm</span></p></Card>
          <Card className="p-4"><p className="text-xs text-muted">Filler words</p><p className="text-2xl font-semibold tabular-nums">{a.fillerTotal}</p></Card>
          <Card className="p-4"><p className="text-xs text-muted">Vocabulary variety</p><p className="text-2xl font-semibold tabular-nums">{Math.round(a.lexicalDiversity * 100)}%</p></Card>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <FeedbackCard title="Filler-word analysis">
            {a.fillers.length ? <ul className="space-y-1">{a.fillers.map((f) => <li key={f.word}>“{f.word}” × {f.count}</li>)}</ul> : "No common filler words found."}
          </FeedbackCard>
          <FeedbackCard title="Repetition analysis">
            {a.repeated.length ? <ul className="space-y-1">{a.repeated.map((f) => <li key={f.word}>“{f.word}” used {f.count} times</li>)}</ul> : "No content word was repeated three or more times."}
          </FeedbackCard>
        </div>
        <div className="mt-4">
          <FeedbackCard title="Suggested exercises (based on the counts above)" tone="warning">
            <ul className="list-disc space-y-1 pl-5">{tips.map((t) => <li key={t}>{t}</li>)}</ul>
          </FeedbackCard>
        </div>
      </section>

      <section className="mt-8">
        <SectionTitle title="Your answers" subtitle="Edit a transcript if the browser misheard you; the counts above update." />
        <div className="space-y-3">
          {session.answers.map((x, i) => {
            const url = getAudio(x.audioId);
            return (
              <Card key={i} className="p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="primary">Part {x.part}</Badge>
                  <span className="text-xs text-muted">{formatClock(x.durationSec)} · {countWords(x.transcript)} words{x.typed ? " · typed" : ""}</span>
                </div>
                <p className="mt-2 text-sm font-medium">{x.prompt}</p>
                {url ? <audio controls src={url} className="mt-2 w-full" /> : !x.typed && <p className="mt-2 text-xs text-muted">Audio is kept only until you close this tab.</p>}
                <textarea
                  aria-label={`Transcript for answer ${i + 1}`}
                  defaultValue={x.transcript}
                  onBlur={(e) => e.target.value !== x.transcript && editTranscript(i, e.target.value)}
                  rows={3}
                  placeholder="No transcript captured. Type what you said to include it in the analysis."
                  className="mt-2 w-full rounded-lg border border-line bg-surface p-2 text-sm"
                />
              </Card>
            );
          })}
        </div>
        {session.notes && <FeedbackCard title="Your Part 2 notes">{session.notes}</FeedbackCard>}
      </section>
      <p className="mt-6 text-xs text-muted">The AI examiner is a practice simulation, not an official IELTS examiner.</p>
    </>
  );
}
