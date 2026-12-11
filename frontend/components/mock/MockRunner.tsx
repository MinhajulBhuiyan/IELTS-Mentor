"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Circle } from "lucide-react";
import { ClientOnly } from "@/components/exam/ClientOnly";
import { ListeningExam, type SectionResult } from "@/components/exam/ListeningExam";
import { ReadingExam } from "@/components/exam/ReadingExam";
import { WritingWorkspace } from "@/components/writing/WritingWorkspace";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card, Notice } from "@/components/ui/Card";
import { BandScoreCard } from "@/components/ui/ScoreCard";
import { ConfirmationDialog } from "@/components/ui/ConfirmationDialog";
import { DURATIONS } from "@/lib/config";
import { LISTENING_TESTS } from "@/lib/content/listening";
import { READING_TESTS } from "@/lib/content/reading";
import { getPrompt } from "@/lib/content/writing";
import { addAttempt } from "@/lib/progress";
import type { Essay } from "@/lib/api";
import { formatClock } from "@/lib/utils";

export type MockSection = "listening" | "reading" | "writing1" | "writing2";
type MockState = { stage: "intro" | MockSection | "summary"; listening?: SectionResult; reading?: SectionResult; essays: Partial<Record<"writing1" | "writing2", { id: string; words: number }>>; startedAt: number; elapsedSec?: number };

const KEY = "ielts.mock.state";
const LABEL: Record<MockSection, string> = { listening: "Listening", reading: "Reading", writing1: "Writing Task 1", writing2: "Writing Task 2" };
const MINUTES: Record<MockSection, number> = { listening: DURATIONS.listening / 60, reading: DURATIONS.reading / 60, writing1: DURATIONS.writingTask1 / 60, writing2: DURATIONS.writingTask2 / 60 };

export function MockRunner({ sections, timed }: { sections: MockSection[]; timed: boolean }) {
  return (
    <ClientOnly>
      <Runner sections={sections} timed={timed} />
    </ClientOnly>
  );
}

function Runner({ sections, timed }: { sections: MockSection[]; timed: boolean }) {
  const router = useRouter();
  const stateKey = `${KEY}.${sections.join("-")}.${timed}`;
  const [st, setSt] = useState<MockState>(() => {
    try {
      const raw = sessionStorage.getItem(stateKey);
      if (raw) return JSON.parse(raw) as MockState;
    } catch { /* fresh */ }
    return { stage: "intro", essays: {}, startedAt: Date.now() };
  });
  const [confirmFinish, setConfirmFinish] = useState(false);

  useEffect(() => {
    sessionStorage.setItem(stateKey, JSON.stringify(st));
  }, [stateKey, st]);

  const order: MockState["stage"][] = ["intro", ...sections, "summary"];
  const advance = () =>
    setSt((s) => {
      const stage = order[Math.min(order.length - 1, order.indexOf(s.stage) + 1)];
      return { ...s, stage, elapsedSec: stage === "summary" ? Math.round((Date.now() - s.startedAt) / 1000) : s.elapsedSec };
    });
  const nextLabel = (cur: MockSection) => {
    const n = order[order.indexOf(cur) + 1];
    return n === "summary" ? "Review & finish" : `Continue to ${LABEL[n as MockSection]}`;
  };
  const continueButton = (cur: MockSection) => (
    <Button size="lg" onClick={advance}>
      {nextLabel(cur)} <ArrowRight className="h-4 w-4" />
    </Button>
  );

  if (st.stage === "intro")
    return (
      <div className="mx-auto flex min-h-screen max-w-2xl items-center px-4 py-10">
        <Card className="w-full p-6 sm:p-8">
          <h1 className="text-2xl font-semibold">{sections.length === 4 ? "Full IELTS Academic mock test" : `${LABEL[sections[0]]} test`}</h1>
          <p className="mt-1 text-sm text-muted">{timed ? "Timed practice" : "Untimed practice"} · original demo content · practice only.</p>
          <ol className="mt-5 space-y-2 text-sm">
            {sections.map((s, i) => (
              <li key={s} className="flex items-center justify-between rounded-lg border border-line px-3 py-2">
                <span>{i + 1}. {LABEL[s]}</span>
                <span className="text-muted">{timed ? `${MINUTES[s]} min` : "no limit"}</span>
              </li>
            ))}
          </ol>
          <ul className="mt-5 list-disc space-y-1 pl-5 text-sm text-muted">
            <li>Sections run in order. Once a section is submitted you cannot return to it.</li>
            <li>Answers are kept in this browser tab, so a refresh will not lose them, and the clock keeps running.</li>
            <li>Speaking is practised separately under Speaking.</li>
            <li>Recordings in the Listening section play once in a full mock test.</li>
          </ul>
          <div className="mt-8 flex justify-between">
            <ButtonLink variant="secondary" href="/mock">Back</ButtonLink>
            <Button size="lg" onClick={advance}>Begin</Button>
          </div>
        </Card>
      </div>
    );

  if (st.stage === "listening")
    return <ListeningExam key="l" test={LISTENING_TESTS[0]} sessionKey="ielts.session.mock.listening" fixed={{ timed, strict: sections.length === 4 }} backHref="/mock" onFinish={(r) => setSt((s) => ({ ...s, listening: r }))} afterResults={continueButton("listening")} />;
  if (st.stage === "reading")
    return <ReadingExam key="r" test={READING_TESTS[0]} sessionKey="ielts.session.mock.reading" fixed={{ timed }} backHref="/mock" onFinish={(r) => setSt((s) => ({ ...s, reading: r }))} afterResults={continueButton("reading")} />;

  if (st.stage === "writing1" || st.stage === "writing2") {
    const stage = st.stage;
    const done = st.essays[stage];
    if (done)
      return (
        <div className="mx-auto flex min-h-screen max-w-md items-center px-4">
          <Card className="w-full p-6 text-center">
            <CheckCircle2 className="mx-auto h-8 w-8 text-success" />
            <p className="mt-2 font-semibold">{LABEL[stage]} saved ({done.words} words)</p>
            <div className="mt-4">{continueButton(stage)}</div>
          </Card>
        </div>
      );
    return (
      <WritingWorkspace
        key={stage}
        prompt={getPrompt(stage === "writing1" ? "t1-bar" : "t2-opinion")!}
        embedded={{ timed }}
        backHref="/mock"
        onSubmitted={(e: Essay) => setSt((s) => ({ ...s, essays: { ...s.essays, [stage]: { id: e.id, words: e.word_count } } }))}
      />
    );
  }

  // Summary: review before the final submission.
  const finish = () => {
    addAttempt({ kind: "mock", title: sections.length === 4 ? "Full mock test" : `${LABEL[sections[0]]} mock`, durationSec: st.elapsedSec ?? 0, note: `${LABEL[sections[0]]}` });
    sessionStorage.removeItem(stateKey);
    ["listening", "reading"].forEach((k) => sessionStorage.removeItem(`ielts.session.mock.${k}`));
    router.push("/progress");
  };
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-semibold">Review and finish</h1>
      <p className="mt-1 text-sm text-muted">Check each section, then finish the mock test. Elapsed: {formatClock(st.elapsedSec ?? 0)}</p>
      <ul className="mt-5 space-y-2">
        {sections.map((s) => {
          const r = s === "listening" ? st.listening : s === "reading" ? st.reading : undefined;
          const e = s === "writing1" || s === "writing2" ? st.essays[s] : undefined;
          const ok = !!(r || e);
          return (
            <li key={s} className="flex items-center justify-between rounded-xl border border-line bg-surface px-4 py-3 text-sm">
              <span className="flex items-center gap-2">{ok ? <CheckCircle2 className="h-4 w-4 text-success" /> : <Circle className="h-4 w-4 text-muted" />}{LABEL[s]}</span>
              <span className="text-muted">
                {r ? `${r.correct}/${r.total} correct · band ≈ ${r.band.toFixed(1)}` : e ? `${e.words} words saved` : "not completed"}
              </span>
            </li>
          );
        })}
      </ul>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <BandScoreCard label="Listening estimate" band={st.listening?.band} />
        <BandScoreCard label="Reading estimate" band={st.reading?.band} />
      </div>
      <div className="mt-4"><Notice tone="primary">Writing bands need the feedback service (not connected yet). Your essays are saved and listed under Writing. Bands shown are indicative practice estimates, not official IELTS results.</Notice></div>
      <div className="mt-6 flex justify-end"><Button size="lg" onClick={() => setConfirmFinish(true)}>Finish mock test</Button></div>
      <ConfirmationDialog open={confirmFinish} title="Finish the mock test?" confirmLabel="Finish" onCancel={() => setConfirmFinish(false)} onConfirm={finish}>
        This records the mock test in your progress. Section answers cannot be changed afterwards.
      </ConfirmationDialog>
    </div>
  );
}
