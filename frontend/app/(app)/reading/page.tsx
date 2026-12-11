import { SkillLanding } from "@/components/dashboard/SkillLanding";
import { READING_TESTS } from "@/lib/content/reading";
import { DURATIONS } from "@/lib/config";
import type { QuestionType } from "@/lib/exam/types";

const TYPES: QuestionType[] = ["mcq", "tfng", "ynng", "matching-headings", "matching-information", "matching-features", "matching-endings", "sentence-completion", "summary-completion", "note-completion", "table-completion", "flowchart-completion", "diagram-labelling", "short-answer"];

export default function ReadingPage() {
  const t = READING_TESTS[0];
  return (
    <SkillLanding
      kind="reading"
      title="Reading"
      description="Academic Reading with a two-column layout, highlighting, notes and all common question types."
      testId={t.id}
      testTitle={t.title}
      unitLabel="Passage"
      unitCount={t.passages.length}
      unitParam="passage"
      types={TYPES}
      minutes={DURATIONS.reading / 60}
    />
  );
}
