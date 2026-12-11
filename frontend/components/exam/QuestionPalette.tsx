import { cn } from "@/lib/utils";

export type PaletteSection = { label: string; numbers: number[] };

export function QuestionPalette({
  sections,
  answers,
  flags,
  current,
  onGo,
}: {
  sections: PaletteSection[];
  answers: Record<number, string>;
  flags: number[];
  current: number;
  onGo: (n: number) => void;
}) {
  return (
    <nav aria-label="Question navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2">
      {sections.map((s) => (
        <div key={s.label} className="flex items-center gap-1.5">
          <span className="mr-1 text-xs font-medium text-muted">{s.label}</span>
          {s.numbers.map((n) => {
            const answered = !!answers[n]?.trim();
            const flagged = flags.includes(n);
            return (
              <button
                key={n}
                onClick={() => onGo(n)}
                aria-label={`Question ${n}${answered ? ", answered" : ", unanswered"}${flagged ? ", flagged" : ""}`}
                aria-current={current === n ? "true" : undefined}
                className={cn(
                  "relative h-7 w-7 rounded-md border text-xs font-medium tabular-nums transition-colors",
                  answered ? "border-primary bg-primary text-primary-ink" : "border-line bg-surface text-muted hover:bg-surface-2",
                  current === n && "ring-2 ring-accent ring-offset-1 ring-offset-surface",
                )}
              >
                {n}
                {flagged && <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border border-surface bg-warning" />}
              </button>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
