import { SkillLanding } from "@/components/dashboard/SkillLanding";
import { LISTENING_TESTS } from "@/lib/content/listening";
import { DURATIONS } from "@/lib/config";
import type { QuestionType } from "@/lib/exam/types";

const TYPES: QuestionType[] = ["mcq", "matching", "plan-labelling", "form-completion", "note-completion", "table-completion", "flowchart-completion", "sentence-completion", "short-answer"];

export default function ListeningPage() {
  const t = LISTENING_TESTS[0];
  return (
    <SkillLanding
      kind="listening"
      title="Listening"
      description="Four recordings and 40 questions in a computer-delivered style screen. Demo recordings use your browser's voice until real audio is added."
      testId={t.id}
      testTitle={t.title}
      unitLabel="Part"
      unitCount={t.parts.length}
      unitParam="part"
      types={TYPES}
      minutes={DURATIONS.listening / 60}
    />
  );
}
