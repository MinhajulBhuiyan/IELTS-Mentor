import { SpeakingResults } from "@/components/speaking/SpeakingResults";

export default async function SpeakingResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SpeakingResults id={id} />;
}
