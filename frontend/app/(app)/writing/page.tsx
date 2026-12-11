import Link from "next/link";
import { ArrowRight, BarChart3, FileText } from "lucide-react";
import { SavedEssays } from "@/components/writing/SavedEssays";
import { Badge, Notice, SectionTitle } from "@/components/ui/Card";
import { Hero } from "@/components/ui/Hero";
import { DURATIONS, ESTIMATE_NOTE, WRITING_MIN_WORDS } from "@/lib/config";
import { TASK1_PROMPTS, TASK2_PROMPTS, type WritingPrompt } from "@/lib/content/writing";

function PromptCard({ p }: { p: WritingPrompt }) {
  const Icon = p.task === "task1" ? BarChart3 : FileText;
  return (
    <Link href={`/writing/write/${p.id}`} className="group flex flex-col gap-3 rounded-xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] transition-all hover:-translate-y-0.5 hover:border-skill-writing hover:shadow-[var(--shadow-lift)]">
      <div className="flex items-center justify-between">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-skill-writing-soft text-skill-writing"><Icon className="h-4 w-4" /></span>
        <Badge>{p.type}</Badge>
      </div>
      <div className="flex-1">
        <h3 className="font-semibold leading-snug">{p.title}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted">{p.question}</p>
      </div>
      <span className="flex items-center gap-1 text-sm font-medium text-skill-writing">Start writing <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></span>
    </Link>
  );
}

export default function WritingPage() {
  return (
    <div className="space-y-8">
      <Hero eyebrow="Writing" title="Academic Writing practice">
        <p>Write Task 1 and Task 2 responses in a focused workspace. Every essay you submit is saved to the database and stays available after a refresh.</p>
      </Hero>
      <Notice tone="primary" title="About feedback">
        Automatic band estimates and corrections are not connected yet (planned for milestone 3). {ESTIMATE_NOTE}
      </Notice>
      <section>
        <SectionTitle title="Task 1 · Describe a visual" subtitle={`At least ${WRITING_MIN_WORDS.task1} words · ${DURATIONS.writingTask1 / 60} minutes`} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{TASK1_PROMPTS.map((p) => <PromptCard key={p.id} p={p} />)}</div>
      </section>
      <section>
        <SectionTitle title="Task 2 · Essay" subtitle={`At least ${WRITING_MIN_WORDS.task2} words · ${DURATIONS.writingTask2 / 60} minutes`} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{TASK2_PROMPTS.map((p) => <PromptCard key={p.id} p={p} />)}</div>
      </section>
      <section>
        <SectionTitle title="Saved essays" />
        <SavedEssays />
      </section>
    </div>
  );
}
