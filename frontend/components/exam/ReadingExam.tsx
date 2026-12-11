"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight, ClipboardList, Flag } from "lucide-react";
import { ClientOnly } from "@/components/exam/ClientOnly";
import { ExamFrame } from "@/components/exam/ExamFrame";
import { ExamIntro } from "@/components/exam/ExamIntro";
import { ExamResults } from "@/components/exam/ExamResults";
import { QuestionGroupView } from "@/components/exam/QuestionRenderer";
import { QuestionPalette } from "@/components/exam/QuestionPalette";
import { ReadingPassage, type Highlight } from "@/components/exam/ReadingPassage";
import { SubmitDialog } from "@/components/exam/SubmitDialog";
import { TestTimer } from "@/components/exam/TestTimer";
import { Button, ButtonLink } from "@/components/ui/Button";
import { DURATIONS } from "@/lib/config";
import { estimateBand, mark, unansweredNumbers } from "@/lib/exam/scoring";
import { questionsOf } from "@/lib/exam/types";
import type { ReadingTest } from "@/lib/content/reading";
import { useExamSession } from "@/hooks/useExamSession";
import { addAttempt, useSettings } from "@/lib/progress";
import type { SectionResult } from "@/components/exam/ListeningExam";

type Props = {
  test: ReadingTest;
  sessionKey?: string;
  fixed?: { timed: boolean };
  backHref?: string;
  onFinish?: (r: SectionResult) => void;
  afterResults?: React.ReactNode;
};

export function ReadingExam(props: Props) {
  return (
    <ClientOnly>
      <ReadingGate {...props} />
    </ClientOnly>
  );
}

function ReadingGate(props: Props) {
  const key = props.sessionKey ?? `ielts.session.reading.${props.test.id}`;
  const [settings] = useSettings();
  const resumed = typeof sessionStorage !== "undefined" && sessionStorage.getItem(key) !== null;
  const [rules, setRules] = useState<{ timed: boolean } | null>(props.fixed ?? (resumed ? { timed: !!JSON.parse(sessionStorage.getItem(key)!).deadline } : null));
  const [timed, setTimed] = useState(settings.timedByDefault);

  if (!rules) {
    return (
      <ExamIntro
        title={props.test.title}
        description="Three passages, 40 questions."
        backHref={props.backHref ?? "/reading"}
        timed={timed}
        onTimedChange={setTimed}
        onStart={() => setRules({ timed })}
        rules={[
          "Read each passage and answer the questions on the right. Use the question numbers at the bottom to move around.",
          "Highlight text and keep notes with the tools above the passage. Change the text size if you need to.",
          "Flag questions you want to revisit, then use Review & submit before you finish.",
          "You cannot change your answers after submitting.",
        ]}
      />
    );
  }
  return <ReadingRunner {...props} sessionKey={key} timed={rules.timed} />;
}

function ReadingRunner({ test, sessionKey, timed, backHref = "/reading", onFinish, afterResults }: Props & { sessionKey: string; timed: boolean }) {
  const groups = test.passages.flatMap((p) => p.groups);
  const total = questionsOf(groups).length;
  const [confirm, setConfirm] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [fontSize, setFontSize] = useState(16);
  const [mobileTab, setMobileTab] = useState<"passage" | "questions">("passage");
  const numbers = questionsOf(groups).map((q) => q.number);
  const s = useExamSession({ firstQuestion: numbers[0], key: sessionKey, durationSec: timed ? Math.round((DURATIONS.reading * total) / 40) : null, onExpire: () => submit() });
  const [view, setView] = useState(() => Math.max(0, test.passages.findIndex((p) => questionsOf(p.groups).some((q) => q.number === s.current))));
  const passage = test.passages[view];

  const allHl = (s.extra.highlights as Record<string, Highlight[]> | undefined) ?? {};
  const allNotes = (s.extra.notes as Record<string, string> | undefined) ?? {};
  const finished = s.extra.finishedAt === true;

  function goTo(n: number) {
    const idx = test.passages.findIndex((p) => questionsOf(p.groups).some((q) => q.number === n));
    if (idx >= 0) setView(idx);
    s.setCurrent(n);
    setConfirm(false);
    setMobileTab("questions");
    setTimeout(() => document.getElementById(`q-${n}`)?.scrollIntoView({ block: "center", behavior: "smooth" }), 80);
  }

  function submit() {
    if (s.extra.finishedAt) return;
    const marked = mark(groups, s.answers);
    const band = estimateBand("reading", marked.correct, total);
    s.setExtra("finishedAt", true);
    s.setExtra("finishedElapsed", s.elapsed);
    addAttempt({ kind: "reading", title: test.title, durationSec: s.elapsed, score: marked.correct, total, band, byType: marked.byType });
    onFinish?.({ answers: s.answers, correct: marked.correct, total, band, elapsed: s.elapsed });
  }

  if (finished) {
    const marked = mark(groups, s.answers);
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <ExamResults title={test.title} groups={groups} answers={s.answers} marked={marked} band={estimateBand("reading", marked.correct, total)} elapsed={(s.extra.finishedElapsed as number) ?? s.elapsed} />
        <div className="mt-8 flex gap-2">
          {afterResults ?? (
            <ButtonLink href={backHref} onClick={() => s.clear()}>
              Back to Reading
            </ButtonLink>
          )}
        </div>
      </div>
    );
  }

  const unanswered = unansweredNumbers(groups, s.answers);
  const at = Math.max(0, numbers.indexOf(s.current));
  const prev = numbers[Math.max(0, at - 1)];
  const next = numbers[Math.min(numbers.length - 1, at + 1)];
  const rp = { answers: s.answers, flags: s.flags, onAnswer: s.setAnswer, onToggleFlag: s.toggleFlag, onFocusQuestion: s.setCurrent };
  const nums = test.passages.map((p, i) => ({ label: `P${i + 1}`, numbers: questionsOf(p.groups).map((q) => q.number) }));

  return (
    <ExamFrame
      title={test.title}
      subtitle={`Passage ${view + 1} of ${test.passages.length} · ${passage.title}`}
      exitHref={backHref}
      headerRight={<TestTimer remaining={s.remaining} elapsed={s.elapsed} />}
      subheader={
        <div className="flex items-center gap-2">
          <div className="flex gap-1" role="tablist" aria-label="Passages">
            {test.passages.map((p, i) => (
              <Button key={p.id} size="sm" variant={i === view ? "primary" : "secondary"} role="tab" aria-selected={i === view} onClick={() => setView(i)}>
                Passage {i + 1}
              </Button>
            ))}
          </div>
          <div className="ml-auto flex gap-1 lg:hidden">
            <Button size="sm" variant={mobileTab === "passage" ? "primary" : "secondary"} onClick={() => setMobileTab("passage")}>
              Text
            </Button>
            <Button size="sm" variant={mobileTab === "questions" ? "primary" : "secondary"} onClick={() => setMobileTab("questions")}>
              Questions
            </Button>
          </div>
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
      <div className="grid h-full lg:grid-cols-2">
        <div className={`${mobileTab === "passage" ? "block" : "hidden"} h-full min-h-0 border-r border-line lg:block`}>
          <div className="flex h-full flex-col">
            <div className="min-h-0 flex-1">
              <ReadingPassage
                passage={passage}
                highlights={allHl[passage.id] ?? []}
                onHighlights={(h) => s.setExtra("highlights", { ...allHl, [passage.id]: h })}
                fontSize={fontSize}
                onFontSize={setFontSize}
                notesOpen={notesOpen}
                onToggleNotes={() => setNotesOpen((o) => !o)}
                onAddToNotes={(quote) => {
                  s.setExtra("notes", { ...allNotes, [passage.id]: `${allNotes[passage.id] ?? ""}${allNotes[passage.id] ? "\n" : ""}“${quote}”` });
                  setNotesOpen(true);
                }}
              />
            </div>
            {notesOpen && (
              <div className="border-t border-line bg-surface p-3">
                <label className="text-xs font-semibold text-muted" htmlFor="notes">
                  Notes for passage {view + 1}
                </label>
                <textarea
                  id="notes"
                  value={allNotes[passage.id] ?? ""}
                  onChange={(e) => s.setExtra("notes", { ...allNotes, [passage.id]: e.target.value })}
                  rows={4}
                  className="mt-1 w-full rounded-md border border-line bg-surface p-2 text-sm"
                  placeholder="Type your notes here. They are not marked."
                />
              </div>
            )}
          </div>
        </div>
        <div className={`${mobileTab === "questions" ? "block" : "hidden"} h-full overflow-y-auto lg:block`}>
          <div className="space-y-8 px-4 py-5">
            {passage.groups.map((g) => (
              <QuestionGroupView key={g.id} group={g} {...rp} />
            ))}
          </div>
        </div>
      </div>
      <SubmitDialog open={confirm} unanswered={unanswered} flagged={s.flags} onCancel={() => setConfirm(false)} onConfirm={submit} onGo={goTo} />
    </ExamFrame>
  );
}
