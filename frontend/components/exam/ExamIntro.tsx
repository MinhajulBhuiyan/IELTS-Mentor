"use client";
import { Card } from "@/components/ui/Card";
import { Button, ButtonLink } from "@/components/ui/Button";

export function ExamIntro({
  title,
  description,
  rules,
  timed,
  onTimedChange,
  extra,
  onStart,
  backHref,
  startLabel = "Start test",
}: {
  title: string;
  description: string;
  rules: string[];
  timed: boolean;
  onTimedChange: (t: boolean) => void;
  extra?: React.ReactNode;
  onStart: () => void;
  backHref: string;
  startLabel?: string;
}) {
  return (
    <div className="mx-auto flex min-h-screen max-w-2xl items-center px-4 py-10">
      <Card className="w-full p-6 sm:p-8">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-1 text-sm text-muted">{description}</p>
        <h2 className="mt-6 text-sm font-semibold">Before you begin</h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-muted">
          {rules.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <fieldset className="mt-6">
          <legend className="text-sm font-semibold">Timing</legend>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {[
              [true, "Timed practice", "The countdown ends the test automatically."],
              [false, "Untimed practice", "No countdown. Your time is still recorded."],
            ].map(([v, label, hint]) => (
              <label key={String(v)} className={`cursor-pointer rounded-lg border p-3 text-sm ${timed === v ? "border-primary bg-primary-soft" : "border-line"}`}>
                <input type="radio" name="timing" className="sr-only" checked={timed === v} onChange={() => onTimedChange(v as boolean)} />
                <span className="block font-medium">{label as string}</span>
                <span className="text-xs text-muted">{hint as string}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {extra}
        <div className="mt-8 flex justify-between">
          <ButtonLink href={backHref} variant="secondary">
            Back
          </ButtonLink>
          <Button size="lg" onClick={onStart}>
            {startLabel}
          </Button>
        </div>
      </Card>
    </div>
  );
}
