"use client";
import { useState } from "react";
import { BookmarkCheck, BookmarkPlus, Check, RotateCcw, Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge, Card, EmptyState, PageHeader } from "@/components/ui/Card";
import { TOPICS, VOCAB, type Level, type Word } from "@/lib/content/vocabulary";
import { useMounted, useStored } from "@/lib/storage";
import { cn } from "@/lib/utils";

const NONE: string[] = [];
type Tab = "browse" | "flashcards" | "revision";

export function VocabularyApp() {
  const mounted = useMounted();
  const [tab, setTab] = useState<Tab>("browse");
  const [saved, setSaved] = useStored<string[]>("ielts.vocab.saved", NONE);
  if (!mounted) return null;
  const toggle = (id: string) => setSaved((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  return (
    <>
      <PageHeader title="Vocabulary" description="Topic-based IELTS vocabulary with examples, synonyms and collocations. Your saved words stay in this browser." />
      <div role="tablist" className="mb-6 inline-flex rounded-lg border border-line bg-surface p-1">
        {([["browse", "Browse"], ["flashcards", "Flashcards"], ["revision", "Revision quiz"]] as [Tab, string][]).map(([t, label]) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={cn("rounded-md px-4 py-1.5 text-sm font-medium", tab === t ? "bg-primary text-primary-ink" : "text-muted hover:text-ink")}>{label}</button>
        ))}
      </div>
      {tab === "browse" && <Browse saved={saved} toggle={toggle} />}
      {tab === "flashcards" && <Flashcards saved={saved} />}
      {tab === "revision" && <Revision saved={saved} />}
    </>
  );
}

function Browse({ saved, toggle }: { saved: string[]; toggle: (id: string) => void }) {
  const [topic, setTopic] = useState("All");
  const [level, setLevel] = useState<Level | "All">("All");
  const [q, setQ] = useState("");
  const [onlySaved, setOnlySaved] = useState(false);
  const rows = VOCAB.filter((w) => (topic === "All" || w.topic === topic) && (level === "All" || w.level === level) && (!onlySaved || saved.includes(w.id)) && (!q || w.word.includes(q.toLowerCase()) || w.definition.toLowerCase().includes(q.toLowerCase())));
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <label className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted" />
          <span className="sr-only">Search words</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="h-9 w-48 rounded-md border border-line bg-surface pl-8 pr-2 text-sm" />
        </label>
        <select aria-label="Topic" value={topic} onChange={(e) => setTopic(e.target.value)} className="h-9 rounded-md border border-line bg-surface px-2 text-sm">
          <option>All</option>{TOPICS.map((t) => <option key={t}>{t}</option>)}
        </select>
        <select aria-label="Difficulty" value={level} onChange={(e) => setLevel(e.target.value as Level | "All")} className="h-9 rounded-md border border-line bg-surface px-2 text-sm">
          <option>All</option><option>Intermediate</option><option>Upper-intermediate</option><option>Advanced</option>
        </select>
        <label className="flex items-center gap-1.5 text-sm"><input type="checkbox" checked={onlySaved} onChange={(e) => setOnlySaved(e.target.checked)} className="accent-[var(--primary)]" /> Saved only ({saved.length})</label>
      </div>
      {rows.length === 0 ? <EmptyState icon={Search} title="No words match" description="Change the filters or search." /> : (
        <div className="grid gap-3 md:grid-cols-2">
          {rows.map((w) => (
            <Card key={w.id} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-lg font-semibold">{w.word} <span className="text-sm font-normal italic text-muted">{w.pos}</span></h3>
                  <div className="mt-1 flex gap-1.5"><Badge tone="primary">{w.topic}</Badge><Badge tone={w.level === "Advanced" ? "accent" : "neutral"}>{w.level}</Badge></div>
                </div>
                <Button size="sm" variant={saved.includes(w.id) ? "secondary" : "ghost"} onClick={() => toggle(w.id)} aria-pressed={saved.includes(w.id)}>
                  {saved.includes(w.id) ? <BookmarkCheck className="h-4 w-4 text-success" /> : <BookmarkPlus className="h-4 w-4" />} {saved.includes(w.id) ? "Saved" : "Save"}
                </Button>
              </div>
              <p className="mt-2 text-sm">{w.definition}</p>
              <p className="mt-1 text-sm italic text-muted">“{w.example}”</p>
              <p className="mt-2 text-xs text-muted"><strong>Synonyms:</strong> {w.synonyms.join(", ")}</p>
              <p className="text-xs text-muted"><strong>Collocations:</strong> {w.collocations.join(" · ")}</p>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}

function Flashcards({ saved }: { saved: string[] }) {
  const [deck, setDeck] = useState<"all" | "saved">("all");
  const cards = deck === "saved" ? VOCAB.filter((w) => saved.includes(w.id)) : VOCAB;
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const [known, setKnown] = useStored<string[]>("ielts.vocab.known", NONE);
  const card: Word | undefined = cards[i % Math.max(1, cards.length)];
  const next = () => { setFlip(false); setI((x) => x + 1); };
  return (
    <div className="mx-auto max-w-md space-y-4">
      <div className="flex items-center justify-between text-sm">
        <select aria-label="Deck" value={deck} onChange={(e) => { setDeck(e.target.value as "all" | "saved"); setI(0); setFlip(false); }} className="h-9 rounded-md border border-line bg-surface px-2">
          <option value="all">All words</option><option value="saved">Saved words ({saved.length})</option>
        </select>
        <span className="text-muted">Known: {known.length}/{VOCAB.length}</span>
      </div>
      {!card ? <EmptyState icon={BookmarkPlus} title="No saved words" description="Save words in Browse to build your own deck." /> : (
        <>
          <button onClick={() => setFlip((f) => !f)} aria-label="Flip card" className="flex min-h-56 w-full flex-col items-center justify-center rounded-2xl border border-line bg-surface p-6 text-center shadow-sm">
            {flip ? (
              <>
                <p className="text-sm">{card.definition}</p>
                <p className="mt-2 text-sm italic text-muted">“{card.example}”</p>
                <p className="mt-2 text-xs text-muted">{card.synonyms.join(", ")}</p>
              </>
            ) : (
              <>
                <p className="text-3xl font-semibold">{card.word}</p>
                <p className="mt-1 text-sm italic text-muted">{card.pos} · tap to reveal</p>
              </>
            )}
          </button>
          <div className="flex justify-center gap-2">
            <Button variant="secondary" onClick={() => { setKnown((p) => p.filter((x) => x !== card.id)); next(); }}><RotateCcw className="h-4 w-4" /> Again</Button>
            <Button onClick={() => { setKnown((p) => (p.includes(card.id) ? p : [...p, card.id])); next(); }}><Check className="h-4 w-4" /> I know it</Button>
          </div>
        </>
      )}
    </div>
  );
}

function makeQuiz(pool: Word[]) {
  const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);
  return shuffle(pool).slice(0, 5).map((w) => ({ w, options: shuffle([w, ...shuffle(VOCAB.filter((x) => x.id !== w.id)).slice(0, 3)]) }));
}

function Revision({ saved }: { saved: string[] }) {
  const pool = saved.length >= 4 ? VOCAB.filter((w) => saved.includes(w.id)) : VOCAB;
  const [questions, setQuestions] = useState<ReturnType<typeof makeQuiz>>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const done = questions.length > 0 && Object.keys(answers).length === questions.length;
  const score = questions.filter((q, i) => answers[i] === q.w.id).length;
  const begin = () => {
    setAnswers({});
    setQuestions(makeQuiz(pool));
  };
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <p className="text-sm text-muted">Choose the word that matches each definition. {saved.length >= 4 ? "Using your saved words." : "Using all words (save 4+ to practise your own)."}</p>
      {questions.length === 0 && <Button onClick={begin}>Start quiz</Button>}
      {questions.map((q, i) => (
        <Card key={q.w.id} className="p-4">
          <p className="text-sm font-medium">{i + 1}. {q.w.definition}</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {q.options.map((o) => {
              const chosen = answers[i];
              const state = !chosen ? "" : o.id === q.w.id ? "border-success bg-success-soft" : chosen === o.id ? "border-danger bg-danger-soft" : "";
              return <button key={o.id} disabled={!!chosen} onClick={() => setAnswers((p) => ({ ...p, [i]: o.id }))} className={cn("rounded-lg border border-line px-3 py-2 text-left text-sm", !chosen && "hover:bg-surface-2", state)}>{o.word}</button>;
            })}
          </div>
        </Card>
      ))}
      {done && (
        <Card className="flex items-center justify-between p-4">
          <p className="font-medium">Score: {score} / {questions.length}</p>
          <Button onClick={begin}><RotateCcw className="h-4 w-4" /> New quiz</Button>
        </Card>
      )}
    </div>
  );
}
