"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ClipboardCheck, Timer } from "lucide-react";
import { AttemptsList } from "@/components/dashboard/AttemptsList";
import { Badge, Notice, SectionTitle } from "@/components/ui/Card";
import { Hero } from "@/components/ui/Hero";
import { useSettings } from "@/lib/progress";

const OPTIONS = [
  { id: "full", title: "Full mock test", text: "Listening → Reading → Writing Task 1 → Writing Task 2, then a review screen. About 2 hours 30 minutes timed.", sections: "listening,reading,writing1,writing2" },
  { id: "l", title: "Listening only", text: "One full Listening test (40 questions).", sections: "listening" },
  { id: "r", title: "Reading only", text: "One full Academic Reading test (40 questions).", sections: "reading" },
  { id: "w", title: "Writing only", text: "Task 1 and Task 2 back to back.", sections: "writing1,writing2" },
];

export function MockHome() {
  const [settings] = useSettings();
  const [timed, setTimed] = useState<boolean | null>(null);
  const isTimed = timed ?? settings.timedByDefault;
  return (
    <div className="space-y-8">
      <Hero eyebrow="Mock tests" title="Computer-style exam simulations">
        <p>Choose a format and timing. Sections run in order with a review screen before the final submission. Original demo content, for practice only.</p>
      </Hero>
      <fieldset className="flex gap-2" aria-label="Timing">
        {[true, false].map((t) => (
          <label key={String(t)} className={`flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${isTimed === t ? "border-primary bg-primary-soft text-primary" : "border-line bg-surface text-muted hover:bg-surface-2"}`}>
            <input type="radio" name="t" className="sr-only" checked={isTimed === t} onChange={() => setTimed(t)} />
            <Timer className="h-4 w-4" /> {t ? "Timed practice" : "Untimed practice"}
          </label>
        ))}
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        {OPTIONS.map((o) => (
          <Link key={o.id} href={`/mock/run?sections=${o.sections}&timed=${isTimed ? 1 : 0}`} className={`group flex flex-col gap-3 rounded-xl border bg-surface p-5 shadow-[var(--shadow-card)] transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)] ${o.id === "full" ? "border-primary/40 sm:col-span-2" : "border-line"}`}>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent"><ClipboardCheck className="h-5 w-5" /></span>
              <h2 className="font-semibold">{o.title}</h2>
              {o.id === "full" && <Badge tone="accent">Recommended</Badge>}
            </div>
            <p className="flex-1 text-sm text-muted">{o.text}</p>
            <span className="flex items-center gap-1 text-sm font-medium text-primary">Start <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></span>
          </Link>
        ))}
      </div>
      <Notice tone="primary">Speaking is practised separately because it needs a microphone. Writing is saved as practice but not scored until the feedback service exists.</Notice>
      <section>
        <SectionTitle title="Previous mock tests" />
        <AttemptsList kind="mock" />
      </section>
    </div>
  );
}
