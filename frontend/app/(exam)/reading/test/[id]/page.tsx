import { notFound } from "next/navigation";
import { ReadingExam } from "@/components/exam/ReadingExam";
import { deriveReading } from "@/lib/content/derive";
import { getReadingTest } from "@/lib/content/reading";
import type { QuestionType } from "@/lib/exam/types";

export default async function ReadingTestPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ passage?: string; type?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const base = getReadingTest(id);
  if (!base) notFound();
  const passage = sp.passage !== undefined && /^\d+$/.test(sp.passage) ? Number(sp.passage) : undefined;
  const type = sp.type as QuestionType | undefined;
  const test = deriveReading(base, { passage, type });
  if (test.passages.length === 0) notFound();
  return <ReadingExam test={test} sessionKey={`ielts.session.reading.${id}.${passage ?? "all"}.${type ?? "all"}`} />;
}
