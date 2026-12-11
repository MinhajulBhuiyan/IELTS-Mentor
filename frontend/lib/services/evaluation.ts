// Integration boundary for AI writing feedback (backend milestone 3).
// The backend currently has NO feedback endpoint, so nothing here pretends to evaluate an essay.
// When it exists (e.g. GET /essays/{id}/feedback), implement `fetchEvaluation` and set EVALUATION_AVAILABLE = true.

export type CriterionKey = "task" | "coherence" | "lexical" | "grammar";

export type EssayEvaluation = {
  overall: number;
  criteria: { key: CriterionKey; label: string; band: number; comment: string }[];
  strengths: string[];
  weaknesses: string[];
  corrections: { original: string; corrected: string; reason: string }[];
  vocabulary: { original: string; suggestion: string; note: string }[];
  rewrites: { original: string; improved: string }[];
  modelOutline?: string[];
  nextExercises: string[];
};

export const EVALUATION_AVAILABLE = false;

export async function fetchEvaluation(essayId: string): Promise<EssayEvaluation | null> {
  void essayId;
  return null; // no backend endpoint yet
}

/** Layout preview only. NOT produced from the user's essay. */
export const SAMPLE_EVALUATION: EssayEvaluation = {
  overall: 6.5,
  criteria: [
    { key: "task", label: "Task Achievement / Task Response", band: 6.5, comment: "Sample: addresses all parts of the task, but some ideas are not fully developed." },
    { key: "coherence", label: "Coherence and Cohesion", band: 7, comment: "Sample: clear paragraphing and a range of linking devices, with occasional over-use." },
    { key: "lexical", label: "Lexical Resource", band: 6, comment: "Sample: adequate range with some inaccuracy in word choice and collocation." },
    { key: "grammar", label: "Grammatical Range and Accuracy", band: 6.5, comment: "Sample: a mix of simple and complex sentences; errors rarely reduce clarity." },
  ],
  strengths: ["Clear position stated in the introduction.", "Logical paragraph structure."],
  weaknesses: ["Examples are general rather than specific.", "Some repetition of the same linking words."],
  corrections: [{ original: "People is more busy now.", corrected: "People are busier now.", reason: "Subject–verb agreement and comparative form." }],
  vocabulary: [{ original: "a lot of problems", suggestion: "a range of difficulties", note: "More precise and formal." }],
  rewrites: [{ original: "Technology is good for study.", improved: "Technology can make studying more flexible and efficient." }],
  modelOutline: ["Introduction: paraphrase the question and state your position.", "Body 1: main argument with a specific example.", "Body 2: second argument or counter-view.", "Conclusion: restate position briefly."],
  nextExercises: ["Practise paraphrasing task statements.", "Review subject–verb agreement in the Grammar section."],
};
