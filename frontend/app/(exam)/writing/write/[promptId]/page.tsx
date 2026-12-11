import { notFound } from "next/navigation";
import { WritingWorkspace } from "@/components/writing/WritingWorkspace";
import { getPrompt } from "@/lib/content/writing";

export default async function WritePage({ params }: { params: Promise<{ promptId: string }> }) {
  const { promptId } = await params;
  const prompt = getPrompt(promptId);
  if (!prompt) notFound();
  return <WritingWorkspace prompt={prompt} />;
}
