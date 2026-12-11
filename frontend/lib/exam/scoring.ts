import { questionsOf, type Answers, type QuestionGroup } from "@/lib/exam/types";

export function normalise(s: string): string {
  return s
    .toLowerCase()
    .replace(/[.,;:!]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function isCorrect(correct: string, given: string | undefined): boolean {
  if (!given || !given.trim()) return false;
  const g = normalise(given);
  return correct.split("|").some((alt) => normalise(alt) === g);
}

export type Marked = {
  correct: number;
  total: number;
  byQuestion: Record<number, boolean>;
  byType: Record<string, { correct: number; total: number }>;
};

export function mark(groups: QuestionGroup[], answers: Answers): Marked {
  const byQuestion: Record<number, boolean> = {};
  const byType: Marked["byType"] = {};
  let correct = 0;
  let total = 0;
  for (const g of groups) {
    byType[g.type] ??= { correct: 0, total: 0 };
    for (const q of g.questions) {
      const ok = isCorrect(q.answer, answers[q.number]);
      byQuestion[q.number] = ok;
      total++;
      byType[g.type].total++;
      if (ok) {
        correct++;
        byType[g.type].correct++;
      }
    }
  }
  return { correct, total, byQuestion, byType };
}

// Indicative raw-score -> band tables (40-question tests). Approximate, for practice only.
const LISTENING: [number, number][] = [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5]];
const READING_ACADEMIC: [number, number][] = [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5]];

export function estimateBand(skill: "listening" | "reading", correct: number, total: number): number {
  const scaled = total === 40 ? correct : Math.round((correct / total) * 40);
  const table = skill === "listening" ? LISTENING : READING_ACADEMIC;
  return table.find(([min]) => scaled >= min)?.[1] ?? 2;
}

export function unansweredNumbers(groups: QuestionGroup[], answers: Answers): number[] {
  return questionsOf(groups).filter((q) => !answers[q.number]?.trim()).map((q) => q.number);
}
