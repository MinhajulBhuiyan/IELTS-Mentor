"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Cloud, CloudCheck, History, Loader2, Redo2, Send, Undo2 } from "lucide-react";
import { ClientOnly } from "@/components/exam/ClientOnly";
import { ExamFrame } from "@/components/exam/ExamFrame";
import { ExamIntro } from "@/components/exam/ExamIntro";
import { TestTimer } from "@/components/exam/TestTimer";
import { WordCounter } from "@/components/writing/WordCounter";
import { Task1VisualView } from "@/components/writing/Task1Visual";
import { Button } from "@/components/ui/Button";
import { Badge, Card, Notice } from "@/components/ui/Card";
import { ConfirmationDialog } from "@/components/ui/ConfirmationDialog";
import { useExamSession } from "@/hooks/useExamSession";
import { createEssay, type Essay } from "@/lib/api";
import { AUTOSAVE_DELAY_MS, DURATIONS, WRITING_MIN_WORDS } from "@/lib/config";
import type { WritingPrompt } from "@/lib/content/writing";
import { addAttempt, useSettings } from "@/lib/progress";
import { readStored, removeStored, useStored, writeStored } from "@/lib/storage";
import { countWords, formatDate } from "@/lib/utils";

type Draft = { text: string; savedAt: number };
type Version = { text: string; savedAt: number; words: number };
const NO_VERSIONS: Version[] = [];

type Props = {
  prompt: WritingPrompt;
  /** Used by the full mock test: skips the intro and reports the saved essay to the parent. */
  embedded?: { timed: boolean };
  onSubmitted?: (essay: Essay) => void;
  backHref?: string;
  nextHref?: (essay: Essay) => string;
};

export function WritingWorkspace(props: Props) {
  return (
    <ClientOnly>
      <Gate {...props} />
    </ClientOnly>
  );
}

function Gate(props: Props) {
  const key = `ielts.session.writing.${props.prompt.id}`;
  const [settings] = useSettings();
  const resumed = typeof sessionStorage !== "undefined" && sessionStorage.getItem(key) !== null;
  const [timed, setTimedChoice] = useState(settings.timedByDefault);
  const [rules, setRules] = useState<{ timed: boolean } | null>(props.embedded ?? (resumed ? { timed: !!JSON.parse(sessionStorage.getItem(key)!).deadline } : null));
  if (!rules) {
    const isT1 = props.prompt.task === "task1";
    return (
      <ExamIntro
        title={`Writing ${isT1 ? "Task 1" : "Task 2"}: ${props.prompt.title}`}
        description={`${props.prompt.type}. Suggested time ${isT1 ? DURATIONS.writingTask1 / 60 : DURATIONS.writingTask2 / 60} minutes, at least ${WRITING_MIN_WORDS[props.prompt.task]} words.`}
        backHref={props.backHref ?? "/writing"}
        timed={timed}
        onTimedChange={setTimedChoice}
        onStart={() => setRules({ timed })}
        startLabel="Open workspace"
        rules={[
          "Your writing is saved automatically in this browser while you type, so a refresh will not lose it.",
          "When you submit, the essay is saved to your account database and listed under Writing.",
          "AI feedback is not connected yet. Submitting saves your essay; it does not produce a band score.",
        ]}
      />
    );
  }
  return <Workspace {...props} timed={rules.timed} />;
}

function Workspace({ prompt, timed, onSubmitted, backHref = "/writing", nextHref }: Props & { timed: boolean }) {
  const router = useRouter();
  const isT1 = prompt.task === "task1";
  const min = WRITING_MIN_WORDS[prompt.task];
  const draftKey = `ielts.draft.${prompt.id}`;
  const histKey = `ielts.drafthistory.${prompt.id}`;
  const [text, setText] = useState(() => readStored<Draft | null>(draftKey, null)?.text ?? "");
  const [saved, setSaved] = useState<"saved" | "saving" | "idle">(() => (readStored<Draft | null>(draftKey, null) ? "saved" : "idle"));
  const [versions] = useStored<Version[]>(histKey, NO_VERSIONS);
  const [confirm, setConfirm] = useState(false);
  const [restore, setRestore] = useState<Version | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const area = useRef<HTMLTextAreaElement>(null);
  const lastSnapshot = useRef(0);
  const submitting = useRef(false);
  const textRef = useRef(text);
  useEffect(() => {
    textRef.current = text;
  });

  const s = useExamSession({
    key: `ielts.session.writing.${prompt.id}`,
    durationSec: timed ? (isT1 ? DURATIONS.writingTask1 : DURATIONS.writingTask2) : null,
    onExpire: () => {
      if (countWords(textRef.current) > 0) void submit();
    },
  });
  const words = countWords(text);

  // Debounced autosave + occasional history snapshot.
  useEffect(() => {
    const id = setTimeout(() => {
      if (!text.trim()) return;
      const now = Date.now();
      writeStored<Draft>(draftKey, { text, savedAt: now });
      if (now - lastSnapshot.current > 60_000) {
        lastSnapshot.current = now;
        const hist = readStored<Version[]>(histKey, NO_VERSIONS);
        if (hist[0]?.text !== text) writeStored(histKey, [{ text, savedAt: now, words: countWords(text) }, ...hist].slice(0, 8));
      }
      setSaved("saved");
    }, AUTOSAVE_DELAY_MS);
    return () => clearTimeout(id);
  }, [text, draftKey, histKey]);

  function onChange(v: string) {
    setText(v);
    setSaved("saving");
  }

  async function submit() {
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError("");
    setConfirm(false);
    try {
      const essay = await createEssay({ module: "academic", task: prompt.task, prompt: `${prompt.title}. ${prompt.question}`, text: textRef.current });
      addAttempt({ kind: "writing", title: `Writing ${isT1 ? "Task 1" : "Task 2"}: ${prompt.title}`, durationSec: s.elapsed, essayId: essay.id, wordCount: essay.word_count });
      removeStored(draftKey);
      s.clear();
      if (onSubmitted) onSubmitted(essay);
      else router.push(nextHref ? nextHref(essay) : `/writing/essays/${essay.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save the essay.");
      submitting.current = false;
      setBusy(false);
    }
  }

  function exec(cmd: "undo" | "redo") {
    area.current?.focus();
    document.execCommand(cmd);
  }

  return (
    <ExamFrame
      title={`Writing ${isT1 ? "Task 1" : "Task 2"} · ${prompt.title}`}
      subtitle={prompt.type}
      exitHref={backHref}
      headerRight={<TestTimer remaining={s.remaining} elapsed={s.elapsed} />}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <WordCounter words={words} chars={text.length} min={min} />
            <span className="flex items-center gap-1.5 text-xs text-muted" aria-live="polite">
              {saved === "saving" ? <Loader2 className="h-4 w-4 animate-spin" /> : saved === "saved" ? <CloudCheck className="h-4 w-4 text-success" /> : <Cloud className="h-4 w-4" />}
              {saved === "saving" ? "Saving…" : saved === "saved" ? "Draft saved in this browser" : "Not saved yet"}
            </span>
          </div>
          <Button onClick={() => setConfirm(true)} disabled={busy || words === 0}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Submit essay
          </Button>
        </div>
      }
    >
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-5 lg:grid-cols-2">
        <div className="space-y-4">
          <Card className="p-4">
            <div className="mb-1 flex items-center gap-2">
              <Badge tone="primary">{isT1 ? "Task 1" : "Task 2"}</Badge>
              <Badge>{prompt.type}</Badge>
            </div>
            <p className="text-sm leading-relaxed">{prompt.question}</p>
            <p className="mt-2 text-xs text-muted">
              Write at least {min} words. You should spend about {(isT1 ? DURATIONS.writingTask1 : DURATIONS.writingTask2) / 60} minutes on this task.
            </p>
          </Card>
          {prompt.visual && <Task1VisualView visual={prompt.visual} />}
          <details className="rounded-xl border border-line bg-surface p-4 text-sm">
            <summary className="flex cursor-pointer items-center gap-2 font-medium">
              <History className="h-4 w-4" /> Draft history ({versions.length})
            </summary>
            {versions.length === 0 ? (
              <p className="mt-2 text-muted">Snapshots appear here about once a minute while you write.</p>
            ) : (
              <ul className="mt-2 divide-y divide-line">
                {versions.map((v) => (
                  <li key={v.savedAt} className="flex items-center justify-between gap-2 py-2">
                    <span className="text-muted">
                      {formatDate(new Date(v.savedAt).toISOString())} {new Date(v.savedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · {v.words} words
                    </span>
                    <Button size="sm" variant="secondary" onClick={() => setRestore(v)}>
                      Restore
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </details>
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label htmlFor="essay" className="text-sm font-semibold">
              Your response
            </label>
            <div className="flex gap-1">
              <Button size="sm" variant="ghost" aria-label="Undo" onClick={() => exec("undo")}>
                <Undo2 className="h-4 w-4" />
              </Button>
              <Button size="sm" variant="ghost" aria-label="Redo" onClick={() => exec("redo")}>
                <Redo2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <textarea
            id="essay"
            ref={area}
            value={text}
            onChange={(e) => onChange(e.target.value)}
            maxLength={20000}
            placeholder="Start writing here…"
            className="min-h-[55vh] w-full flex-1 resize-y rounded-xl border border-line bg-surface p-4 text-[15px] leading-7 shadow-sm"
          />
          {error && <Notice tone="danger" title="Could not submit">{error} Your text is still here and saved as a draft.</Notice>}
        </div>
      </div>

      <ConfirmationDialog open={confirm} title="Submit your essay?" confirmLabel="Submit" onCancel={() => setConfirm(false)} onConfirm={() => void submit()}>
        {words < min ? <p className="mb-2 font-medium text-warning">Your response has {words} words, below the {min}-word minimum.</p> : null}
        <p>It will be saved to the database. You can read it later under Writing.</p>
      </ConfirmationDialog>
      <ConfirmationDialog
        open={!!restore}
        title="Restore this version?"
        confirmLabel="Restore"
        onCancel={() => setRestore(null)}
        onConfirm={() => {
          if (restore) onChange(restore.text);
          setRestore(null);
        }}
      >
        Your current text will be replaced. (It stays in your draft history if it was snapshotted.)
      </ConfirmationDialog>
    </ExamFrame>
  );
}
