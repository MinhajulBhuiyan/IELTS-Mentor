"use client";
import Link from "next/link";
import { Flame, Rocket, Target, Timer, Layers, ArrowRight } from "lucide-react";
import { AttemptsList } from "@/components/dashboard/AttemptsList";
import { SkillCard } from "@/components/dashboard/SkillCard";
import { WeaknessList } from "@/components/dashboard/WeaknessList";
import { SavedEssays } from "@/components/writing/SavedEssays";
import { ButtonLink } from "@/components/ui/Button";
import { Card, Notice, Progress, SectionTitle } from "@/components/ui/Card";
import { Hero, HeroStat } from "@/components/ui/Hero";
import { latestBand, minutesThisWeek, streakDays, typeAccuracy, useAttempts, useSettings, type Skill } from "@/lib/progress";
import { TYPE_LABEL, type QuestionType } from "@/lib/exam/types";
import { roundBand } from "@/lib/utils";
import { useMounted } from "@/lib/storage";
import { LoadingState } from "@/components/ui/Card";

const GOAL = 5;

export function Dashboard() {
  const attempts = useAttempts();
  const [settings] = useSettings();
  const mounted = useMounted();
  if (!mounted) return <LoadingState label="Loading your dashboard…" />;
  const count = (k: Skill) => attempts.filter((a) => a.kind === k).length;
  const l = latestBand(attempts, "listening");
  const r = latestBand(attempts, "reading");
  const known = [l, r].filter((b): b is number => b !== undefined);
  const overall = known.length ? roundBand(known.reduce((s, b) => s + b, 0) / known.length) : undefined;
  const skills = (["listening", "reading", "writing", "speaking"] as Skill[]).filter((k) => count(k) > 0).length;
  const weekMin = minutesThisWeek(attempts);
  const streak = streakDays(attempts);

  const fewest = (["listening", "reading", "writing", "speaking"] as const).map((k) => [k, count(k)] as const).sort((a, b) => a[1] - b[1])[0];
  const weakest = typeAccuracy(attempts).filter((t) => t.total >= 2).sort((a, b) => a.correct / a.total - b.correct / b.total)[0];
  const next = attempts.length === 0
    ? { text: "Take your first Reading practice test to set a baseline.", href: "/reading" }
    : weakest && weakest.correct / weakest.total < 0.7
      ? { text: `Practise “${TYPE_LABEL[weakest.type as QuestionType] ?? weakest.type}” (${weakest.correct}/${weakest.total} correct so far).`, href: ["tfng", "ynng", "matching-headings"].includes(weakest.type) ? "/reading" : "/listening" }
      : { text: `You have done the least ${fewest[0]} practice (${fewest[1]} so far). Try a session.`, href: `/${fewest[0]}` };

  return (
    <div className="space-y-8">
      <Hero
        eyebrow="Dashboard"
        title="Welcome back"
        actions={
          <>
            <ButtonLink href={next.href} variant="light"><Target className="h-4 w-4" /> Continue</ButtonLink>
            <ButtonLink href="/mock" variant="outline-light"><Rocket className="h-4 w-4" /> Full mock test</ButtonLink>
          </>
        }
        aside={
          <>
            <HeroStat label="Estimated band" value={overall === undefined ? "—" : overall.toFixed(1)} note={overall === undefined ? "No tests yet" : "Listening + Reading"} />
            <HeroStat label="Target band" value={settings.targetBand.toFixed(1)} note={overall !== undefined ? `${Math.max(0, settings.targetBand - overall).toFixed(1)} to go` : "Set in Settings"} />
          </>
        }
      >
        <p>{next.text}</p>
      </Hero>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-muted"><Layers className="h-3.5 w-3.5" /> Preparation</p>
          <p className="mt-1.5 text-2xl font-semibold tabular-nums">{skills}<span className="text-base font-normal text-muted"> / 4 skills started</span></p>
          <div className="mt-3"><Progress value={(skills / 4) * 100} label="Skills started" /></div>
        </Card>
        <Card className="p-4">
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-muted"><Flame className="h-3.5 w-3.5 text-skill-speaking" /> Study streak</p>
          <p className="mt-1.5 text-2xl font-semibold tabular-nums">{streak}<span className="text-base font-normal text-muted"> day{streak === 1 ? "" : "s"}</span></p>
          <p className="mt-3 text-xs text-muted">{streak === 0 ? "Practise today to start a streak." : "Keep it going — practise today."}</p>
        </Card>
        <Card className="p-4">
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-muted"><Timer className="h-3.5 w-3.5 text-skill-listening" /> This week</p>
          <p className="mt-1.5 text-2xl font-semibold tabular-nums">{weekMin}<span className="text-base font-normal text-muted"> / {settings.weeklyGoalMinutes} min</span></p>
          <div className="mt-3"><Progress value={(weekMin / settings.weeklyGoalMinutes) * 100} tone="success" label="Weekly study time" /></div>
        </Card>
      </div>

      <section>
        <SectionTitle title="Your four skills" subtitle="Tap a card to start practising" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SkillCard skill="listening" band={l} bandNote="No attempts yet" count={count("listening")} goal={GOAL} />
          <SkillCard skill="reading" band={r} bandNote="No attempts yet" count={count("reading")} goal={GOAL} />
          <SkillCard skill="writing" bandNote="Scoring not connected" count={count("writing")} goal={GOAL} />
          <SkillCard skill="speaking" bandNote="Scoring not connected" count={count("speaking")} goal={GOAL} />
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2">
          <SectionTitle title="Recent practice sessions" />
          <AttemptsList limit={5} />
        </section>
        <section>
          <SectionTitle title="Study goals" />
          <Card className="space-y-3 p-4 text-sm">
            {[`Study ${Math.max(0, settings.weeklyGoalMinutes - weekMin)} more minutes this week`, `Reach band ${settings.targetBand.toFixed(1)}${overall !== undefined ? ` (now ${overall.toFixed(1)})` : ""}`, `Complete ${GOAL} practices in every skill`].map((g) => (
              <p key={g} className="flex items-start gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />{g}</p>
            ))}
            <Link href="/settings" className="inline-flex items-center gap-1 text-xs font-medium text-primary">Edit goals <ArrowRight className="h-3 w-3" /></Link>
          </Card>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section>
          <SectionTitle title="Weakness analysis" subtitle="Question types with the lowest accuracy" />
          <Card className="p-4"><WeaknessList /></Card>
        </section>
        <section>
          <SectionTitle title="Recent writing submissions" action={<Link href="/writing" className="text-sm font-medium text-primary">All essays</Link>} />
          <SavedEssays limit={3} />
        </section>
      </div>
      <Notice tone="primary">Estimated bands for Listening and Reading use an indicative raw-score conversion. Writing and Speaking bands will always be labelled as estimates, never official IELTS results.</Notice>
    </div>
  );
}
