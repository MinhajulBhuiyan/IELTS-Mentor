export type QuestionType =
  // Listening
  | "mcq" | "matching" | "plan-labelling" | "form-completion" | "note-completion"
  | "table-completion" | "flowchart-completion" | "sentence-completion" | "short-answer"
  // Reading (plus the shared ones above)
  | "tfng" | "ynng" | "matching-headings" | "matching-information" | "matching-features"
  | "matching-endings" | "summary-completion" | "diagram-labelling";

export const TYPE_LABEL: Record<QuestionType, string> = {
  mcq: "Multiple choice",
  matching: "Matching",
  "plan-labelling": "Plan / map / diagram labelling",
  "form-completion": "Form completion",
  "note-completion": "Note completion",
  "table-completion": "Table completion",
  "flowchart-completion": "Flow-chart completion",
  "sentence-completion": "Sentence completion",
  "short-answer": "Short-answer questions",
  tfng: "True / False / Not Given",
  ynng: "Yes / No / Not Given",
  "matching-headings": "Matching headings",
  "matching-information": "Matching information",
  "matching-features": "Matching features",
  "matching-endings": "Matching sentence endings",
  "summary-completion": "Summary completion",
  "diagram-labelling": "Diagram labelling",
};

export type Option = { value: string; label: string };

export type Question = {
  number: number;
  stem?: string;
  options?: Option[]; // per-question options (multiple choice)
  /** Correct answer. Alternatives separated by "|". */
  answer: string;
  explanation?: string;
  /** Supporting text from the passage / transcript. */
  evidence?: string;
};

export type DiagramSpec = {
  width: number;
  height: number;
  boxes: { x: number; y: number; w: number; h: number; label?: string; letter?: string }[];
  arrows?: { x1: number; y1: number; x2: number; y2: number }[];
  callouts?: { number: number; x: number; y: number }[];
  caption?: string;
};

export type QuestionGroup = {
  id: string;
  type: QuestionType;
  instructions: string;
  /** Shared option bank (matching, headings, sentence endings...). */
  options?: Option[];
  optionsTitle?: string;
  // Templates for completion tasks. Gaps are written as {12}.
  title?: string;
  lines?: string[];
  table?: { head: string[]; rows: string[][] };
  steps?: string[];
  paragraph?: string;
  diagram?: DiagramSpec;
  questions: Question[];
};

export type Answers = Record<number, string>;

export const TFNG: Option[] = [
  { value: "TRUE", label: "True" },
  { value: "FALSE", label: "False" },
  { value: "NOT GIVEN", label: "Not Given" },
];
export const YNNG: Option[] = [
  { value: "YES", label: "Yes" },
  { value: "NO", label: "No" },
  { value: "NOT GIVEN", label: "Not Given" },
];

export function questionsOf(groups: QuestionGroup[]): Question[] {
  return groups.flatMap((g) => g.questions);
}
