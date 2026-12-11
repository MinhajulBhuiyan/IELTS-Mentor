"use client";
import { ArrowDown } from "lucide-react";
import { DiagramView } from "@/components/exam/DiagramView";
import { FlagButton } from "@/components/exam/FlagButton";
import { TFNG, TYPE_LABEL, YNNG, type Answers, type Option, type Question, type QuestionGroup } from "@/lib/exam/types";
import { cn } from "@/lib/utils";

export type RendererProps = {
  answers: Answers;
  flags: number[];
  onAnswer: (n: number, v: string) => void;
  onToggleFlag: (n: number) => void;
  onFocusQuestion: (n: number) => void;
};

function Num({ n }: { n: number }) {
  return <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-primary-soft px-1.5 text-xs font-semibold tabular-nums text-primary">{n}</span>;
}

function Gap({ n, p }: { n: number; p: RendererProps }) {
  return (
    <span id={`q-${n}`} className="mx-1 inline-flex scroll-mt-40 items-center gap-1 align-baseline">
      <Num n={n} />
      <input
        aria-label={`Answer for question ${n}`}
        value={p.answers[n] ?? ""}
        onChange={(e) => p.onAnswer(n, e.target.value)}
        onFocus={() => p.onFocusQuestion(n)}
        autoComplete="off"
        spellCheck={false}
        className={cn("h-8 w-36 rounded-md border bg-surface px-2 text-sm", p.flags.includes(n) ? "border-warning" : "border-line")}
      />
    </span>
  );
}

/** Splits "text {12} more" into text and answer inputs. */
function GapText({ text, p }: { text: string; p: RendererProps }) {
  return (
    <>
      {text.split(/(\{\d+\})/).map((part, i) => {
        const m = /^\{(\d+)\}$/.exec(part);
        return m ? <Gap key={i} n={Number(m[1])} p={p} /> : <span key={i}>{part}</span>;
      })}
    </>
  );
}

function ChoiceRow({ q, options, p, radio }: { q: Question; options: Option[]; p: RendererProps; radio: "list" | "inline" }) {
  const n = q.number;
  return (
    <div id={`q-${n}`} className="scroll-mt-40 rounded-lg border border-line p-3">
      <div className="flex items-start justify-between gap-3">
        <p className="flex gap-2 text-sm">
          <Num n={n} />
          <span>{q.stem}</span>
        </p>
        <FlagButton flagged={p.flags.includes(n)} onToggle={() => p.onToggleFlag(n)} label={`question ${n}`} />
      </div>
      <div role="radiogroup" aria-label={`Question ${n}`} className={cn("mt-2", radio === "inline" ? "flex flex-wrap gap-2" : "grid gap-1.5")}>
        {options.map((o) => {
          const checked = p.answers[n] === o.value;
          return (
            <label
              key={o.value}
              className={cn(
                "flex cursor-pointer items-start gap-2 rounded-md border px-3 py-1.5 text-sm transition-colors",
                checked ? "border-primary bg-primary-soft" : "border-line hover:bg-surface-2",
              )}
            >
              <input
                type="radio"
                name={`q${n}`}
                className="mt-1 accent-[var(--primary)]"
                checked={checked}
                onChange={() => p.onAnswer(n, o.value)}
                onFocus={() => p.onFocusQuestion(n)}
              />
              <span>{radio === "list" && o.value.length === 1 ? <strong className="mr-1">{o.value}</strong> : null}{o.label}</span>
            </label>
          );
        })}
      </div>
    </div>
  );
}

function SelectRow({ q, options, p }: { q: Question; options: Option[]; p: RendererProps }) {
  const n = q.number;
  return (
    <div id={`q-${n}`} className="flex scroll-mt-40 items-center gap-3 rounded-lg border border-line p-3">
      <Num n={n} />
      <span className="flex-1 text-sm">{q.stem}</span>
      <select
        aria-label={`Answer for question ${n}`}
        value={p.answers[n] ?? ""}
        onChange={(e) => p.onAnswer(n, e.target.value)}
        onFocus={() => p.onFocusQuestion(n)}
        className="h-9 rounded-md border border-line bg-surface px-2 text-sm"
      >
        <option value="">Select…</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.value}
          </option>
        ))}
      </select>
      <FlagButton flagged={p.flags.includes(n)} onToggle={() => p.onToggleFlag(n)} label={`question ${n}`} />
    </div>
  );
}

function OptionBank({ title, options }: { title?: string; options: Option[] }) {
  return (
    <div className="rounded-lg bg-surface-2 p-3 text-sm">
      {title && <p className="mb-1.5 font-semibold">{title}</p>}
      <ul className="grid gap-1 sm:grid-cols-2">
        {options.map((o) => (
          <li key={o.value} className="flex gap-2">
            <strong className="w-6 shrink-0">{o.value}</strong>
            <span>{o.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function QuestionGroupView({ group, ...p }: { group: QuestionGroup } & RendererProps) {
  const numbers = group.questions.map((q) => q.number);
  const range = numbers.length > 1 ? `Questions ${numbers[0]}–${numbers[numbers.length - 1]}` : `Question ${numbers[0]}`;
  const t = group.type;

  let body: React.ReactNode;
  if (t === "mcq") {
    body = group.questions.map((q) => <ChoiceRow key={q.number} q={q} options={q.options ?? []} p={p} radio="list" />);
  } else if (t === "tfng" || t === "ynng") {
    const opts = t === "tfng" ? TFNG : YNNG;
    body = group.questions.map((q) => <ChoiceRow key={q.number} q={q} options={opts} p={p} radio="inline" />);
  } else if (t === "matching" || t === "plan-labelling" || t.startsWith("matching-")) {
    body = (
      <>
        {group.diagram && <DiagramView spec={group.diagram} />}
        {group.options && <OptionBank title={group.optionsTitle} options={group.options} />}
        <div className="grid gap-2">
          {group.questions.map((q) => (
            <SelectRow key={q.number} q={q} options={group.options ?? []} p={p} />
          ))}
        </div>
      </>
    );
  } else if (group.table) {
    body = (
      <div className="overflow-x-auto rounded-lg border border-line">
        <table className="w-full min-w-[32rem] text-left text-sm">
          <thead className="bg-surface-2">
            <tr>
              {group.table.head.map((h) => (
                <th key={h} className="px-3 py-2 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {group.table.rows.map((r, i) => (
              <tr key={i} className="border-t border-line">
                {r.map((c, j) => (
                  <td key={j} className="px-3 py-2 align-middle">
                    <GapText text={c} p={p} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  } else if (group.steps) {
    body = (
      <div className="flex flex-col items-start gap-1">
        {group.steps.map((s, i) => (
          <div key={i} className="flex flex-col items-start gap-1">
            <div className="rounded-lg border border-line bg-surface-2 px-3 py-2 text-sm leading-8">
              <GapText text={s} p={p} />
            </div>
            {i < group.steps!.length - 1 && <ArrowDown className="ml-6 h-4 w-4 text-muted" aria-hidden />}
          </div>
        ))}
      </div>
    );
  } else if (group.paragraph) {
    body = (
      <p className="rounded-lg border border-line bg-surface-2 p-3 text-sm leading-9">
        <GapText text={group.paragraph} p={p} />
      </p>
    );
  } else if (group.lines) {
    const isForm = t === "form-completion";
    body = (
      <div className={cn("rounded-lg border border-line p-4", isForm && "bg-surface-2")}>
        {group.title && <p className="mb-2 font-semibold">{group.title}</p>}
        <ul className={cn("space-y-1.5 text-sm leading-8", !isForm && "list-disc pl-5")}>
          {group.lines.map((l, i) => (
            <li key={i} className={isForm ? "list-none" : ""}>
              <GapText text={l} p={p} />
            </li>
          ))}
        </ul>
      </div>
    );
  } else if (t === "diagram-labelling") {
    body = (
      <>
        {group.diagram && <DiagramView spec={group.diagram} />}
        <ul className="grid gap-2 text-sm">
          {group.questions.map((q) => (
            <li key={q.number}>
              <GapText text={q.stem ?? `Label {${q.number}}`} p={p} />
            </li>
          ))}
        </ul>
      </>
    );
  } else {
    // sentence completion / short answer: one stem per question; gap marked {n} or appended
    body = (
      <ul className="grid gap-2 text-sm leading-8">
        {group.questions.map((q) => (
          <li key={q.number} className="rounded-lg border border-line px-3 py-1.5">
            <GapText text={q.stem?.includes(`{${q.number}}`) ? q.stem : `${q.stem ?? ""} {${q.number}}`} p={p} />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <section aria-labelledby={`g-${group.id}`} className="space-y-3">
      <header>
        <h3 id={`g-${group.id}`} className="text-sm font-semibold">
          {range} <span className="ml-1 font-normal text-muted">· {TYPE_LABEL[t]}</span>
        </h3>
        <p className="text-sm text-muted">{group.instructions}</p>
      </header>
      {body}
    </section>
  );
}
