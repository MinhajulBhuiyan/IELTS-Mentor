"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight, ClipboardList, Flag } from "lucide-react";
import { AudioPlayer } from "@/components/exam/AudioPlayer";
import { ClientOnly } from "@/components/exam/ClientOnly";
import { ExamFrame } from "@/components/exam/ExamFrame";
import { ExamIntro } from "@/components/exam/ExamIntro";
import { ExamResults } from "@/components/exam/ExamResults";
import { QuestionGroupView } from "@/components/exam/QuestionRenderer";
import { QuestionPalette } from "@/components/exam/QuestionPalette";
import { SubmitDialog } from "@/components/exam/SubmitDialog";
import { TestTimer } from "@/components/exam/TestTimer";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Badge, Notice } from "@/components/ui/Card";
import { DURATIONS } from "@/lib/config";
import { estimateBand, mark, unansweredNumbers } from "@/lib/exam/scoring";
import { questionsOf, type Answers, type QuestionGroup } from "@/lib/exam/types";
import type { ListeningTest } from "@/lib/content/listening";
import { useExamSession } from "@/hooks/useExamSession";
import { addAttempt, useSettings } from "@/lib/progress";

export type SectionResult = { answers: Answers; correct: number; total: number; band: number; elapsed: number };

type Props = {
  test: ListeningTest;
  sessionKey?: string;
  /** Skip the intro screen and use these rules (used by the full mock test). */
  fixed?: { timed: boolean; strict: boolean };
  backHref?: string;
  onFinish?: (r: SectionResult) => void;
  afterResults?: React.ReactNode;
};

export function ListeningExam(props: Props) {
  return (
    <ClientOnly>
      <ListeningGate {...props} />
    </ClientOnly>
  );
}

function ListeningGate(props: Props) {
  const key = props.sessionKey ?? `ielts.session.listening.${props.test.id}`;
  const [settings] = useSettings();
  const resumed = typeof sessionStorage !== "undefined" && sessionStorage.getItem(key) !== null;
  const [rules, setRules] = useState<{ timed: boolean; strict: boolean } | null>(props.fixed ?? (resumed ? { timed: !!JSON.parse(sessionStorage.getItem(key)!).deadline, strict: settings.strictListening } : null));
  const [timed, setTimed] = useState(settings.timedByDefault);
  const [strict, setStrict] = useState(settings.strictListening);

  if (!rules) {
    return (
      <ExamIntro
        title={props.test.title}
        description="Four recordings, 40 questions."
        backHref={props.backHref ?? "/listening"}
        timed={timed}
        onTimedChange={setTimed}
        onStart={() => setRules({ timed, strict })}
        rules={[
          "You will hear four recordings, each with ten questions. Read the questions for a part before and while it plays.",
          "In this demo the recordings are read aloud by your browser's text-to-speech voice. Real recorded audio can replace it without changing the exam screen.",
          "Use the number buttons at the bottom to move between questions. Flag questions you want to revisit.",
          "Check your answers before submitting. You cannot change them afterwards.",
        ]}
        extra={
          <label className="mt-4 flex cursor-pointer items-start gap-2 rounded-lg border border-line p-3 text-sm">
            <input type="checkbox" className="mt-1 accent-[var(--primary)]" checked={strict} onChange={(e) => setStrict(e.target.checked)} />
            <span>
              <span className="block font-medium">Exam conditions: play each recording once</span>
              <span className="text-xs text-muted">No pause, no replay. Turn off to practise with replays allowed.</span>
            </span>
          </label>
        }
      />
    );
  }
  return <ListeningRunner {...props} sessionKey={key} timed={rules.timed} strict={rules.strict} />;
}

function ListeningRunner({ test, sessionKey, timed, strict, backHref = "/listening", onFinish, afterResults }: Props & { sessionKey: string; timed: boolean; strict: boolean }) {
  const groups: QuestionGroup[] = test.parts.flatMap((p) => p.groups);
  const total = questionsOf(groups).length;
  const [confirm, setConfirm] = useState(false);
  const numbers = questionsOf(groups).map((q) => q.number);
  const s = useExamSession({ firstQuestion: numbers[0], key: sessionKey, durationSec: timed ? Math.round((DURATIONS.listening * total) / 40) : null, onExpire: () => submit() });
  const [view, setView] = useState(() => Math.max(0, test.parts.findIndex((p) => questionsOf(p.groups).some((q) => q.number === s.current))));
  const played = (s.extra.played as number[] | undefined) ?? [];
  const audioPart = (s.extra.audioPart as number | undefined) ?? 0;
  const finished = s.extra.finishedAt === true;
  const part = test.parts[view];

  function goTo(n: number) {
    const idx = test.parts.findIndex((p) => questionsOf(p.groups).some((q) => q.number === n));
    if (idx >= 0) setView(idx);
    s.setCurrent(n);
    setConfirm(false);
    setTimeout(() => document.getElementById(`q-${n}`)?.scrollIntoView({ block: "center", behavior: "smooth" }), 60);
  }

  function submit() {
    if (s.extra.finishedAt) return;
    const marked = mark(groups, s.answers);
    const band = estimateBand("listening", marked.correct, total);
    s.setExtra("finishedAt", true);
    s.setExtra("finishedElapsed", s.elapsed);
    addAttempt({ kind: "listening", title: test.title, durationSec: s.elapsed, score: marked.correct, total, band, byType: marked.byType });
    onFinish?.({ answers: s.answers, correct: marked.correct, total, band, elapsed: s.elapsed });
  }

  if (finished) {
    const marked = mark(groups, s.answers);
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <ExamResults
          title={test.title}
          groups={groups}
          answers={s.answers}
          marked={marked}
          band={estimateBand("listening", marked.correct, total)}
          elapsed={(s.extra.finishedElapsed as number) ?? s.elapsed}
          transcript={test.parts.map((p) => ({ title: `${p.title}: ${p.context}`, text: p.script }))}
        />
        <div className="mt-8 flex gap-2">
          {afterResults ?? (
            <ButtonLink href={backHref} onClick={() => s.clear()}>
              Back to Listening
            </ButtonLink>
          )}
        </div>
      </div>
    );
  }

  const nums = test.parts.map((p) => ({ label: p.title.replace("Part ", "P"), numbers: questionsOf(p.groups).map((q) => q.number) }));
  const unanswered = unansweredNumbers(groups, s.answers);
  const at = Math.max(0, numbers.indexOf(s.current));
  const prev = numbers[Math.max(0, at - 1)];
  const next = numbers[Math.min(numbers.length - 1, at + 1)];
  const rp = { answers: s.answers, flags: s.flags, onAnswer: s.setAnswer, onToggleFlag: s.toggleFlag, onFocusQuestion: s.setCurrent };

  return (
    <ExamFrame
      title={test.title}
      subtitle={`${part.title} · ${part.context}`}
      exitHref={backHref}
      headerRight={<TestTimer remaining={s.remaining} elapsed={s.elapsed} />}
      subheader={
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-muted">Recording:</span>
            {test.parts.map((p, i) => {
              const blocked = strict && played.includes(i) && i !== audioPart;
              return (
                <Button key={p.id} size="sm" variant={audioPart === i ? "primary" : "secondary"} disabled={blocked} onClick={() => { s.setExtra("audioPart", i); setView(i); }}>
                  {p.title} {played.includes(i) && <Badge tone="neutral">played</Badge>}
                </Button>
              );
            })}
            <Badge tone="warning">Demo voice (browser text-to-speech)</Badge>
          </div>
          <AudioPlayer
            key={audioPart}
            src={test.parts[audioPart].audioSrc}
            script={test.parts[audioPart].script}
            strict={strict}
            alreadyPlayed={played.includes(audioPart)}
            onStart={() => !played.includes(audioPart) && s.setExtra("played", [...played, audioPart])}
            label={test.parts[audioPart].title}
          />
        </div>
      }
      footer={
        <div className="space-y-2">
          <QuestionPalette sections={nums} answers={s.answers} flags={s.flags} current={s.current} onGo={goTo} />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" onClick={() => goTo(prev)} disabled={at === 0}>
                <ChevronLeft className="h-4 w-4" /> Previous
              </Button>
              <Button size="sm" variant="secondary" onClick={() => goTo(next)} disabled={at >= numbers.length - 1}>
                Next <ChevronRight className="h-4 w-4" />
              </Button>
              <Button size="sm" variant={s.flags.includes(s.current) ? "secondary" : "ghost"} onClick={() => s.toggleFlag(s.current)} aria-pressed={s.flags.includes(s.current)}>
                <Flag className={`h-4 w-4 ${s.flags.includes(s.current) ? "fill-current text-warning" : ""}`} /> {s.flags.includes(s.current) ? "Unflag" : "Flag"} Q{s.current}
              </Button>
            </div>
            <Button size="sm" onClick={() => setConfirm(true)}>
              <ClipboardList className="h-4 w-4" /> Review &amp; submit ({total - unanswered.length}/{total})
            </Button>
          </div>
        </div>
      }
    >
      <div className="mx-auto max-w-3xl space-y-8 px-4 py-6">
        {strict && <Notice tone="primary">Exam conditions are on: each recording plays once and cannot be paused.</Notice>}
        {part.groups.map((g) => (
          <QuestionGroupView key={g.id} group={g} {...rp} />
        ))}
      </div>
      <SubmitDialog open={confirm} unanswered={unanswered} flagged={s.flags} onCancel={() => setConfirm(false)} onConfirm={submit} onGo={goTo} />
    </ExamFrame>
  );
}
