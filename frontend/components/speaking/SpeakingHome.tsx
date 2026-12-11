"use client";
import Link from "next/link";
import { ArrowRight, Mic } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState, Notice, SectionTitle } from "@/components/ui/Card";
import { Hero } from "@/components/ui/Hero";
import { SPEAKING_CARD_COUNT } from "@/lib/content/speaking";
import { useSpeakingIndex } from "@/lib/speaking/store";
import { useMounted } from "@/lib/storage";
import { formatDate } from "@/lib/utils";

const SPEAKING_STARTS = Array.from({ length: SPEAKING_CARD_COUNT }, (_, i) => i);

export function SpeakingHome() {
  const index = useSpeakingIndex();
  const mounted = useMounted();
  const parts = [
    { p: "1", title: "Part 1 · Interview", text: "Short questions about familiar topics.", mins: "4–5 min" },
    { p: "2", title: "Part 2 · Long turn", text: "Cue card, one minute to prepare, two minutes to speak.", mins: "3–4 min" },
    { p: "3", title: "Part 3 · Discussion", text: "Abstract follow-up questions.", mins: "4–5 min" },
  ];
  return (
    <div className="space-y-8">
      <Hero
        eyebrow="Speaking"
        title="Practise with an AI examiner"
        actions={SPEAKING_STARTS.map((i) => (
          <ButtonLink key={i} variant={i === 0 ? "light" : "outline-light"} href={`/speaking/session?parts=1,2,3&card=${i}`}>
            <Mic className="h-4 w-4" /> Full session · topic {i + 1}
          </ButtonLink>
        ))}
      >
        <p>Your voice is recorded in the browser and transcribed where it is supported. No microphone? You can type your answers.</p>
      </Hero>
      <Notice tone="primary" title="Practice simulation">
        The examiner is text on screen, not a live or official IELTS examiner. Scores are not available yet; you get real transcript counts and tips.
      </Notice>
      <section>
        <SectionTitle title="Practise one part" />
        <div className="grid gap-4 md:grid-cols-3">
          {parts.map((x) => (
            <Link key={x.p} href={`/speaking/session?parts=${x.p}`} className="group flex flex-col gap-3 rounded-xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] transition-all hover:-translate-y-0.5 hover:border-skill-speaking hover:shadow-[var(--shadow-lift)]">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-skill-speaking-soft text-lg font-semibold text-skill-speaking">{x.p}</span>
              <div className="flex-1">
                <h3 className="font-semibold">{x.title}</h3>
                <p className="mt-1 text-sm text-muted">{x.text}</p>
              </div>
              <span className="flex items-center justify-between text-sm"><span className="text-xs text-muted">{x.mins}</span><span className="flex items-center gap-1 font-medium text-skill-speaking">Practise <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></span></span>
            </Link>
          ))}
        </div>
      </section>
      <section>
        <SectionTitle title="Recent sessions" subtitle="Saved in this browser" />
        {!mounted ? null : index.length === 0 ? (
          <EmptyState icon={Mic} title="No sessions yet" description="Finish a session to see its transcript analysis here." />
        ) : (
          <ul className="divide-y divide-line rounded-xl border border-line bg-surface shadow-[var(--shadow-card)]">
            {index.slice(0, 8).map((s) => (
              <li key={s.id}>
                <Link href={`/speaking/results/${s.id}`} className="flex items-center justify-between px-4 py-3 text-sm hover:bg-surface-2">
                  <span>{formatDate(s.at)} · {s.answers} answers · {s.words} words</span>
                  <span className="flex items-center gap-1 text-xs font-medium text-primary">View results <ArrowRight className="h-3 w-3" /></span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
