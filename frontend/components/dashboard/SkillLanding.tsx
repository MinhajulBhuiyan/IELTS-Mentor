"use client";
import Link from "next/link";
import { ChevronRight, Clock, ListChecks, Play, Rows3 } from "lucide-react";
import { AttemptsList } from "@/components/dashboard/AttemptsList";
import { WeaknessList } from "@/components/dashboard/WeaknessList";
import { ButtonLink } from "@/components/ui/Button";
import { Card, SectionTitle } from "@/components/ui/Card";
import { Hero, HeroStat } from "@/components/ui/Hero";
import { TYPE_LABEL, type QuestionType } from "@/lib/exam/types";
import { latestBand, useAttempts, type Skill } from "@/lib/progress";
import { SKILLS } from "@/lib/skills";
import { cn } from "@/lib/utils";

export function SkillLanding({
  kind,
  title,
  description,
  testId,
  testTitle,
  unitLabel,
  unitCount,
  unitParam,
  types,
  minutes,
}: {
  kind: Extract<Skill, "listening" | "reading">;
  title: string;
  description: string;
  testId: string;
  testTitle: string;
  unitLabel: string;
  unitCount: number;
  unitParam: string;
  types: QuestionType[];
  minutes: number;
}) {
  const attempts = useAttempts().filter((a) => a.kind === kind);
  const base = `/${kind}/test/${testId}`;
  const sk = SKILLS[kind];
  const band = latestBand(attempts, kind);
  return (
    <div className="space-y-8">
      <Hero
        eyebrow={title}
        title={testTitle}
        actions={
          <ButtonLink href={base} variant="light" size="lg">
            <Play className="h-4 w-4" /> Start full test
          </ButtonLink>
        }
        aside={
          <>
            <HeroStat label="Latest band" value={band === undefined ? "—" : band.toFixed(1)} note={attempts.length ? "Estimated" : "No attempts"} />
            <HeroStat label="Attempts" value={String(attempts.length)} />
          </>
        }
      >
        <p>{description}</p>
        <p className="mt-3 flex flex-wrap gap-2 text-xs text-white">
          {[[Clock, `${minutes} minutes`], [ListChecks, "40 questions"], [Rows3, `${unitCount} ${unitLabel.toLowerCase()}s`]].map(([Icon, text]) => {
            const I = Icon as typeof Clock;
            return (
              <span key={text as string} className="flex items-center gap-1.5 rounded-full bg-white/12 px-2.5 py-1">
                <I className="h-3.5 w-3.5" /> {text as string}
              </span>
            );
          })}
        </p>
      </Hero>

      <section>
        <SectionTitle title={`Practise by ${unitLabel.toLowerCase()}`} subtitle="One section at a time, on the same exam screen" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: unitCount }, (_, i) => (
            <Link key={i} href={`${base}?${unitParam}=${i}`} className={cn("group flex items-center gap-3 rounded-xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]", sk.border)}>
              <span className={cn("flex h-10 w-10 items-center justify-center rounded-lg text-lg font-semibold", sk.soft, sk.text)}>{i + 1}</span>
              <span className="flex-1 font-medium">{unitLabel} {i + 1}</span>
              <ChevronRight className="h-4 w-4 text-muted transition-transform group-hover:translate-x-0.5" />
            </Link>
          ))}
        </div>
      </section>

      <section>
        <SectionTitle title="Question-type practice" subtitle="Only the questions of one type from the demo test" />
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {types.map((t) => (
            <Link key={t} href={`${base}?type=${t}`} className={cn("group flex items-center justify-between rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm transition-colors hover:bg-surface-2", sk.border)}>
              {TYPE_LABEL[t]}
              <ChevronRight className="h-4 w-4 text-muted transition-transform group-hover:translate-x-0.5" />
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section>
          <SectionTitle title="Recent attempts" />
          <AttemptsList kind={kind} />
        </section>
        <section>
          <SectionTitle title="Weaknesses" subtitle="Lowest accuracy first" />
          <Card className="p-4">
            <WeaknessList kind={kind} />
          </Card>
        </section>
      </div>
    </div>
  );
}
