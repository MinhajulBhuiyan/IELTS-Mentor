import { notFound } from "next/navigation";
import { ListeningExam } from "@/components/exam/ListeningExam";
import { deriveListening } from "@/lib/content/derive";
import { getListeningTest } from "@/lib/content/listening";
import type { QuestionType } from "@/lib/exam/types";

export default async function ListeningTestPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ part?: string; type?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const base = getListeningTest(id);
  if (!base) notFound();
  const part = sp.part !== undefined && /^\d+$/.test(sp.part) ? Number(sp.part) : undefined;
  const type = sp.type as QuestionType | undefined;
  const test = deriveListening(base, { part, type });
  if (test.parts.length === 0) notFound();
  return <ListeningExam test={test} sessionKey={`ielts.session.listening.${id}.${part ?? "all"}.${type ?? "all"}`} />;
}
