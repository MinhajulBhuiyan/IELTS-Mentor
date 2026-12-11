"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Circle, Mic, MicOff, Square, StepForward, Volume2 } from "lucide-react";
import { ClientOnly } from "@/components/exam/ClientOnly";
import { ExamFrame } from "@/components/exam/ExamFrame";
import { SpeakingWaveform } from "@/components/speaking/SpeakingWaveform";
import { Button } from "@/components/ui/Button";
import { Badge, Card, Notice, Progress } from "@/components/ui/Card";
import { ConfirmationDialog } from "@/components/ui/ConfirmationDialog";
import { useNow } from "@/hooks/useNow";
import { useRecorder } from "@/hooks/useRecorder";
import { DURATIONS } from "@/lib/config";
import { buildSteps } from "@/lib/content/speaking";
import { addAttempt } from "@/lib/progress";
import { saveAudio, saveSession, type SpokenAnswer } from "@/lib/speaking/store";
import { countWords, formatClock } from "@/lib/utils";

type Stage = "mic" | "ready" | "prep" | "recording";
type Props = { parts: (1 | 2 | 3)[]; card: number };

export function SpeakingSession(props: Props) {
  return (
    <ClientOnly>
      <Session {...props} />
    </ClientOnly>
  );
}

function Session({ parts, card }: Props) {
  const router = useRouter();
  const steps = useMemo(() => buildSteps(parts, card), [parts, card]);
  const rec = useRecorder();
  const [idx, setIdx] = useState(0);
  const [stage, setStage] = useState<Stage>("mic");
  const [voice, setVoice] = useState(true);
  const [answers, setAnswers] = useState<SpokenAnswer[]>([]);
  const [notes, setNotes] = useState("");
  const [typed, setTyped] = useState("");
  const [prepEnds, setPrepEnds] = useState(0);
  const [startedAt, setStartedAt] = useState(0);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [saving, setSaving] = useState(false);
  const finishing = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const actions = useRef<{ begin: () => Promise<void>; next: () => Promise<void> }>({ begin: async () => {}, next: async () => {} });
  const schedule = (fn: () => void, ms: number) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(fn, ms);
  };
  const unschedule = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  useEffect(() => unschedule, []);
  const step = steps[idx];
  const now = useNow(stage === "prep" || stage === "recording");

  const prepLeft = stage === "prep" ? Math.max(0, Math.ceil((prepEnds - now) / 1000)) : 0;
  const elapsed = stage === "recording" ? Math.max(0, Math.round((now - startedAt) / 1000)) : 0;
  const limit = step.part === 2 ? DURATIONS.speakingPart2 : step.part === 1 ? DURATIONS.speakingPart1Answer : DURATIONS.speakingPart3Answer;
  const timeLeft = Math.max(0, limit - elapsed);

  async function checkMic() {
    if (await rec.requestMic()) {
      setVoice(true);
      setStage("ready");
    }
  }

  async function beginAnswering() {
    unschedule();
    if (voice) {
      const ok = await rec.start();
      if (!ok) return;
    }
    setStartedAt(Date.now());
    setTyped("");
    setStage("recording");
    if (step.part === 2) schedule(() => void actions.current.next(), DURATIONS.speakingPart2 * 1000);
  }

  function beginPrep() {
    setPrepEnds(Date.now() + DURATIONS.speakingPrep * 1000);
    setStage("prep");
    schedule(() => void actions.current.begin(), DURATIONS.speakingPrep * 1000);
  }

  async function collect(): Promise<SpokenAnswer> {
    const base = { part: step.part, topic: step.topic, prompt: step.prompt };
    if (!voice) return { ...base, transcript: typed.trim(), durationSec: Math.round((Date.now() - startedAt) / 1000), typed: true };
    const r = await rec.stop();
    let audioId: string | undefined;
    if (r.url) {
      audioId = crypto.randomUUID();
      saveAudio(audioId, r.url);
    }
    return { ...base, transcript: r.transcript, durationSec: r.durationSec, audioId };
  }

  async function finishSession(list: SpokenAnswer[]) {
    if (finishing.current) return;
    finishing.current = true;
    setSaving(true);
    const id = crypto.randomUUID();
    saveSession({ id, at: new Date().toISOString(), answers: list, notes, voice });
    addAttempt({ kind: "speaking", title: `Speaking practice (Part ${[...new Set(list.map((a) => a.part))].join(", ")})`, durationSec: list.reduce((s, a) => s + a.durationSec, 0), note: id, wordCount: list.reduce((s, a) => s + countWords(a.transcript), 0) });
    router.push(`/speaking/results/${id}`);
  }

  async function nextQuestion() {
    unschedule();
    const a = await collect();
    const list = [...answers, a];
    setAnswers(list);
    if (idx + 1 >= steps.length) return finishSession(list);
    setIdx(idx + 1);
    setStage("ready");
  }

  async function endSession() {
    unschedule();
    setConfirmEnd(false);
    const list = stage === "recording" ? [...answers, await collect()] : answers;
    setAnswers(list);
    await finishSession(list);
  }

  function readAloud() {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(step.prompt);
    u.lang = "en-GB";
    window.speechSynthesis.speak(u);
  }

  useEffect(() => {
    actions.current = { begin: beginAnswering, next: nextQuestion };
  });

  const isLast = idx + 1 >= steps.length;
  const partLabel = step.part === 1 ? "Part 1 · Introduction and interview" : step.part === 2 ? "Part 2 · Individual long turn" : "Part 3 · Two-way discussion";

  if (stage === "mic") {
    return (
      <ExamFrame title="Speaking practice" subtitle="AI examiner simulation" exitHref="/speaking">
        <div className="mx-auto max-w-xl px-4 py-10">
          <Card className="p-6">
            <h2 className="text-xl font-semibold">Microphone check</h2>
            <p className="mt-2 text-sm text-muted">
              Your answers are recorded in your browser. Audio stays on this device in this version — nothing is uploaded yet. Allow the microphone when your browser asks.
            </p>
            {rec.mic === "denied" && <div className="mt-4"><Notice tone="danger" title="Microphone blocked">Allow microphone access for this site in your browser settings, then try again — or type your answers instead.</Notice></div>}
            {rec.mic === "unsupported" && <div className="mt-4"><Notice tone="warning" title="Recording not supported">This browser cannot record audio. You can type your answers instead.</Notice></div>}
            {!rec.canTranscribe && <div className="mt-4"><Notice tone="primary">Live transcription is not supported in this browser (Chrome or Edge work best). Audio is still recorded; you can edit transcripts later.</Notice></div>}
            <div className="mt-6 flex flex-wrap gap-2">
              <Button onClick={() => void checkMic()}>
                <Mic className="h-4 w-4" /> Allow microphone
              </Button>
              <Button variant="secondary" onClick={() => { setVoice(false); setStage("ready"); }}>
                <MicOff className="h-4 w-4" /> Type my answers instead
              </Button>
            </div>
            <p className="mt-4 text-xs text-muted">This is a practice simulation. The AI examiner is not an official IELTS examiner and no one is listening live.</p>
          </Card>
        </div>
      </ExamFrame>
    );
  }

  return (
    <ExamFrame
      title="Speaking practice"
      subtitle={`${partLabel} · question ${idx + 1} of ${steps.length}`}
      exitHref="/speaking"
      headerRight={
        <Button size="sm" variant="secondary" onClick={() => setConfirmEnd(true)} disabled={saving}>
          End session
        </Button>
      }
    >
      <div className="mx-auto max-w-2xl space-y-5 px-4 py-6">
        <Progress value={(idx / steps.length) * 100} label="Session progress" />
        <Card className="p-6">
          <div className="flex items-center justify-between gap-2">
            <Badge tone="primary">{partLabel.split(" · ")[0]}</Badge>
            <Badge>{step.topic}</Badge>
          </div>
          <p className="mt-3 text-xs font-medium uppercase tracking-wide text-muted">AI examiner (text simulation)</p>
          <h2 className="mt-1 text-xl font-semibold leading-snug">{step.prompt}</h2>
          {step.cue && (
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted">
              <li className="list-none -ml-5 mb-1 text-ink">You should say:</li>
              {step.cue.points.map((p) => <li key={p}>{p}</li>)}
            </ul>
          )}
          <div className="mt-4">
            <Button size="sm" variant="ghost" onClick={readAloud}>
              <Volume2 className="h-4 w-4" /> Read question aloud (browser voice)
            </Button>
          </div>
        </Card>

        {stage === "ready" && (
          <div className="flex justify-center">
            {step.part === 2 ? (
              <Button size="lg" onClick={beginPrep}>
                Start 1-minute preparation
              </Button>
            ) : (
              <Button size="lg" onClick={() => void beginAnswering()}>
                {voice ? <Circle className="h-4 w-4 fill-current" /> : null} {voice ? "Start recording" : "Start answering"}
              </Button>
            )}
          </div>
        )}

        {stage === "prep" && (
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Preparation time</h3>
              <span className="font-mono text-lg tabular-nums" role="timer">{formatClock(prepLeft)}</span>
            </div>
            <label htmlFor="notes" className="mt-3 block text-sm text-muted">Make notes (they are saved with your session)</label>
            <textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={5} className="mt-1 w-full rounded-lg border border-line bg-surface p-3 text-sm" />
            <div className="mt-3 flex justify-end">
              <Button onClick={() => void beginAnswering()}>Start speaking now</Button>
            </div>
          </Card>
        )}

        {stage === "recording" && (
          <Card className="space-y-4 p-5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-medium">
                {voice ? <><span className="h-2.5 w-2.5 animate-pulse rounded-full bg-danger" /> Recording</> : "Typing your answer"}
              </span>
              <span className="font-mono tabular-nums" role="timer" aria-label="Elapsed time">
                {step.part === 2 ? `${formatClock(timeLeft)} left` : formatClock(elapsed)}
              </span>
            </div>
            {voice ? (
              <>
                <div className="flex items-center gap-3">
                  <Badge tone={rec.mic === "granted" ? "success" : "danger"}>Mic {rec.mic === "granted" ? "on" : rec.mic}</Badge>
                  <SpeakingWaveform levels={rec.levels} active={rec.recording} />
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted">Transcript preview</p>
                  <p className="mt-1 min-h-14 rounded-lg bg-surface-2 p-3 text-sm">
                    {rec.canTranscribe ? rec.liveText || <span className="text-muted">Listening… start speaking.</span> : <span className="text-muted">Live transcription is not supported in this browser. Your audio is still being recorded.</span>}
                  </p>
                </div>
              </>
            ) : (
              <textarea aria-label="Your answer" value={typed} onChange={(e) => setTyped(e.target.value)} rows={6} className="w-full rounded-lg border border-line bg-surface p-3 text-sm" placeholder="Type what you would say…" />
            )}
            <div className="flex justify-end">
              <Button onClick={() => void nextQuestion()} disabled={saving}>
                {isLast ? <Square className="h-4 w-4" /> : <StepForward className="h-4 w-4" />} {isLast ? "Finish & see results" : voice ? "Stop & next question" : "Submit & next question"}
              </Button>
            </div>
          </Card>
        )}
      </div>
      <ConfirmationDialog open={confirmEnd} title="End the session?" confirmLabel="End and see results" tone="danger" onCancel={() => setConfirmEnd(false)} onConfirm={() => void endSession()}>
        {answers.length === 0 && stage !== "recording" ? "You have not answered anything yet, so there will be nothing to review." : `Your ${answers.length + (stage === "recording" ? 1 : 0)} answer(s) so far will be saved.`}
      </ConfirmationDialog>
    </ExamFrame>
  );
}
