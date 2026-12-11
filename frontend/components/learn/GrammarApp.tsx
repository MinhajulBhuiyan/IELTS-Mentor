"use client";
import { useState } from "react";
import { ArrowLeft, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, PageHeader, Progress } from "@/components/ui/Card";
import { GRAMMAR, type GrammarTopic } from "@/lib/content/grammar";
import { useMounted, useStored } from "@/lib/storage";
import { cn } from "@/lib/utils";

type Prog = Record<string, { correct: number; total: number }>;
const NONE: Prog = {};

export function GrammarApp() {
  const mounted = useMounted();
  const [prog, setProg] = useStored<Prog>("ielts.grammar.progress", NONE);
  const [topic, setTopic] = useState<GrammarTopic | null>(null);
  if (!mounted) return null;
  if (topic) return <Quiz topic={topic} onExit={() => setTopic(null)} onDone={(c) => setProg((p) => ({ ...p, [topic.id]: { correct: c, total: topic.questions.length } }))} />;
  return (
    <>
      <PageHeader title="Grammar" description="Short lessons and practice quizzes on the mistakes that cost marks. Progress is saved in this browser." />
      <div className="grid gap-4 md:grid-cols-2">
        {GRAMMAR.map((t) => {
          const p = prog[t.id];
          return (
            <Card key={t.id} className="flex flex-col gap-3 p-5">
              <div>
                <h2 className="font-semibold">{t.title}</h2>
                <p className="text-sm text-muted">{t.summary}</p>
              </div>
              <ul className="list-disc space-y-1 pl-5 text-sm text-muted">{t.rules.map((r) => <li key={r}>{r}</li>)}</ul>
              <div>
                <Progress value={p ? (p.correct / p.total) * 100 : 0} tone={p && p.correct === p.total ? "success" : "primary"} label={`${t.title} best score`} />
                <div className="mt-2 flex items-center justify-between text-xs text-muted">
                  <span>{p ? `Last score ${p.correct}/${p.total}` : "Not attempted"}</span>
                  <Button size="sm" onClick={() => setTopic(t)}>{p ? "Practise again" : "Start quiz"}</Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}

function Quiz({ topic, onExit, onDone }: { topic: GrammarTopic; onExit: () => void; onDone: (correct: number) => void }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [finished, setFinished] = useState(false);
  const q = topic.questions[i];

  function choose(n: number) {
    if (picked !== null) return;
    setPicked(n);
    if (n === q.answer) setCorrect((c) => c + 1);
  }
  function next() {
    if (i + 1 >= topic.questions.length) {
      onDone(correct);
      setFinished(true);
    } else {
      setI(i + 1);
      setPicked(null);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Button variant="ghost" size="sm" onClick={onExit}><ArrowLeft className="h-4 w-4" /> All topics</Button>
      <h1 className="text-xl font-semibold">{topic.title}</h1>
      {finished ? (
        <Card className="space-y-3 p-6 text-center">
          <p className="text-3xl font-semibold tabular-nums">{correct} / {topic.questions.length}</p>
          <p className="text-sm text-muted">Quiz complete. Your result is saved on the topic card.</p>
          <div className="flex justify-center gap-2"><Button variant="secondary" onClick={onExit}>Back to topics</Button><Button onClick={() => { setI(0); setPicked(null); setCorrect(0); setFinished(false); }}>Retry</Button></div>
        </Card>
      ) : (
        <Card className="space-y-4 p-5">
          <Progress value={(i / topic.questions.length) * 100} label="Quiz progress" />
          <p className="text-xs text-muted">Question {i + 1} of {topic.questions.length}</p>
          <p className="font-medium">{q.prompt}</p>
          <div className="grid gap-2">
            {q.options.map((o, n) => (
              <button key={n} onClick={() => choose(n)} disabled={picked !== null} className={cn("rounded-lg border border-line px-3 py-2 text-left text-sm", picked === null && "hover:bg-surface-2", picked !== null && n === q.answer && "border-success bg-success-soft", picked === n && n !== q.answer && "border-danger bg-danger-soft")}>{o}</button>
            ))}
          </div>
          {picked !== null && (
            <div className="space-y-3">
              <p className="flex items-start gap-2 text-sm">{picked === q.answer ? <CheckCircle2 className="mt-0.5 h-4 w-4 text-success" /> : <XCircle className="mt-0.5 h-4 w-4 text-danger" />}{q.why}</p>
              <Button onClick={next}>{i + 1 >= topic.questions.length ? "Finish" : "Next question"}</Button>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
