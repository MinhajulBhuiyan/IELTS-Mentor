import type { ListeningTest } from "@/lib/content/listening";
import type { ReadingTest } from "@/lib/content/reading";
import type { QuestionType } from "@/lib/exam/types";

/** Build a practice subset: one part/passage and/or one question type. */
export function deriveListening(test: ListeningTest, opts: { part?: number; type?: QuestionType }): ListeningTest {
  if (opts.part === undefined && !opts.type) return test;
  const suffix = [opts.part !== undefined && `Part ${opts.part + 1}`, opts.type].filter(Boolean).join(" · ");
  const parts = test.parts
    .filter((_, i) => opts.part === undefined || i === opts.part)
    .map((p) => ({ ...p, groups: p.groups.filter((g) => !opts.type || g.type === opts.type) }))
    .filter((p) => p.groups.length > 0);
  return { ...test, title: `${test.title} (${suffix})`, parts };
}

export function deriveReading(test: ReadingTest, opts: { passage?: number; type?: QuestionType }): ReadingTest {
  if (opts.passage === undefined && !opts.type) return test;
  const suffix = [opts.passage !== undefined && `Passage ${opts.passage + 1}`, opts.type].filter(Boolean).join(" · ");
  const passages = test.passages
    .filter((_, i) => opts.passage === undefined || i === opts.passage)
    .map((p) => ({ ...p, groups: p.groups.filter((g) => !opts.type || g.type === opts.type) }))
    .filter((p) => p.groups.length > 0);
  return { ...test, title: `${test.title} (${suffix})`, passages };
}
